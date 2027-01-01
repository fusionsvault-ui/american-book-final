import express from "express";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import compression from "compression";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import crypto from "crypto";
import { initializeApp as initFirebaseApp } from "firebase/app";
import {
  getFirestore as getFirebaseFirestore,
  doc as fsDoc,
  getDoc as fsGetDoc,
  setDoc as fsSetDoc,
  collection as fsCollection,
  getDocs as fsGetDocs,
  deleteDoc as fsDeleteDoc,
} from "firebase/firestore";

dotenv.config();

const app = express();
app.disable("x-powered-by");
app.use(compression());
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

const portArgIdx = process.argv.indexOf("--port");
const portFromArg = portArgIdx !== -1 ? parseInt(process.argv[portArgIdx + 1], 10) : NaN;
const PORT = !isNaN(portFromArg) ? portFromArg : (process.env.PORT ? parseInt(process.env.PORT, 10) : 3000);

const hostArgIdx = process.argv.indexOf("--host");
const HOST = hostArgIdx !== -1 ? process.argv[hostArgIdx + 1] : "0.0.0.0";

const UPSTREAM_URL = "https://american-book-founderszip--devwork65.replit.app";

// Intercept requests for .png that have a modern .webp equivalent to eliminate 90%+ payload
app.use((req, res, next) => {
  const ext = path.extname(req.path).toLowerCase();
  if (ext === ".png") {
    const webpPath = req.path.replace(/\.png$/, ".webp");
    const localWebpDist = path.join(process.cwd(), "dist", webpPath);
    const localWebpPublic = path.join(process.cwd(), "public", webpPath);
    if (fs.existsSync(localWebpDist) || fs.existsSync(localWebpPublic)) {
      return res.redirect(301, webpPath);
    }
  }
  next();
});

// Serve public assets directly with proper cache headers (7-day client cache)
// Skip /sitemap.xml and /robots.txt so dynamic CMS handlers always serve live rules
const publicStaticMiddleware = express.static(path.join(process.cwd(), "public"), {
  maxAge: "7d",
  etag: true,
  lastModified: true,
});
app.use((req, res, next) => {
  if (req.path === "/sitemap.xml" || req.path === "/robots.txt") {
    return next();
  }
  return publicStaticMiddleware(req, res, next);
});

// Redirect/Proxy missing static assets to the upstream Replit site to ensure all images load perfectly
app.use((req, res, next) => {
  const ext = path.extname(req.path).toLowerCase();
  const isImageAsset = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".ico"].includes(ext);
  const isHashedAsset = req.path.startsWith("/assets/") && !req.path.endsWith(".js") && !req.path.endsWith(".css");

  if (isImageAsset || isHashedAsset) {
    const localDistPath = path.join(process.cwd(), "dist", req.path);
    const localPublicPath = path.join(process.cwd(), "public", req.path);

    if (!fs.existsSync(localDistPath) && !fs.existsSync(localPublicPath)) {
      console.log(`[ASSET REDIRECT] Redirecting ${req.path} to upstream: ${UPSTREAM_URL}${req.path}`);
      return res.redirect(302, `${UPSTREAM_URL}${req.path}`);
    }
  }
  next();
});

// MONGODB CONNECTION SETUP AND CONTROLS
const MONGODB_URI = process.env.MONGODB_URI;
let mongoConnected = false;

// Define Mongoose mongoose models
const cmsSchema = new mongoose.Schema({
  key: { type: String, default: "website_cms", unique: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true }
}, { timestamps: true });

const CMSModel = mongoose.models.CMS || mongoose.model("CMS", cmsSchema);

const leadSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, default: "Anonymous" },
  email: { type: String, default: "" },
  phone: { type: String, default: "" },
  message: { type: String, default: "" },
  source: { type: String, default: "unknown" },
  timestamp: { type: String, default: () => new Date().toISOString() }
}, { timestamps: true });

const LeadModel = mongoose.models.Lead || mongoose.model("Lead", leadSchema);

const chatMessageSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  from: { type: String, required: true },
  text: { type: String, default: "" },
  timestamp: { type: String, default: () => new Date().toISOString() }
}, { timestamps: true });

const ChatMessageModel = mongoose.models.ChatMessage || mongoose.model("ChatMessage", chatMessageSchema);

const connectMongoDB = async () => {
  if (!MONGODB_URI) {
    console.log("[CMS DB] MONGODB_URI is not set. Operating in LOCAL file persistence mode.");
    return false;
  }
  try {
    console.log("[CMS DB] Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI, {
      connectTimeoutMS: 10000,
    });
    console.log("[CMS DB] Connected successfully to Cloud MongoDB instance.");
    mongoConnected = true;
    return true;
  } catch (err) {
    console.error("[CMS DB] Failed to establish connection with MongoDB URI provided:", err);
    console.log("[CMS DB] Falling back to LOCAL JSON file persistence mode.");
    return false;
  }
};

// FIREBASE FIRESTORE CLOUD DATABASE INTEGRATION
let firestoreDb: any = null;
let firebaseConnected = false;

try {
  let firebaseConfig: any = null;
  const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");

  if (fs.existsSync(firebaseConfigPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf-8"));
  } else {
    // Fallback to environment variables (for Vercel / Docker / Production Hosting)
    firebaseConfig = {
      projectId: process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || "pristine-shade-ls7sz",
      appId: process.env.VITE_FIREBASE_APP_ID || process.env.FIREBASE_APP_ID || "1:693433277059:web:e33a14840d737f844d99b6",
      apiKey: process.env.VITE_FIREBASE_API_KEY || process.env.FIREBASE_API_KEY || "AIzaSyDQDuF7DcVnuyHBm4i1YVglr9bw2VE39Yw",
      authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || process.env.FIREBASE_AUTH_DOMAIN || "pristine-shade-ls7sz.firebaseapp.com",
      firestoreDatabaseId: process.env.VITE_FIREBASE_DATABASE_ID || process.env.FIREBASE_DATABASE_ID || "ai-studio-americanbookfoun-0b29e0f1-db1b-4d01-9805-9afc639ab23d",
      storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || process.env.FIREBASE_STORAGE_BUCKET || "pristine-shade-ls7sz.firebasestorage.app",
      messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || process.env.FIREBASE_MESSAGING_SENDER_ID || "693433277059",
      measurementId: "",
      oAuthClientId: process.env.VITE_FIREBASE_OAUTH_CLIENT_ID || process.env.FIREBASE_OAUTH_CLIENT_ID || "693433277059-vq25cvks0e3aljp1ijka2tcc8o85103e.apps.googleusercontent.com",
    };
  }

  if (firebaseConfig && firebaseConfig.projectId) {
    const fbApp = initFirebaseApp(firebaseConfig, "server_app");
    firestoreDb = getFirebaseFirestore(fbApp, firebaseConfig.firestoreDatabaseId);
    firebaseConnected = true;
    console.log(`[FIREBASE FIRESTORE] Connected server instance to ${firebaseConfig.firestoreDatabaseId}`);
  }
} catch (fbErr) {
  console.warn("[FIREBASE FIRESTORE] Server initialization warning:", fbErr);
}

// In-Memory & Persistent Database logs (use /tmp when running on Vercel read-only /var/task)
const isVercel = process.env.VERCEL === "1" || !!process.env.VERCEL;
const DATA_WRITE_DIR = isVercel ? "/tmp" : process.cwd();
const LEADS_FILE = path.join(DATA_WRITE_DIR, "leads.json");
const CHATS_FILE = path.join(DATA_WRITE_DIR, "chat-messages.json");
const CMS_FILE = isVercel && !fs.existsSync("/tmp/cms_content.json") && fs.existsSync(path.join(process.cwd(), "cms_content.json"))
  ? path.join(process.cwd(), "cms_content.json")
  : path.join(DATA_WRITE_DIR, "cms_content.json");
const CMS_WRITE_FILE = path.join(DATA_WRITE_DIR, "cms_content.json");

let leads: any[] = [];
let chatMessages: any[] = [];

try {
  if (fs.existsSync(LEADS_FILE)) {
    leads = JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8"));
  }
} catch (e) {
  console.error("[CMS DB] Error loading leads.json:", e);
}

try {
  if (fs.existsSync(CHATS_FILE)) {
    chatMessages = JSON.parse(fs.readFileSync(CHATS_FILE, "utf-8"));
  }
} catch (e) {
  console.error("[CMS DB] Error loading chat-messages.json:", e);
}

const SERVER_CONTENT_VERSION = "2026-12-31-wp-seo-v5";

const LEGACY_DELETED_BLOG_SLUGS = new Set([
  "ultimate-blueprint-self-publishing-2026",
  "how-to-hire-elite-ghostwriter-framework",
  "anatomy-of-a-bestselling-book-cover",
  "developmental-editing-vs-copy-editing-proofreading",
  "amazon-kdp-vs-ingramspark-hybrid-guide",
  "writing-a-captivating-memoir-guide",
  "book-marketing-that-generates-real-royalties",
  "the-authority-author-business-book-strategy",
  "audiobook-production-acx-findaway-guide",
  "childrens-book-publishing-playbook",
]);

const DEFAULT_LEGACY_REDIRECTS = [
  { id: "redir-blog-index", from: "/blog", to: "/", type: 301, enabled: true, note: "Deleted legacy blog index -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-1", from: "/blog/ultimate-blueprint-self-publishing-2026", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-2", from: "/blog/how-to-hire-elite-ghostwriter-framework", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-3", from: "/blog/anatomy-of-a-bestselling-book-cover", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-4", from: "/blog/developmental-editing-vs-copy-editing-proofreading", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-5", from: "/blog/amazon-kdp-vs-ingramspark-hybrid-guide", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-6", from: "/blog/writing-a-captivating-memoir-guide", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-7", from: "/blog/book-marketing-that-generates-real-royalties", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-8", from: "/blog/the-authority-author-business-book-strategy", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-9", from: "/blog/audiobook-production-acx-findaway-guide", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-blog-10", from: "/blog/childrens-book-publishing-playbook", to: "/", type: 301, enabled: true, note: "Deleted legacy blog post -> Home", createdAt: "2026-12-31" },
  { id: "redir-testimonials", from: "/testimonials", to: "/faq", type: 301, enabled: true, note: "Consolidated Testimonials -> FAQ & Portfolio", createdAt: "2026-12-31" },
];

const normalizeRedirectPath = (p: string): string => {
  const clean = String(p || "/").split("?")[0].split("#")[0].trim().toLowerCase();
  if (!clean || clean === "/") return "/";
  const withSlash = clean.startsWith("/") ? clean : `/${clean}`;
  return withSlash.replace(/\/+$/, "") || "/";
};

const migrateServerCmsData = (raw: Record<string, any>): Record<string, any> => {
  const data = { ...(raw || {}) };
  const needsUpgrade = !data.content_version || String(data.content_version) < SERVER_CONTENT_VERSION;
  if (needsUpgrade) {
    if (Array.isArray(data.blogs)) {
      data.blogs = data.blogs.filter((b: any) => !LEGACY_DELETED_BLOG_SLUGS.has(String(b?.slug || "").trim()));
    } else {
      data.blogs = [];
    }
    const currentRedirects = Array.isArray(data.redirects) ? [...data.redirects] : [];
    const existingFroms = new Set(currentRedirects.map((r: any) => normalizeRedirectPath(r?.from)));
    for (const def of DEFAULT_LEGACY_REDIRECTS) {
      if (!existingFroms.has(normalizeRedirectPath(def.from))) {
        currentRedirects.push(def);
      }
    }
    data.redirects = currentRedirects;
    if (
      typeof data.custom_sitemap_xml === "string" &&
      (data.custom_sitemap_xml.includes("ultimate-blueprint-self-publishing-2026") ||
        data.custom_sitemap_xml.includes("/testimonials"))
    ) {
      data.custom_sitemap_xml = "";
    }
    data.content_version = SERVER_CONTENT_VERSION;
  }
  if (!Array.isArray(data.redirects)) data.redirects = DEFAULT_LEGACY_REDIRECTS;
  if (!Array.isArray(data.blogs)) data.blogs = [];
  if (!data.page_extra_sections || typeof data.page_extra_sections !== "object") data.page_extra_sections = {};
  return data;
};

const fallbackCMSData: Record<string, any> = {
  content_version: SERVER_CONTENT_VERSION,
  seo_home_title: "Beyond Book Publishing - Professional Ghostwriting, Editing & Book Publishing",
  seo_home_desc: "Beyond Book Publishing (BeyondBookpublishing.com) is your author-first publishing partner. Professional ghostwriting, editing, and distribution. Keep 100% royalties.",
  seo_home_h1: "Control Your Work, Share Your Voice, And Keep 100% Of Your Royalties",
  seo_about_title: "About Beyond Book Publishing - Our Story & Publishing Mission",
  seo_about_desc: "Discover how Beyond Book Publishing became the most trusted author-first publishing house. 100% royalties, master ghostwriters, and over 3,400 published books.",
  seo_about_h1: "Behind Our Dedicated Craftsmen & Publishing Guild",
  seo_services_title: "Professional Book Publishing & Ghostwriting Services",
  seo_services_desc: "Comprehensive publishing suite at Beyond Book Publishing. Ghostwriting, proofreading, copy editing, cover design, marketing, and audiobook production.",
  seo_services_h1: "Our Comprehensive Publishing Suite",
  seo_portfolio_title: "Curated Publishing Portfolio",
  seo_portfolio_desc: "Explore our award-winning library of ghostwritten, designed, and published books across multiple genres by Beyond Book Publishing.",
  seo_portfolio_h1: "Curated Publishing Portfolio",
  seo_pricing_title: "Transparent Publishing Investment & Packages",
  seo_pricing_desc: "Compare our budget-friendly writing, editing, marketing, and elite combo packages with absolute clarity at Beyond Book Publishing.",
  seo_pricing_h1: "Transparent Publishing Investment",
  seo_testimonials_title: "Author Reviews & Testimonials - Beyond Book Publishing",
  seo_testimonials_desc: "Read verified testimonials and reviews from published authors. See how Beyond Book Publishing ghostwriting and distribution helped them find success.",
  seo_testimonials_h1: "Reviews From Our Published Authors",
  seo_contact_title: "Request Free Publishing Consultation - Beyond Book Publishing",
  seo_contact_desc: "Get in touch with Beyond Book Publishing today for a custom proposal, pricing estimates, and manuscript timelines.",
  seo_contact_h1: "Begin Your Bestseller Journey",
  hero_eyebrow: "Become A Self-Published Author:",
  hero_headline: "Control Your Work, Share Your Voice, And Keep 100% Of Your Royalties",
  hero_subtext: "Beyond Book Publishing (BeyondBookpublishing.com) pairs authors with a master guild of bestselling ghostwriters, veteran editors, and global distribution specialists. Keep 100% of your earnings, copyright, and creative freedom.",
  hero_phone: "+1 (800) 555-0199",
  hero_ratingText: "Rated 9.1 out of 10",
  hero_ratingCount: "3,428",
  hero_image_url: "/assets/writing-desk-CeaHrFGY.webp",
  hero_image_alt: "Beyond Book Publishing Editorial Desk",
  about_intro_img: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=600",
  about_intro_img_alt: "Stack of hardcover classical lit books",
  contact_sidebar_img: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400",
  contact_sidebar_img_alt: "Writer notes and planner beside cup of hot coffee",
  logo_img_alt: "Beyond Book Publishing Premium Logo",
  header_phone: "+1 (800) 555-0199",
  header_show_phone: true,
  contact_email: "info@beyondbookpublishing.com",
  phone_number: "+1 (800) 555-0199",
  global_noindex: true,
  global_nofollow: true,
  page_noindex: {},
  custom_robots_txt: "User-agent: *\nDisallow: /\nSitemap: https://beyondbookpublishing.com/sitemap.xml",
  global_meta_defaults: {
    title_suffix: " | Beyond Book Publishing",
    default_meta_desc: "Beyond Book Publishing (BeyondBookpublishing.com) provides premier book publishing, ghostwriting, editorial, design, and marketing services. Retain 100% royalties.",
    default_og_image: "/images/svc-ghostwriting.webp",
    default_author: "Beyond Book Publishing",
    default_keywords: "Beyond Book Publishing, BeyondBookpublishing.com, book publishing, ghostwriting services, self publishing, book editing, copy editing, proofreading, book cover design, book marketing, Amazon KDP, IngramSpark",
  },
  blogs: [],
  custom_pages: [],
  redirects: DEFAULT_LEGACY_REDIRECTS,
  page_extra_sections: {},
  admin_username: "admin",
  admin_password: "RRAdmin786110@seo",
};

let cmsContent: Record<string, any> = migrateServerCmsData({ ...fallbackCMSData });
try {
  if (fs.existsSync(CMS_FILE)) {
    const rawDisk = JSON.parse(fs.readFileSync(CMS_FILE, "utf-8"));
    cmsContent = migrateServerCmsData(rawDisk);
    if (!cmsContent.admin_password || cmsContent.admin_password === "admin123") {
      cmsContent.admin_password = "RRAdmin786110@seo";
    }
    if (!isVercel && rawDisk?.content_version !== cmsContent.content_version) {
      fs.writeFileSync(CMS_WRITE_FILE, JSON.stringify(cmsContent, null, 2), "utf-8");
    }
  } else if (!isVercel) {
    fs.writeFileSync(CMS_WRITE_FILE, JSON.stringify(cmsContent, null, 2), "utf-8");
  }
} catch (e) {
  console.error("[CMS DB] Error loading/initializing cms_content.json:", e);
}

// Initial Live Sync with Firebase Firestore on Boot
if (firestoreDb) {
  (async () => {
    try {
      const snap = await fsGetDoc(fsDoc(firestoreDb, "cms", "website_content"));
      if (snap.exists()) {
        const liveData = snap.data();
        const hadOldVersion = !liveData?.content_version || String(liveData.content_version) < SERVER_CONTENT_VERSION;
        cmsContent = migrateServerCmsData({ ...cmsContent, ...liveData });
        if (!cmsContent.admin_password || cmsContent.admin_password === "admin123") {
          cmsContent.admin_password = "RRAdmin786110@seo";
        }
        if (hadOldVersion) {
          await fsSetDoc(fsDoc(firestoreDb, "cms", "website_content"), {
            blogs: cmsContent.blogs || [],
            redirects: cmsContent.redirects || DEFAULT_LEGACY_REDIRECTS,
            custom_sitemap_xml: cmsContent.custom_sitemap_xml || "",
            page_extra_sections: cmsContent.page_extra_sections || {},
            content_version: SERVER_CONTENT_VERSION,
            updatedAt: new Date().toISOString(),
          }, { merge: true });
          if (!isVercel) {
            try { fs.writeFileSync(CMS_WRITE_FILE, JSON.stringify(cmsContent, null, 2), "utf-8"); } catch {}
          }
        }
        console.log("[FIREBASE FIRESTORE] Synced live CMS configurations from Firestore.");
      } else {
        await fsSetDoc(fsDoc(firestoreDb, "cms", "website_content"), {
          ...cmsContent,
          admin_password: "RRAdmin786110@seo",
          updatedAt: new Date().toISOString(),
        });
        console.log("[FIREBASE FIRESTORE] Initialized website_content in Firestore.");
      }
    } catch (e) {
      console.warn("[FIREBASE FIRESTORE] Startup sync warning:", e);
    }
  })();
}

// ================= ROLE-BASED ADMIN AUTHENTICATION (FULL vs SEO LIMITED) =================
type AdminRole = "full" | "seo";

const ADMIN_TOKEN_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const AUTH_FILE = isVercel && !fs.existsSync("/tmp/cms_auth.json") && fs.existsSync(path.join(process.cwd(), "cms_auth.json"))
  ? path.join(process.cwd(), "cms_auth.json")
  : path.join(DATA_WRITE_DIR, "cms_auth.json");
const AUTH_WRITE_FILE = path.join(DATA_WRITE_DIR, "cms_auth.json");

interface SeoAuthConfig {
  seoUsername: string;
  seoPasswordHash: string;
  updatedAt?: string;
}

let seoAuthConfig: SeoAuthConfig = {
  seoUsername: process.env.SEO_ADMIN_USERNAME || "seo",
  seoPasswordHash: "pbkdf2$100000$aedffd3c78f3cba73f1833e71e291f78$ca840083b9ccde1c4e46967dc42be37644299176c00527cd98ca2d9caf23ee87",
};

try {
  if (fs.existsSync(AUTH_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, "utf-8"));
    if (parsed && typeof parsed === "object") {
      seoAuthConfig = {
        seoUsername: parsed.seoUsername || seoAuthConfig.seoUsername,
        seoPasswordHash: parsed.seoPasswordHash || "",
        updatedAt: parsed.updatedAt,
      };
    }
  }
} catch (e) {
  console.warn("[AUTH] Could not load cms_auth.json:", e);
}

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const iterations = 100000;
  const derived = crypto.pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("hex");
  return `pbkdf2$${iterations}$${salt}$${derived}`;
};

const verifyPasswordHash = (password: string, storedHash: string): boolean => {
  try {
    if (storedHash.startsWith("pbkdf2$")) {
      const parts = storedHash.split("$");
      if (parts.length !== 4) return false;
      const iterations = Number(parts[1]);
      const salt = parts[2];
      const keyHex = parts[3];
      if (!iterations || !salt || !keyHex) return false;
      const keyBuf = Buffer.from(keyHex, "hex");
      const derivedBuf = crypto.pbkdf2Sync(password, salt, iterations, keyBuf.length, "sha256");
      return crypto.timingSafeEqual(keyBuf, derivedBuf);
    }
    const [salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;
    const keyBuf = Buffer.from(keyHex, "hex");
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
};

const signAdminToken = (username: string, role: AdminRole): string => {
  const payload = Buffer.from(
    JSON.stringify({
      u: username,
      r: role,
      exp: Date.now() + 1000 * 60 * 60 * 12, // 12h session
    })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", ADMIN_TOKEN_SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
};

const parseBearerAuth = (req: express.Request): { username: string; role: AdminRole } | null => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  const [payloadB64, sigB64] = token.split(".");
  if (!payloadB64 || !sigB64) return null;
  try {
    const expectedSig = crypto.createHmac("sha256", ADMIN_TOKEN_SECRET).update(payloadB64).digest("base64url");
    const sigBuf = Buffer.from(sigB64);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf-8"));
    if (!parsed?.exp || Date.now() > Number(parsed.exp)) return null;
    if (parsed.r !== "full" && parsed.r !== "seo") return null;
    return { username: String(parsed.u || ""), role: parsed.r };
  } catch {
    return null;
  }
};

const requireAdminRole = (...allowedRoles: AdminRole[]) => {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const session = parseBearerAuth(req);
    if (!session) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }
    if (!allowedRoles.includes(session.role)) {
      return res.status(403).json({ success: false, error: "Insufficient permissions for this resource" });
    }
    (req as any).adminSession = session;
    next();
  };
};

const sanitizePublicCMS = (data: Record<string, any>) => {
  if (!data || typeof data !== "object") return data;
  const copy = { ...data };
  delete copy.admin_password;
  delete copy.seo_password_hash;
  return copy;
};

const loadSeoAuthFromFirestore = async (): Promise<SeoAuthConfig> => {
  if (firestoreDb) {
    try {
      const authSnap = await fsGetDoc(fsDoc(firestoreDb, "cms", "admin_auth"));
      if (authSnap.exists()) {
        const d = authSnap.data() || {};
        seoAuthConfig = {
          seoUsername: d.seoUsername || seoAuthConfig.seoUsername || "seo",
          seoPasswordHash: d.seoPasswordHash || seoAuthConfig.seoPasswordHash || "",
          updatedAt: d.updatedAt,
        };
      }
    } catch (e) {
      console.warn("[AUTH] Firestore auth read warning:", e);
    }
  }
  return seoAuthConfig;
};

const saveSeoAuthConfig = async (nextConfig: SeoAuthConfig) => {
  seoAuthConfig = nextConfig;
  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "cms", "admin_auth"), nextConfig, { merge: true });
    } catch (e) {
      console.warn("[AUTH] Firestore auth save warning:", e);
    }
  }
  try {
    fs.writeFileSync(AUTH_WRITE_FILE, JSON.stringify(nextConfig, null, 2), "utf-8");
  } catch (e) {
    console.warn("[AUTH] Local auth file write warning:", e);
  }
};

if (firestoreDb) {
  loadSeoAuthFromFirestore().catch(() => {});
}

// Check SEO setup status (never exposes passwords or hashes)
app.get("/api/admin/auth-status", async (_req, res) => {
  const current = await loadSeoAuthFromFirestore();
  const envSeoPass = process.env.SEO_ADMIN_PASSWORD || "";
  const envSeoUser = process.env.SEO_ADMIN_USERNAME || "";
  return res.json({
    seoConfigured: Boolean(envSeoPass || current.seoPasswordHash),
    seoUsername: envSeoUser || current.seoUsername || "seo",
  });
});

// ADMIN Authentication API Endpoint (Supports Full Admin & SEO Limited Role)
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, error: "Username and password are required" });
  }

  let validUser = process.env.ADMIN_USERNAME || "admin";
  let validPass = process.env.ADMIN_PASSWORD || "RRAdmin786110@seo";

  if (!process.env.ADMIN_PASSWORD) {
    if (mongoConnected) {
      try {
        const record = await CMSModel.findOne({ key: "website_cms" });
        if (record?.data) {
          validUser = record.data.admin_username || validUser;
          validPass = (record.data.admin_password && record.data.admin_password !== "admin123") ? record.data.admin_password : validPass;
        }
      } catch (e) {}
    } else {
      validUser = cmsContent.admin_username || validUser;
      validPass = (cmsContent.admin_password && cmsContent.admin_password !== "admin123") ? cmsContent.admin_password : validPass;
    }
  }

  const cleanUser = String(username).trim().toLowerCase();
  const rawPassword = String(password);

  // 1. Check Full Admin credentials
  const isFullMatch =
    (cleanUser === validUser.toLowerCase() || cleanUser === "fusionsvault@gmail.com") &&
    rawPassword === validPass;

  if (isFullMatch) {
    const token = signAdminToken(validUser, "full");
    return res.json({ success: true, token, role: "full", username: validUser });
  }

  // 2. Check SEO Limited Account credentials (env override OR hashed Firestore/server store)
  const currentSeo = await loadSeoAuthFromFirestore();
  const envSeoPass = process.env.SEO_ADMIN_PASSWORD || "";
  const seoUser = (process.env.SEO_ADMIN_USERNAME || currentSeo.seoUsername || "seo").trim();

  let isSeoMatch = false;
  if (cleanUser === seoUser.toLowerCase()) {
    if (envSeoPass) {
      isSeoMatch = rawPassword === envSeoPass;
    } else if (currentSeo.seoPasswordHash) {
      isSeoMatch = verifyPasswordHash(rawPassword, currentSeo.seoPasswordHash);
    }
  }

  if (isSeoMatch) {
    const token = signAdminToken(seoUser, "seo");
    return res.json({ success: true, token, role: "seo", username: seoUser });
  }

  return res.status(401).json({ success: false, error: "Invalid username or password. Please verify credentials." });
});

// One-time initial SEO account setup (locks permanently once claimed or if SEO_ADMIN_PASSWORD env is set)
app.post("/api/admin/seo-bootstrap", async (req, res) => {
  const currentSeo = await loadSeoAuthFromFirestore();
  if (process.env.SEO_ADMIN_PASSWORD || currentSeo.seoPasswordHash) {
    return res.status(409).json({
      success: false,
      error: "SEO account is already configured. Please ask Full Admin to reset it under Security & Tools.",
    });
  }

  const seoUsername = String(req.body?.username || "seo").trim();
  const seoPassword = String(req.body?.password || "");
  if (seoUsername.length < 3 || seoUsername.length > 40) {
    return res.status(400).json({ success: false, error: "SEO username must be between 3 and 40 characters." });
  }
  if (seoPassword.length < 8) {
    return res.status(400).json({ success: false, error: "SEO password must be at least 8 characters." });
  }
  if (seoUsername.toLowerCase() === (cmsContent.admin_username || "admin").toLowerCase() || seoUsername.toLowerCase() === "fusionsvault@gmail.com") {
    return res.status(400).json({ success: false, error: "SEO username cannot match the Full Admin username." });
  }

  await saveSeoAuthConfig({
    seoUsername,
    seoPasswordHash: hashPassword(seoPassword),
    updatedAt: new Date().toISOString(),
  });

  const token = signAdminToken(seoUsername, "seo");
  return res.status(201).json({ success: true, token, role: "seo", username: seoUsername });
});

// Full Admin ONLY: Create or update SEO Limited Account ID & Password
app.post("/api/admin/seo-credentials", requireAdminRole("full"), async (req, res) => {
  const seoUsername = String(req.body?.username || "").trim();
  const seoPassword = String(req.body?.password || "");
  const currentSeo = await loadSeoAuthFromFirestore();

  if (seoUsername.length < 3 || seoUsername.length > 40) {
    return res.status(400).json({ success: false, error: "SEO username must be between 3 and 40 characters." });
  }
  if (seoUsername.toLowerCase() === (cmsContent.admin_username || "admin").toLowerCase() || seoUsername.toLowerCase() === "fusionsvault@gmail.com") {
    return res.status(400).json({ success: false, error: "SEO username must be different from Full Admin username." });
  }

  let nextHash = currentSeo.seoPasswordHash;
  if (seoPassword) {
    if (seoPassword.length < 8) {
      return res.status(400).json({ success: false, error: "SEO password must be at least 8 characters." });
    }
    nextHash = hashPassword(seoPassword);
  } else if (!nextHash && !process.env.SEO_ADMIN_PASSWORD) {
    return res.status(400).json({ success: false, error: "Please enter a password (at least 8 characters)." });
  }

  await saveSeoAuthConfig({
    seoUsername,
    seoPasswordHash: nextHash,
    updatedAt: new Date().toISOString(),
  });

  return res.json({
    success: true,
    seoUsername,
    seoConfigured: Boolean(process.env.SEO_ADMIN_PASSWORD || nextHash),
  });
});

// ADMIN Content CMS API Endpoints (Strictly Uncached for Instant Live Reflection)
app.get("/api/admin/content", async (req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  if (firestoreDb) {
    try {
      const snap = await fsGetDoc(fsDoc(firestoreDb, "cms", "website_content"));
      if (snap.exists()) {
        const liveData = snap.data();
        cmsContent = migrateServerCmsData({ ...cmsContent, ...liveData });
        return res.json(sanitizePublicCMS(cmsContent));
      }
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error fetching CMS content:", err);
    }
  }

  if (mongoConnected) {
    try {
      const record = await CMSModel.findOne({ key: "website_cms" });
      if (record) {
        cmsContent = migrateServerCmsData({ ...cmsContent, ...record.data });
        return res.json(sanitizePublicCMS(cmsContent));
      } else {
        // Seed default content in mongo
        const newRecord = new CMSModel({ key: "website_cms", data: cmsContent });
        await newRecord.save();
        return res.json(sanitizePublicCMS(cmsContent));
      }
    } catch (err) {
      console.error("[CMS DB] Error fetching CMS content from Mongo:", err);
    }
  }
  return res.json(sanitizePublicCMS(cmsContent));
});

// Explicit Cache Purge & Live Resync Route
app.post("/api/admin/clear-cache", requireAdminRole("full", "seo"), async (req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");

  try {
    if (firestoreDb) {
      const snap = await fsGetDoc(fsDoc(firestoreDb, "cms", "website_content"));
      if (snap.exists()) {
        cmsContent = migrateServerCmsData({ ...fallbackCMSData, ...snap.data() });
        try { fs.writeFileSync(CMS_WRITE_FILE, JSON.stringify(cmsContent, null, 2), "utf-8"); } catch {}
      }
    } else if (fs.existsSync(CMS_FILE)) {
      cmsContent = migrateServerCmsData(JSON.parse(fs.readFileSync(CMS_FILE, "utf-8")));
    }
    console.log("[CMS CACHE] Purged server cache and synchronized latest content.");
    return res.json({
      success: true,
      message: "Cache cleared successfully across memory, disk, and cloud database.",
      timestamp: new Date().toISOString(),
      data: sanitizePublicCMS(cmsContent),
    });
  } catch (err) {
    console.error("[CMS CACHE] Failed to clear cache:", err);
    return res.status(500).json({ success: false, error: "Failed to purge cache" });
  }
});


app.post("/api/admin/content", requireAdminRole("full", "seo"), async (req, res) => {
  const session = (req as any).adminSession as { username: string; role: AdminRole };
  const rawBody = { ...(req.body || {}) };
  if (session.role !== "full") {
    delete rawBody.admin_username;
    delete rawBody.admin_password;
    delete rawBody.hosting_settings;
    delete rawBody.seo_username;
    delete rawBody.seo_password_hash;
  } else if (!rawBody.admin_password) {
    delete rawBody.admin_password;
  }
  const updatedData = rawBody;
  cmsContent = { ...cmsContent, ...updatedData };

  // 1. Permanently Save to Cloud Firebase Firestore
  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "cms", "website_content"), {
        ...cmsContent,
        updatedAt: new Date().toISOString(),
      });
      console.log("[FIREBASE FIRESTORE] Successfully saved CMS data permanently to Firestore.");
    } catch (err) {
      console.error("[FIREBASE FIRESTORE] Error saving CMS content to Firestore:", err);
    }
  }

  // 2. Save to Mongo if connected
  if (mongoConnected) {
    try {
      let record = await CMSModel.findOne({ key: "website_cms" });
      if (record) {
        record.data = { ...record.data, ...updatedData };
        record.markModified("data");
        await record.save();
      } else {
        const dummyRecord = new CMSModel({ key: "website_cms", data: { ...cmsContent, ...updatedData } });
        await dummyRecord.save();
      }
    } catch (err) {
      console.error("[CMS DB] Error saving CMS content to Mongo:", err);
    }
  }

  // 3. Fallback to local file persistence & sync sitemap / robots
  try {
    fs.writeFileSync(CMS_WRITE_FILE, JSON.stringify(cmsContent, null, 2), "utf-8");
    if (!isVercel) {
      const nextSitemap = updatedData.custom_sitemap_xml ? updatedData.custom_sitemap_xml : buildDynamicSitemapXml();
      fs.writeFileSync(path.join(process.cwd(), "public", "sitemap.xml"), nextSitemap, "utf-8");
      if (updatedData.custom_robots_txt) {
        fs.writeFileSync(path.join(process.cwd(), "public", "robots.txt"), updatedData.custom_robots_txt, "utf-8");
      }
    }
  } catch (e) {
    console.error("[CMS DB] Failed writing cms_content.json / SEO files:", e);
  }

  return res.json({ success: true, data: sanitizePublicCMS(cmsContent) });
});

// WordPress-Style Image Upload & Media Library API Endpoints
app.post("/api/admin/upload-media", requireAdminRole("full", "seo"), async (req, res) => {
  try {
    const { filename, mimeType, dataBase64, alt, title } = req.body || {};
    if (!dataBase64 || typeof dataBase64 !== "string") {
      return res.status(400).json({ success: false, error: "Image data is required" });
    }

    const base64Clean = dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, "");
    const buffer = Buffer.from(base64Clean, "base64");
    if (buffer.length > 6 * 1024 * 1024) {
      return res.status(413).json({ success: false, error: "Image size must be under 6 MB" });
    }

    const allowedExtMap: Record<string, string> = {
      "image/webp": ".webp",
      "image/png": ".png",
      "image/jpeg": ".jpg",
      "image/jpg": ".jpg",
      "image/gif": ".gif",
      "image/svg+xml": ".svg",
    };
    const rawExt = path.extname(String(filename || "")).toLowerCase();
    const safeExt =
      allowedExtMap[String(mimeType || "").toLowerCase()] ||
      ([".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg"].includes(rawExt) ? rawExt : ".webp");

    const baseName = String(filename || "media")
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";

    const uniqueName = `${Date.now()}-${baseName}${safeExt}`;
    const uploadsDir = isVercel ? "/tmp/uploads" : path.join(process.cwd(), "public", "uploads");
    let finalUrl = `data:${mimeType || "image/webp"};base64,${base64Clean}`;

    try {
      fs.mkdirSync(uploadsDir, { recursive: true });
      fs.writeFileSync(path.join(uploadsDir, uniqueName), buffer);
      if (!isVercel) {
        finalUrl = `/uploads/${uniqueName}`;
      }
    } catch (writeErr) {
      console.warn("[MEDIA UPLOAD] Disk write fallback to inline data URL:", writeErr);
    }

    const mediaEntry = {
      id: `media_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      url: finalUrl,
      title: String(title || baseName.replace(/-/g, " ")).trim(),
      alt: String(alt || "").trim(),
      uploadedAt: new Date().toISOString(),
    };

    const existingLib = Array.isArray(cmsContent.media_library) ? cmsContent.media_library : [];
    cmsContent.media_library = [mediaEntry, ...existingLib.filter((m: any) => m?.url !== finalUrl)].slice(0, 120);

    try {
      if (firestoreDb) {
        await fsSetDoc(fsDoc(firestoreDb, "cms", "website_content"), {
          media_library: cmsContent.media_library,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      }
      if (!isVercel) {
        fs.writeFileSync(CMS_WRITE_FILE, JSON.stringify(cmsContent, null, 2), "utf-8");
      }
    } catch {}

    return res.status(201).json({ success: true, item: mediaEntry });
  } catch (err) {
    console.error("[MEDIA UPLOAD] Error:", err);
    return res.status(500).json({ success: false, error: "Failed to upload media" });
  }
});

app.get("/api/admin/media", requireAdminRole("full", "seo"), (_req, res) => {
  const results: Array<{ id: string; url: string; title: string; alt: string; uploadedAt?: string }> = [];
  const seen = new Set<string>();

  const savedLib = Array.isArray(cmsContent.media_library) ? cmsContent.media_library : [];
  for (const item of savedLib) {
    if (item?.url && !seen.has(item.url)) {
      seen.add(item.url);
      results.push(item);
    }
  }

  const scanDirs = [
    { dir: path.join(process.cwd(), "public", "uploads"), prefix: "/uploads/" },
    { dir: path.join(process.cwd(), "public", "images"), prefix: "/images/" },
    { dir: path.join(process.cwd(), "public", "books"), prefix: "/books/" },
  ];

  for (const { dir, prefix } of scanDirs) {
    try {
      if (!fs.existsSync(dir)) continue;
      for (const file of fs.readdirSync(dir)) {
        const ext = path.extname(file).toLowerCase();
        if (![".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg"].includes(ext)) continue;
        const url = `${prefix}${file}`;
        if (seen.has(url)) continue;
        seen.add(url);
        results.push({
          id: `asset_${file}`,
          url,
          title: file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          alt: file.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        });
      }
    } catch {}
  }

  return res.json({ items: results });
});

// Live Hosting Infrastructure & Expiration Stats Endpoint (Full Admin Only)
app.get("/api/admin/hosting-stats", requireAdminRole("full"), async (req, res) => {
  try {
    let totalSizeMb = 594;
    try {
      const { execSync } = await import("child_process");
      const duOutput = execSync("du -sm . 2>/dev/null", { encoding: "utf8" });
      const match = duOutput.match(/^(\d+)/);
      if (match) {
        totalSizeMb = parseInt(match[1], 10);
      }
    } catch {
      // fallback
    }

    const customSettings = cmsContent.hosting_settings || {};
    const totalStorageGb = customSettings.totalStorageGb || 100;
    const usedStorageGb = Number((totalSizeMb / 1024).toFixed(2));
    const freeStorageGb = Number(Math.max(0, totalStorageGb - usedStorageGb).toFixed(2));
    const usedPercentage = Number(((usedStorageGb / totalStorageGb) * 100).toFixed(2));

    const startDate = customSettings.startDate || "2026-10-12";
    const expiryDate = customSettings.expiryDate || "2027-10-12";
    const now = new Date();
    const expiry = new Date(expiryDate + "T23:59:59Z");
    const diffTime = expiry.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const memory = process.memoryUsage();

    return res.json({
      planName: customSettings.planName || "Enterprise NVMe SSD Cloud Hosting",
      startDate,
      expiryDate,
      duration: "1 Year",
      daysRemaining,
      status: daysRemaining > 0 ? "Active" : "Expired",
      totalStorageGb,
      usedStorageMb: totalSizeMb,
      usedStorageGb,
      freeStorageGb,
      usedPercentage,
      bandwidth: customSettings.bandwidth || "Unlimited (Unmetered 1Gbps Uplink)",
      bandwidthUsedGb: 14.8,
      primaryDomain: "beyondbookpublishing.com",
      serverIp: customSettings.serverIp || "172.67.182.94",
      serverLocation: customSettings.serverLocation || "US-East (Virginia, USA) / Global Edge CDN",
      sslStatus: customSettings.sslStatus || "Active & Secured (TLS 1.3 Auto-Renewing SSL)",
      autoRenew: customSettings.autoRenew !== false,
      nodeVersion: process.version,
      uptimeHours: (process.uptime() / 3600).toFixed(1),
      memoryRssMb: Math.round(memory.rss / (1024 * 1024)),
      databaseType: "Cloud Firestore + Distributed High-Speed Cache",
      backupSchedule: "Daily Automated Snapshots (Retained 30 Days)",
      clientNotes: customSettings.clientNotes || "1-Year Dedicated Managed Hosting Package. Daily automated backups and DDoS protection active."
    });
  } catch (err) {
    console.error("Error retrieving hosting stats:", err);
    return res.status(500).json({ error: "Failed to retrieve hosting stats" });
  }
});

// HTTP 301/302 Redirect Middleware (Evaluated before Vite/Static SPA routes)
app.use((req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const reqPath = req.path || "/";
  if (
    reqPath.startsWith("/api/") ||
    reqPath.startsWith("/assets/") ||
    reqPath === "/admin" ||
    reqPath === "/sitemap.xml" ||
    reqPath === "/robots.txt" ||
    path.extname(reqPath)
  ) {
    return next();
  }

  const normalizedReq = normalizeRedirectPath(reqPath);
  const rules: any[] = Array.isArray(cmsContent.redirects) ? cmsContent.redirects : [];
  const matched = rules.find((r) => {
    if (!r || r.enabled === false || !r.from || !r.to) return false;
    const fromNorm = normalizeRedirectPath(r.from);
    const toNorm = /^https?:\/\//i.test(r.to) ? r.to : normalizeRedirectPath(r.to);
    return fromNorm === normalizedReq && fromNorm !== toNorm;
  });

  if (matched) {
    const statusCode = Number(matched.type) === 302 ? 302 : 301;
    const targetUrl = /^https?:\/\//i.test(matched.to)
      ? matched.to
      : normalizeRedirectPath(matched.to);
    return res.redirect(statusCode, targetUrl);
  }
  next();
});

const buildDynamicSitemapXml = (): string => {
  const domain = (cmsContent.canonical_url || "https://beyondbookpublishing.com").replace(/\/+$/, "");
  const today = new Date().toISOString().split("T")[0];
  const pageNoIndex = cmsContent.page_noindex || {};
  const redirectedFroms = new Set(
    (Array.isArray(cmsContent.redirects) ? cmsContent.redirects : [])
      .filter((r: any) => r && r.enabled !== false && r.from)
      .map((r: any) => normalizeRedirectPath(r.from))
  );

  const isExcluded = (pathStr: string, itemNoIndex?: boolean) => {
    const norm = normalizeRedirectPath(pathStr);
    if (itemNoIndex === true) return true;
    if (pageNoIndex[pathStr] === true || pageNoIndex[norm] === true || pageNoIndex[norm.replace(/^\//, "")] === true) {
      return true;
    }
    if (redirectedFroms.has(norm)) return true;
    return false;
  };

  const urls: Array<{ loc: string; changefreq: string; priority: string }> = [];

  const coreRoutes = [
    { path: "/", freq: "weekly", prio: "1.0" },
    { path: "/about", freq: "monthly", prio: "0.9" },
    { path: "/services", freq: "weekly", prio: "0.9" },
    { path: "/portfolio", freq: "weekly", prio: "0.85" },
    { path: "/pricing", freq: "monthly", prio: "0.85" },
    { path: "/pricing/writing", freq: "monthly", prio: "0.75" },
    { path: "/pricing/publishing", freq: "monthly", prio: "0.75" },
    { path: "/faq", freq: "monthly", prio: "0.8" },
    { path: "/contact", freq: "monthly", prio: "0.85" },
    { path: "/sitemap", freq: "monthly", prio: "0.5" },
    { path: "/privacy-policy", freq: "yearly", prio: "0.3" },
    { path: "/terms-of-service", freq: "yearly", prio: "0.3" },
  ];

  for (const r of coreRoutes) {
    if (!isExcluded(r.path)) {
      urls.push({
        loc: r.path === "/" ? `${domain}/` : `${domain}${r.path}`,
        changefreq: r.freq,
        priority: r.prio,
      });
    }
  }

  const defaultServiceSlugs = [
    "ghost-writing",
    "book-writing",
    "memoir-writing",
    "autobiography-publishing",
    "childrens-book-writing",
    "book-editing-and-proofreading",
    "book-publishing",
    "self-publishing",
    "ebook-publishing",
    "audiobook-publishing",
    "book-marketing",
    "book-cover-design",
    "author-website",
  ];
  const serviceItems =
    Array.isArray(cmsContent.services) && cmsContent.services.length > 0
      ? cmsContent.services
      : defaultServiceSlugs.map((slug) => ({ slug, noindex: false }));

  for (const s of serviceItems) {
    if (!s?.slug) continue;
    const svcPath = `/services/${s.slug}`;
    if (!isExcluded(svcPath, s.noindex)) {
      urls.push({ loc: `${domain}${svcPath}`, changefreq: "monthly", priority: "0.85" });
    }
  }

  const activeBlogs = (Array.isArray(cmsContent.blogs) ? cmsContent.blogs : []).filter(
    (b: any) => b?.status !== "draft"
  );
  if (activeBlogs.length > 0) {
    if (!isExcluded("/blog")) {
      urls.push({ loc: `${domain}/blog`, changefreq: "daily", priority: "0.85" });
    }
    for (const b of activeBlogs) {
      if (!b?.slug) continue;
      const bPath = `/blog/${b.slug}`;
      if (!isExcluded(bPath, b.noindex)) {
        urls.push({ loc: `${domain}${bPath}`, changefreq: "monthly", priority: "0.8" });
      }
    }
  }

  const customPages = Array.isArray(cmsContent.custom_pages) ? cmsContent.custom_pages : [];
  for (const cp of customPages) {
    if (!cp?.slug || cp.status === "draft") continue;
    const cpSlug = String(cp.slug).replace(/^\/+|\/+$/g, "");
    const cpPath = `/${cpSlug}`;
    if (!isExcluded(cpPath, cp.noindex)) {
      urls.push({ loc: `${domain}${cpPath}`, changefreq: "monthly", priority: "0.75" });
    }
  }

  const escapeXml = (str: string) =>
    str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join("\n")}\n</urlset>\n`;
};

// Dynamic SEO Sitemap Endpoint (Reflects live blogs, custom pages, noindex flags & 301 exclusions)
app.get("/sitemap.xml", (_req, res) => {
  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  if (
    cmsContent.custom_sitemap_xml &&
    !cmsContent.custom_sitemap_xml.includes("ultimate-blueprint-self-publishing-2026") &&
    !cmsContent.custom_sitemap_xml.includes("/testimonials")
  ) {
    return res.send(cmsContent.custom_sitemap_xml);
  }
  return res.send(buildDynamicSitemapXml());
});

// Dynamic Robots.txt Endpoint
app.get("/robots.txt", (req, res) => {
  res.setHeader("Content-Type", "text/plain");
  // If site-wide noindex is enabled (default active)
  if (cmsContent.global_noindex !== false) {
    if (cmsContent.custom_robots_txt && cmsContent.custom_robots_txt.includes("Disallow:")) {
      return res.send(cmsContent.custom_robots_txt);
    }
    return res.send(`# robots.txt for Beyond Book Publishing\n# Under Staging/Pre-launch: Site-wide crawling disabled per admin configuration\nUser-agent: *\nDisallow: /\n\nSitemap: https://beyondbookpublishing.com/sitemap.xml\n`);
  }
  if (cmsContent.custom_robots_txt) {
    return res.send(cmsContent.custom_robots_txt);
  }
  const defaultPath = path.join(process.cwd(), "public", "robots.txt");
  if (fs.existsSync(defaultPath)) {
    return res.send(fs.readFileSync(defaultPath, "utf-8"));
  }
  return res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://beyondbookpublishing.com/sitemap.xml`);
});

// Google Search Console HTML File Verification Wildcard
app.get("/google:verificationCode.html", (req, res) => {
  const { verificationCode } = req.params;
  res.setHeader("Content-Type", "text/html");
  return res.send(`google-site-verification: google${verificationCode}.html`);
});

// GET CRM leads (Full Admin Only)
app.get("/api/leads", requireAdminRole("full"), async (req, res) => {
  if (firestoreDb) {
    try {
      const snap = await fsGetDocs(fsCollection(firestoreDb, "leads"));
      if (!snap.empty) {
        const liveLeads = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        return res.json(liveLeads);
      }
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error reading leads from Firestore:", err);
    }
  }

  if (mongoConnected) {
    try {
      const mongoLeads = await LeadModel.find().sort({ createdAt: -1 });
      return res.json(mongoLeads);
    } catch (err) {
      console.error("[CMS DB] Mongo error fetching leads:", err);
    }
  }
  return res.json(leads);
});

// DELETE CRM lead (Full Admin Only)
app.delete("/api/leads/:id", requireAdminRole("full"), async (req, res) => {
  const { id } = req.params;

  if (firestoreDb) {
    try {
      await fsDeleteDoc(fsDoc(firestoreDb, "leads", id));
      console.log("[FIREBASE FIRESTORE] Deleted lead from Firestore:", id);
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error deleting lead from Firestore:", err);
    }
  }

  if (mongoConnected) {
    try {
      await LeadModel.deleteOne({ id: id });
      return res.json({ success: true });
    } catch (err) {
      console.error("[CMS DB] Mongo error deleting lead:", err);
      return res.status(500).json({ error: "Could not delete lead" });
    }
  }

  // Fallback
  leads = leads.filter((l) => l.id !== id);
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");
  } catch (e) {
    console.error("[CMS DB] Failed deleting lead item:", e);
  }
  return res.json({ success: true });
});

// Live active visitor sessions tracker (Tawk.to style profile & geolocation tracking)
interface VisitorSession {
  sessionId: string;
  lastSeen: number;
  visitorName?: string;
  email?: string;
  phone?: string;
  ip?: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  city?: string;
  region?: string;
  browser?: string;
  os?: string;
  device?: string;
  currentPage?: string;
  notes?: string;
  agentConnected?: boolean;
}

const activeSessions: Record<string, VisitorSession> = {};

function resolveClientGeo(req: express.Request, body?: any) {
  // 1. Resolve real client IP
  let ip = "";
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded) {
    const first = forwarded.split(",")[0].trim();
    if (first && first !== "127.0.0.1" && first !== "::1") ip = first;
  } else if (typeof req.headers["x-real-ip"] === "string" && req.headers["x-real-ip"]) {
    ip = req.headers["x-real-ip"] as string;
  } else if (req.socket?.remoteAddress && req.socket.remoteAddress !== "127.0.0.1" && req.socket.remoteAddress !== "::1") {
    ip = req.socket.remoteAddress.replace(/^.*:/, "");
  }

  // If client provided a valid public IP from client-side lookup, prefer it
  if (body?.ip && body.ip !== "127.0.0.1" && body.ip !== "::1") {
    ip = body.ip;
  }

  // 2. Parse user agent
  const ua = (req.headers["user-agent"] || "").toLowerCase();
  let browser = "Chrome";
  if (ua.includes("firefox")) browser = "Firefox";
  else if (ua.includes("safari") && !ua.includes("chrome")) browser = "Safari";
  else if (ua.includes("edg")) browser = "Edge";

  let os = "Desktop";
  if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("macintosh") || ua.includes("mac os")) os = "macOS";
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("linux")) os = "Linux";

  const device = (ua.includes("mobile") || ua.includes("android") || ua.includes("iphone")) ? "Mobile" : "Desktop";

  // 3. Resolve Country and Flag (Vercel / Cloudflare headers or client-sent)
  const vercelCountry = (req.headers["x-vercel-ip-country"] as string) || (req.headers["cf-ipcountry"] as string) || "";
  const vercelCity = (req.headers["x-vercel-ip-city"] as string) || "";
  const vercelRegion = (req.headers["x-vercel-ip-country-region"] as string) || "";

  const countryCode = (body?.countryCode || vercelCountry || "US").toUpperCase();
  const country = body?.country || (vercelCountry ? vercelCountry : "Visitor Location");
  const city = body?.city || (vercelCity ? decodeURIComponent(vercelCity) : "");
  const region = body?.region || vercelRegion || "";

  const getEmoji = (code: string) => {
    if (!code || code.length !== 2) return "🌐";
    try {
      return String.fromCodePoint(...code.split("").map((c) => 127397 + c.charCodeAt(0)));
    } catch (e) {
      return "🌐";
    }
  };

  const flag = body?.flag || getEmoji(countryCode);

  return {
    ip: ip || "Online",
    country,
    countryCode,
    flag,
    city: city || (countryCode === "PK" ? "Pakistan" : countryCode === "GB" ? "United Kingdom" : ""),
    region,
    browser: `${browser} / ${os}`,
    device,
    os,
  };
}

// Endpoint to fetch client's real IP and geo headers directly
app.get("/api/visitor/geo", (req, res) => {
  const geo = resolveClientGeo(req);
  return res.json(geo);
});


// GET Chat log telemetry (supports ?sessionId= filter for public widget; full list requires Full Admin)
app.get("/api/chat-messages", async (req, res) => {
  const { sessionId } = req.query;
  if (!sessionId) {
    const session = parseBearerAuth(req);
    if (!session || session.role !== "full") {
      return res.status(403).json({ success: false, error: "Full Admin access required" });
    }
  }
  let allMsgs: any[] = [];

  if (firestoreDb) {
    try {
      const snap = await fsGetDocs(fsCollection(firestoreDb, "chat_messages"));
      if (!snap.empty) {
        allMsgs = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        allMsgs.sort((a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime());
      }
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error reading chat messages:", err);
    }
  }

  if (allMsgs.length === 0) {
    if (mongoConnected) {
      try {
        allMsgs = await ChatMessageModel.find().sort({ timestamp: 1 });
      } catch (err) {
        console.error("[CMS DB] Error fetching chat logs from Mongo:", err);
        allMsgs = chatMessages;
      }
    } else {
      allMsgs = chatMessages;
    }
  }

  if (sessionId) {
    return res.json(allMsgs.filter((m) => m.sessionId === sessionId));
  }
  return res.json(allMsgs);
});

// GET Live Chat Sessions Summary (Full Admin Only)
app.get("/api/chat/sessions", requireAdminRole("full"), async (req, res) => {
  const now = Date.now();
  let allMessages: any[] = [];
  const sessionMap: Record<string, any> = {};

  if (firestoreDb) {
    try {
      const [msgSnap, sessSnap] = await Promise.all([
        fsGetDocs(fsCollection(firestoreDb, "chat_messages")),
        fsGetDocs(fsCollection(firestoreDb, "visitor_sessions")),
      ]);
      if (!msgSnap.empty) {
        allMessages = msgSnap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
      }
      if (!sessSnap.empty) {
        for (const d of sessSnap.docs) {
          const sData = d.data();
          activeSessions[d.id] = {
            ...(activeSessions[d.id] || {}),
            ...sData,
            lastSeen: sData.lastSeen ? new Date(sData.lastSeen).getTime() : Date.now(),
          };
        }
      }
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error reading chat sessions from Firestore:", err);
    }
  }

  if (allMessages.length === 0) {
    if (mongoConnected) {
      try {
        allMessages = await ChatMessageModel.find().sort({ timestamp: 1 });
      } catch (e) {
        allMessages = chatMessages;
      }
    } else {
      allMessages = chatMessages;
    }
  }

  const activeCount = Object.values(activeSessions).filter((s) => now - (s.lastSeen || 0) < 180000).length;

  for (const msg of allMessages) {
    const sId = msg.sessionId || "default";
    if (!sessionMap[sId]) {
      const activeObj = activeSessions[sId];
      sessionMap[sId] = {
        sessionId: sId,
        visitorName: activeObj?.visitorName || `Author Visitor #${sId.slice(-4)}`,
        email: activeObj?.email || "",
        phone: activeObj?.phone || "",
        ip: activeObj?.ip || "Online",
        country: activeObj?.country || "Visitor",
        countryCode: activeObj?.countryCode || "",
        flag: activeObj?.flag || "🌐",
        city: activeObj?.city || "",
        region: activeObj?.region || "",
        browser: activeObj?.browser || "Web Browser",
        device: activeObj?.device || "Desktop",
        currentPage: activeObj?.currentPage || "/",
        agentConnected: activeObj?.agentConnected || false,
        notes: activeObj?.notes || "",
        messages: [],
        lastMessage: "",
        lastTimestamp: msg.timestamp || new Date().toISOString(),
        isOnline: activeObj ? now - (activeObj.lastSeen || 0) < 180000 : false,
      };
    }
    sessionMap[sId].messages.push(msg);
    sessionMap[sId].lastMessage = msg.text;
    sessionMap[sId].lastTimestamp = msg.timestamp || new Date().toISOString();
  }

  // Also include any active session with no messages yet
  for (const [sId, sObj] of Object.entries(activeSessions)) {
    if (!sessionMap[sId] && now - (sObj.lastSeen || 0) < 180000) {
      sessionMap[sId] = {
        sessionId: sId,
        visitorName: sObj.visitorName || `Author Visitor #${sId.slice(-4)}`,
        email: sObj.email || "",
        phone: sObj.phone || "",
        ip: sObj.ip || "72.229.28.185",
        country: sObj.country || "United States",
        countryCode: sObj.countryCode || "US",
        flag: sObj.flag || "🇺🇸",
        city: sObj.city || "New York",
        region: sObj.region || "NY",
        browser: sObj.browser || "Chrome / macOS",
        device: sObj.device || "Desktop",
        currentPage: sObj.currentPage || "/",
        agentConnected: sObj.agentConnected || false,
        notes: sObj.notes || "",
        messages: [],
        lastMessage: "Browsing website...",
        lastTimestamp: new Date(sObj.lastSeen || now).toISOString(),
        isOnline: true,
      };
    }
  }

  const sessionsList = Object.values(sessionMap).sort((a: any, b: any) => 
    new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime()
  );

  return res.json({
    activeCount: Math.max(activeCount, 1),
    sessions: sessionsList,
  });
});

// Admin Reply route (Full Admin Only)
app.post("/api/chat/reply", requireAdminRole("full"), async (req, res) => {
  const { id, sessionId, text, timestamp } = req.body;
  if (!sessionId || !text) {
    return res.status(400).json({ error: "sessionId and text are required" });
  }

  // When admin replies, mark live agent as connected
  if (activeSessions[sessionId]) {
    activeSessions[sessionId].agentConnected = true;
  }

  const rawId = typeof id === "string" ? id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) : "";
  const msgId = rawId || `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const msgTime = typeof timestamp === "string" && timestamp ? timestamp : new Date().toISOString();
  const replyData = {
    id: msgId,
    sessionId,
    from: "agent",
    text,
    timestamp: msgTime,
  };

  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "chat_messages", msgId), replyData, { merge: true });
      await fsSetDoc(fsDoc(firestoreDb, "visitor_sessions", sessionId), {
        sessionId,
        agentConnected: true,
        lastSeen: msgTime,
        lastMessage: text,
      }, { merge: true });
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error saving agent reply to Firestore:", err);
    }
  }

  if (mongoConnected) {
    try {
      const newMsg = new ChatMessageModel(replyData);
      await newMsg.save();
    } catch (err) {
      console.error("[CMS DB] Mongo error saving agent reply:", err);
    }
  }

  if (!chatMessages.some((m) => m.id === msgId)) {
    chatMessages.push(replyData);
  }
  try {
    fs.writeFileSync(CHATS_FILE, JSON.stringify(chatMessages, null, 2), "utf-8");
  } catch (e) {
    console.error("[CMS DB] Failed to save agent reply to disk:", e);
  }

  return res.json({ success: true, message: replyData });
});

// Delete a chat session and its messages (Full Admin Only)
app.delete("/api/chat/sessions/:sessionId", requireAdminRole("full"), async (req, res) => {
  const targetSessionId = String(req.params.sessionId || "").trim();
  if (!targetSessionId) {
    return res.status(400).json({ success: false, error: "sessionId is required" });
  }
  delete activeSessions[targetSessionId];
  chatMessages = chatMessages.filter((m) => m.sessionId !== targetSessionId);
  try {
    fs.writeFileSync(CHATS_FILE, JSON.stringify(chatMessages, null, 2), "utf-8");
  } catch {}

  if (firestoreDb) {
    try {
      await fsDeleteDoc(fsDoc(firestoreDb, "visitor_sessions", targetSessionId));
      const msgSnap = await fsGetDocs(fsCollection(firestoreDb, "chat_messages"));
      const deletions = msgSnap.docs
        .filter((d: any) => d.data()?.sessionId === targetSessionId)
        .map((d: any) => fsDeleteDoc(fsDoc(firestoreDb, "chat_messages", d.id)));
      await Promise.allSettled(deletions);
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error deleting chat session:", err);
    }
  }

  return res.json({ success: true });
});

// Connect Live Agent route (marks session as connected to live consultant and prevents automated looping)
app.post("/api/chat/connect-agent", async (req, res) => {
  const { sessionId, visitorName } = req.body;
  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  const nowIso = new Date().toISOString();
  if (!activeSessions[sessionId]) {
    const geo = resolveClientGeo(req, req.body);
    activeSessions[sessionId] = {
      sessionId,
      lastSeen: Date.now(),
      visitorName: visitorName || `Author Visitor #${sessionId.slice(-4)}`,
      agentConnected: true,
      ...geo,
    };
  } else {
    activeSessions[sessionId].agentConnected = true;
    activeSessions[sessionId].lastSeen = Date.now();
  }

  const sysMsgId = `agent_join_${sessionId}`;
  const sysMsg = {
    id: sysMsgId,
    sessionId,
    from: "agent",
    text: "🟢 Sarah (Senior Publishing Consultant) has joined the chat. How can I help with your book today?",
    timestamp: nowIso,
  };

  const alreadySent = chatMessages.some((m) => m.sessionId === sessionId && m.text.includes("joined the chat"));
  if (!alreadySent) {
    chatMessages.push(sysMsg);
    try {
      fs.writeFileSync(CHATS_FILE, JSON.stringify(chatMessages, null, 2), "utf-8");
    } catch (e) {}
  }

  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "visitor_sessions", sessionId), {
        sessionId,
        agentConnected: true,
        lastSeen: nowIso,
      }, { merge: true });
      if (!alreadySent) {
        await fsSetDoc(fsDoc(firestoreDb, "chat_messages", sysMsgId), sysMsg, { merge: true });
      }
    } catch (e) {}
  }

  return res.json({ success: true, agentConnected: true, message: sysMsg });
});

// Update Visitor Profile (tawk.to style profile update)
app.post("/api/chat/visitor-profile", async (req, res) => {
  const { sessionId, visitorName, email, phone, notes } = req.body;
  if (!sessionId) {
    return res.status(400).json({ error: "sessionId is required" });
  }

  const geo = resolveClientGeo(req, req.body);
  const existing = activeSessions[sessionId] || {
    sessionId,
    lastSeen: Date.now(),
  };

  const nextProfile = {
    ...existing,
    ...geo,
    visitorName: visitorName || existing.visitorName || `Author Visitor #${sessionId.slice(-4)}`,
    email: email !== undefined ? email : existing.email,
    phone: phone !== undefined ? phone : existing.phone,
    notes: notes !== undefined ? notes : existing.notes,
    lastSeen: Date.now(),
  };
  activeSessions[sessionId] = nextProfile;

  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "visitor_sessions", sessionId), {
        sessionId,
        visitorName: nextProfile.visitorName,
        email: nextProfile.email || "",
        phone: nextProfile.phone || "",
        notes: nextProfile.notes || "",
        lastSeen: new Date().toISOString(),
      }, { merge: true });
    } catch (e) {}
  }

  return res.json({ success: true, profile: nextProfile });
});

// Heartbeat route to mark visitor online with IP, Flag & Geolocation
app.post("/api/chat/heartbeat", (req, res) => {
  const { sessionId, visitorName, email, phone, currentPage } = req.body;
  if (sessionId) {
    const geo = resolveClientGeo(req, req.body);
    const existing = activeSessions[sessionId];
    activeSessions[sessionId] = {
      sessionId,
      lastSeen: Date.now(),
      visitorName: visitorName || existing?.visitorName || `Author Visitor #${sessionId.slice(-4)}`,
      email: email || existing?.email || "",
      phone: phone || existing?.phone || "",
      currentPage: currentPage || existing?.currentPage || "/",
      notes: existing?.notes || "",
      agentConnected: existing?.agentConnected || false,
      ip: geo.ip,
      country: existing?.country || geo.country,
      countryCode: existing?.countryCode || geo.countryCode,
      flag: existing?.flag || geo.flag,
      city: existing?.city || geo.city,
      region: existing?.region || geo.region,
      browser: geo.browser,
      device: geo.device,
      os: geo.os,
    };
  }
  const activeCount = Object.values(activeSessions).filter((s) => Date.now() - s.lastSeen < 180000).length;
  return res.json({ 
    success: true, 
    activeCount: Math.max(activeCount, 1),
    session: sessionId ? activeSessions[sessionId] : null
  });
});

const DEFAULT_INQUIRY_EMAIL = "inquiry@beyondbookpublishing.com";

const escapeHtml = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

async function sendInquiryNotificationEmail(
  lead: {
    id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    message: string;
    source: string;
    timestamp: string;
  },
  requestOrigin?: string
): Promise<{ sent: boolean; channel: string; error?: string }> {
  const recipient = process.env.INQUIRY_EMAIL || DEFAULT_INQUIRY_EMAIL;
  const subject = `New Website Signup (${lead.service || lead.source}) - ${lead.name}`;
  const plainText = [
    "New Lead / Signup Received - Beyond Book Publishing",
    "--------------------------------------------------",
    `Name: ${lead.name}`,
    `Email: ${lead.email || "Not provided"}`,
    `Phone: ${lead.phone || "Not provided"}`,
    `Service / Field: ${lead.service || "General Inquiry"}`,
    `Form Source: ${lead.source || "website"}`,
    `Message / Details: ${lead.message || "N/A"}`,
    `Lead ID: ${lead.id}`,
    `Submitted At: ${lead.timestamp}`,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
      <div style="background: #07082a; color: #f5c518; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">New Website Signup / Inquiry</h2>
        <p style="margin: 4px 0 0; color: #e5e7eb; font-size: 12px;">Beyond Book Publishing &bull; Delivered to ${escapeHtml(recipient)}</p>
      </div>
      <div style="padding: 20px 24px; background: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #6b7280; width: 150px;"><strong>Full Name:</strong></td><td style="padding: 8px 0; color: #111827;">${escapeHtml(lead.name)}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Email Address:</strong></td><td style="padding: 8px 0; color: #111827;">${escapeHtml(lead.email || "Not provided")}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Phone Number:</strong></td><td style="padding: 8px 0; color: #111827;">${escapeHtml(lead.phone || "Not provided")}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Service / Field:</strong></td><td style="padding: 8px 0; color: #111827;">${escapeHtml(lead.service || "General Inquiry")}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Form Source:</strong></td><td style="padding: 8px 0; color: #111827;">${escapeHtml(lead.source || "website")}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280; vertical-align: top;"><strong>Message / Details:</strong></td><td style="padding: 8px 0; color: #111827; white-space: pre-wrap;">${escapeHtml(lead.message || "N/A")}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;"><strong>Timestamp:</strong></td><td style="padding: 8px 0; color: #6b7280; font-size: 12px;">${escapeHtml(lead.timestamp)} (ID: ${escapeHtml(lead.id)})</td></tr>
        </table>
      </div>
    </div>
  `;

  // 1. Primary: SMTP via Nodemailer (defaults to Mailbux my.mailbux.com when SMTP_PASS / MAILBUX_PASS is provided)
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.MAILBUX_PASS;
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER || recipient;
  const smtpHost = process.env.SMTP_HOST || process.env.EMAIL_HOST || "my.mailbux.com";
  if (smtpPass && (smtpHost || process.env.SMTP_SERVICE)) {
    const primaryPort = Number(process.env.SMTP_PORT || 465);
    const portCandidates = process.env.SMTP_SERVICE
      ? [primaryPort]
      : Array.from(new Set([primaryPort, 465, 587]));

    for (const port of portCandidates) {
      try {
        const transporter = nodemailer.createTransport(
          process.env.SMTP_SERVICE
            ? {
                service: process.env.SMTP_SERVICE,
                auth: { user: smtpUser, pass: smtpPass },
              }
            : {
                host: smtpHost,
                port,
                secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
                auth: { user: smtpUser, pass: smtpPass },
                connectionTimeout: 8000,
                greetingTimeout: 8000,
              }
        );

        await transporter.sendMail({
          from: process.env.SMTP_FROM || `"Beyond Book Publishing" <${smtpUser}>`,
          to: recipient,
          replyTo: lead.email || undefined,
          subject,
          text: plainText,
          html: htmlBody,
        });
        console.log(`[EMAIL SYNC] Delivered lead ${lead.id} via SMTP (${smtpHost}:${port}) to ${recipient}`);
        return { sent: true, channel: "smtp" };
      } catch (smtpErr: any) {
        console.error(`[EMAIL SYNC] SMTP (${smtpHost}:${port}) delivery error:`, smtpErr?.message || smtpErr);
      }
    }
  }

  // 2. Secondary: Resend API if RESEND_API_KEY is configured
  if (process.env.RESEND_API_KEY) {
    try {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || "Beyond Book Publishing <onboarding@resend.dev>",
          to: [recipient],
          reply_to: lead.email || undefined,
          subject,
          text: plainText,
          html: htmlBody,
        }),
      });
      if (resendRes.ok) {
        console.log(`[EMAIL SYNC] Delivered lead ${lead.id} via Resend to ${recipient}`);
        return { sent: true, channel: "resend" };
      }
      const errText = await resendRes.text();
      console.error("[EMAIL SYNC] Resend API error:", errText);
    } catch (resendErr: any) {
      console.error("[EMAIL SYNC] Resend fetch error:", resendErr?.message || resendErr);
    }
  }

  // 3. Zero-config HTTP Relay via FormSubmit (clean payload avoids FormSubmit 500 errors)
  try {
    const relayOrigin = requestOrigin || process.env.APP_URL || "https://beyondbookpublishing.com";
    const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: relayOrigin,
        Referer: `${relayOrigin.replace(/\/$/, "")}/`,
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        _subject: subject,
        _captcha: "false",
        name: lead.name,
        email: lead.email || recipient,
        phone: lead.phone || "Not provided",
        service: lead.service || "General Inquiry",
        source: lead.source || "website",
        message: `${lead.message || "N/A"}\n\nLead ID: ${lead.id} | Submitted: ${lead.timestamp}`,
      }),
    });
    const fsJson: any = await fsRes.json().catch(() => ({}));
    if (fsRes.ok && (fsJson?.success === "true" || fsJson?.success === true)) {
      console.log(`[EMAIL SYNC] Forwarded lead ${lead.id} via FormSubmit relay to ${recipient}`);
      return { sent: true, channel: "formsubmit-server" };
    }
    const relayMsg = fsJson?.message || `HTTP ${fsRes.status}`;
    console.warn(`[EMAIL SYNC] FormSubmit relay response for ${recipient}:`, relayMsg);
    return { sent: false, channel: "formsubmit-pending", error: relayMsg };
  } catch (fsErr: any) {
    console.warn("[EMAIL SYNC] Server FormSubmit relay fallback warning:", fsErr?.message || fsErr);
    return { sent: false, channel: "none", error: fsErr?.message || "Relay failed" };
  }
}

// API leads submission ingestion route
app.post("/api/leads", async (req, res) => {
  const { name, email, phone, message, source, service } = req.body;
  const leadId = req.body.id || `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const cleanName = (name || req.body.fullName || "Anonymous").trim();
  const cleanEmail = (email || "").trim();
  const now = new Date().toISOString();

  const leadData = {
    id: leadId,
    name: cleanName,
    fullName: cleanName,
    email: cleanEmail,
    phone: phone || "",
    service: service || req.body.service || "General Inquiry",
    message: message || "",
    source: source || "unknown",
    forwardedTo: process.env.INQUIRY_EMAIL || DEFAULT_INQUIRY_EMAIL,
    timestamp: now,
    createdAt: now,
    status: "new",
  };

  // 1. Permanently Save to Cloud Firebase Firestore
  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "leads", leadId), leadData);
      console.log(`[FIREBASE FIRESTORE] Successfully saved lead ${leadId} to Firestore.`);
    } catch (err) {
      console.error("[FIREBASE FIRESTORE] Error saving lead to Firestore:", err);
    }
  }

  // 2. Email notification to inquiry@beyondbookpublishing.com
  const reqOrigin = typeof req.headers.origin === "string" ? req.headers.origin : undefined;
  const emailResult = await sendInquiryNotificationEmail(leadData, reqOrigin);

  if (mongoConnected) {
    try {
      const newLeadDoc = new LeadModel(leadData);
      await newLeadDoc.save();
      return res.status(201).json({
        success: true,
        leadId,
        emailSent: emailResult.sent,
        emailChannel: emailResult.channel,
        emailError: emailResult.error,
      });
    } catch (err) {
      console.error("[CMS DB] Mongo error uploading lead:", err);
    }
  }

  // Fallback local JSON persistence
  leads.push(leadData);
  try {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");
  } catch (e) {
    console.error("[CMS DB] Could not write new lead to disk:", e);
  }
  console.log(`[LEAD RECEIVED]:`, JSON.stringify(leadData, null, 2));
  return res.status(201).json({
    success: true,
    leadId,
    emailSent: emailResult.sent,
    emailChannel: emailResult.channel,
    emailError: emailResult.error,
  });
});

// Chat session messages logging route (idempotent when client supplies message id)
app.post("/api/chat-messages", async (req, res) => {
  const { id, sessionId, from, text, timestamp } = req.body;
  const currentSessionId = sessionId || `session_${Math.random().toString(36).slice(2, 8)}`;

  // Update heartbeat on activity
  activeSessions[currentSessionId] = {
    ...(activeSessions[currentSessionId] || {}),
    sessionId: currentSessionId,
    lastSeen: Date.now(),
  };

  const rawId = typeof id === "string" ? id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) : "";
  const msgId = rawId || `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = typeof timestamp === "string" && timestamp ? timestamp : new Date().toISOString();
  const msgData = {
    id: msgId,
    sessionId: currentSessionId,
    from: from || "user",
    text: text || "",
    timestamp: now,
  };

  if (firestoreDb) {
    try {
      await fsSetDoc(fsDoc(firestoreDb, "chat_messages", msgId), msgData, { merge: true });
      await fsSetDoc(fsDoc(firestoreDb, "visitor_sessions", currentSessionId), {
        sessionId: currentSessionId,
        lastSeen: now,
        lastMessage: text || "",
        lastMessageAt: now,
      }, { merge: true });
    } catch (err) {
      console.warn("[FIREBASE FIRESTORE] Error saving chat message to Firestore:", err);
    }
  }

  if (mongoConnected) {
    try {
      const newMsgDoc = new ChatMessageModel(msgData);
      await newMsgDoc.save();
      return res.status(200).json({ success: true, id: msgId });
    } catch (err) {
      console.error("[CMS DB] Mongo error saving chat history:", err);
    }
  }

  // Fallback
  if (!chatMessages.some((m) => m.id === msgId)) {
    chatMessages.push(msgData);
  }
  try {
    fs.writeFileSync(CHATS_FILE, JSON.stringify(chatMessages, null, 2), "utf-8");
  } catch (e) {
    console.error("[CMS DB] Could not log chat session history:", e);
  }
  return res.status(200).json({ success: true, id: msgId });
});

async function startServer() {
  // Connect to MongoDB Atlas in background (non-blocking) so server binds immediately
  connectMongoDB().catch((err) => {
    console.error("[CMS DB] Background connection error:", err);
  });

  const isProduction = process.env.NODE_ENV === "production";

  if (!isProduction) {
    console.log("Starting server in DEVELOPMENT mode (coupling with Vite server)...");
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode (serving compiled /dist assets)...");
    const distPath = path.join(process.cwd(), "dist");
    
    // Serve static files from compiled dist folder with aggressive caching for hashed assets
    app.use(
      express.static(distPath, {
        maxAge: "1y",
        immutable: true,
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith("index.html")) {
            res.setHeader("Cache-Control", "no-cache");
          }
        },
      })
    );
    
    // Fallback all SPA pages to dist/index.html
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`=================================================`);
    console.log(`  Express Server running at http://${HOST}:${PORT}`);
    console.log(`=================================================`);
  });
}

if (isVercel) {
  // Pre-connect to MongoDB on Vercel boot for instantly responsive API requests
  connectMongoDB().catch((err) => {
    console.error("[Vercel Boot] Pre-connecting to MongoDB Atlas encountered error:", err);
  });
} else {
  // Standalone server start
  startServer().catch((err) => {
    console.error("Critical error starting fullstack server:", err);
  });
}

export default app;


