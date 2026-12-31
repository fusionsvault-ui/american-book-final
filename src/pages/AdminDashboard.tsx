import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "wouter";
import { useCMS, CMSData, fallbackCMSData } from "../components/CMSContext";
import { BlogPostItem, TestimonialItem, PortfolioBookItem, PricingPackageItem, CustomPageItem, RedirectRule } from "../types";
import { ServiceItem, SERVICES } from "../data/servicesData";
import { ArticleRenderer, slugifyHeading } from "../components/ArticleRenderer";
import { VisualEditor } from "../components/VisualEditor";
import { LEGACY_BLOG_REDIRECTS } from "../components/CMSContext";
import { downloadSeoGuidePdf } from "../lib/seoGuidePdf";
import { 
  LayoutDashboard, 
  FileText, 
  Wrench, 
  Tag, 
  Search, 
  Globe, 
  Image as ImageIcon, 
  Phone, 
  Users, 
  Database, 
  Save, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Check, 
  CheckCircle, 
  AlertCircle, 
  RefreshCw, 
  Download, 
  Upload, 
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown, 
  Clock, 
  Calendar, 
  Sparkles, 
  Bold, 
  Italic, 
  Heading2, 
  Heading3, 
  List, 
  ListOrdered, 
  Quote, 
  Link2, 
  X, 
  ChevronRight,
  BookOpen,
  ArrowRight,
  Star,
  Layers,
  Settings,
  MessageSquare,
  Share2,
  Smartphone,
  Monitor,
  Copy,
  Info,
  Lock,
  LogOut,
  Send,
  Radio,
  Sliders,
  HelpCircle,
  FileCheck,
  FilePlus,
  MapPin,
  User,
  UserCheck,
  Laptop,
  ShieldAlert,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Server,
  HardDrive,
  Cpu,
  Activity,
  Wifi,
  Shuffle,
} from "lucide-react";

interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  source: string;
  timestamp: string;
}

interface ChatSessionItem {
  sessionId: string;
  visitorName: string;
  messages: Array<{ from: "agent" | "user"; text: string; timestamp?: string }>;
  lastMessage: string;
  lastTimestamp: string;
  isOnline: boolean;
  email?: string;
  phone?: string;
  ip?: string;
  country?: string;
  countryCode?: string;
  flag?: string;
  city?: string;
  region?: string;
  browser?: string;
  device?: string;
  currentPage?: string;
  agentConnected?: boolean;
  notes?: string;
}

type AdminTab = 
  | "dashboard" 
  | "posts" 
  | "pages"
  | "redirects"
  | "services" 
  | "header_branding"
  | "live_chat"
  | "pricing" 
  | "testimonials"
  | "portfolio"
  | "media" 
  | "seo" 
  | "contact" 
  | "leads" 
  | "hosting"
  | "tools";

export const AdminDashboard: React.FC = () => {
  const { data: cms, saveData, refresh, clearCache, resetToDefaults, dbConnected, syncStatus } = useCMS();

  // ================= AUTHENTICATION STATE =================
  const [authToken, setAuthToken] = useState<string>("");
  const [adminRole, setAdminRole] = useState<"full" | "seo">("full");
  const [loggedInUsername, setLoggedInUsername] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // SEO Account Status & First-Time Setup State
  const [seoConfigured, setSeoConfigured] = useState<boolean | null>(null);
  const [seoSetupMode, setSeoSetupMode] = useState(false);
  const [seoSetupUsername, setSeoSetupUsername] = useState("seo");
  const [seoSetupPassword, setSeoSetupPassword] = useState("");
  const [seoSetupConfirm, setSeoSetupConfirm] = useState("");
  const [seoSetupError, setSeoSetupError] = useState("");
  const [seoSetupLoading, setSeoSetupLoading] = useState(false);

  // Full Admin -> SEO Credentials Editor State
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [seoCredUsername, setSeoCredUsername] = useState("seo");
  const [seoCredPassword, setSeoCredPassword] = useState("");
  const [seoCredStatus, setSeoCredStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [seoCredMessage, setSeoCredMessage] = useState("");

  // Cache clearing state
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [cacheToast, setCacheToast] = useState("");

  const handleClearCache = async () => {
    setIsClearingCache(true);
    try {
      const ok = await clearCache(authToken);
      if (ok) {
        setCacheToast("⚡ Cache purged! Latest CMS & Firestore changes are now 100% live on all devices.");
        setTimeout(() => setCacheToast(""), 5000);
      } else {
        setCacheToast("⚠️ Cache purge completed with local sync.");
        setTimeout(() => setCacheToast(""), 4000);
      }
    } catch (e) {
      setCacheToast("Network error while purging cache.");
      setTimeout(() => setCacheToast(""), 4000);
    } finally {
      setIsClearingCache(false);
    }
  };

  // Tab State
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [formData, setFormData] = useState<CMSData>(cms);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [saveMessage, setSaveMessage] = useState("");

  // Navigation Menu Builder State (under header_branding tab)
  const [newMenuLabel, setNewMenuLabel] = useState("");
  const [newMenuHref, setNewMenuHref] = useState("");

  // Post Editor State
  const [editingPost, setEditingPost] = useState<BlogPostItem | null>(null);
  const [originalEditingPostSlug, setOriginalEditingPostSlug] = useState<string>("");
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postSearch, setPostSearch] = useState("");
  const [postCategoryFilter, setPostCategoryFilter] = useState("All");
  const [previewPostMode, setPreviewPostMode] = useState(false);

  // Detailed Service Editor State (Full Service Pages)
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [serviceSearch, setServiceSearch] = useState("");

  // Custom Pages & WordPress All Pages State
  const [editingCustomPage, setEditingCustomPage] = useState<CustomPageItem | null>(null);
  const [isCreatingCustomPage, setIsCreatingCustomPage] = useState(false);
  const [previewCustomPageMode, setPreviewCustomPageMode] = useState(false);
  const [customPageSearch, setCustomPageSearch] = useState("");
  const [pagesStatusFilter, setPagesStatusFilter] = useState<"all" | "published" | "draft" | "core">("all");
  const [pagesSearch, setPagesSearch] = useState("");

  // Redirections (301/302) Manager State
  const [redirectFrom, setRedirectFrom] = useState("");
  const [redirectTo, setRedirectTo] = useState("/");
  const [redirectType, setRedirectType] = useState<301 | 302>(301);
  const [redirectNote, setRedirectNote] = useState("");
  const [redirectSearch, setRedirectSearch] = useState("");
  const [editingRedirectId, setEditingRedirectId] = useState<string | null>(null);
  const [redirectFeedback, setRedirectFeedback] = useState("");

  // Pages Sub-tab State (WordPress All Pages + Custom Pages + all core pages on the website)
  const [pagesSubTab, setPagesSubTab] = useState<
    | "all"
    | "custom"
    | "home" 
    | "about" 
    | "services"
    | "portfolio"
    | "pricing"
    | "faq"
    | "blog"
    | "contact" 
    | "policies"
    | "footer"
  >("all");

  // Testimonials Editor State
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [isCreatingTestimonial, setIsCreatingTestimonial] = useState(false);

  // Portfolio Editor State
  const [editingBook, setEditingBook] = useState<PortfolioBookItem | null>(null);
  const [isCreatingBook, setIsCreatingBook] = useState(false);

  // Media Tester State
  const [mediaTestUrl, setMediaTestUrl] = useState("");
  const [mediaCopyFeedback, setMediaCopyFeedback] = useState("");

  // SEO Preview & SERP device State (supports core pages and service:slug)
  const [seoActivePage, setSeoActivePage] = useState<string>("home");
  const [serpDevice, setSerpDevice] = useState<"desktop" | "mobile">("desktop");
  const [sitemapUploadFeedback, setSitemapUploadFeedback] = useState("");
  const [schemaValidationStatus, setSchemaValidationStatus] = useState<"valid" | "invalid" | "idle">("idle");
  const [seoSearchFilter, setSeoSearchFilter] = useState("");

  // Leads State
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [leadSearch, setLeadSearch] = useState("");
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);

  // Live Chat Management State
  const [chatSessions, setChatSessions] = useState<ChatSessionItem[]>([]);
  const [activeChatSessionId, setActiveChatSessionId] = useState<string>("");
  const [liveVisitorCount, setLiveVisitorCount] = useState(0);
  const [adminReplyText, setAdminReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [chatFilterTab, setChatFilterTab] = useState<"chats" | "online" | "all">("chats");
  const [chatRightTab, setChatRightTab] = useState<"visitor" | "agent_profile">("visitor");
  const [agentProfileSavedNotice, setAgentProfileSavedNotice] = useState(false);
  const [leadConvertedNotice, setLeadConvertedNotice] = useState(false);

  const adminMessagesBoxRef = useRef<HTMLDivElement>(null);
  const adminReplyInputRef = useRef<HTMLTextAreaElement>(null);
  const chatMessagesCacheRef = useRef<any[]>([]);
  const visitorSessionsCacheRef = useRef<Record<string, any>>({});
  const isDirtyRef = useRef(false);

  // Helper: Deterministically merge cached Firestore messages + visitor sessions without jumping active chat
  const rebuildChatSessions = () => {
    const sessionMap: Record<string, any> = {};

    for (const msg of chatMessagesCacheRef.current) {
      const sId = msg.sessionId || "default";
      if (!sessionMap[sId]) {
        sessionMap[sId] = {
          sessionId: sId,
          visitorName: `Author Visitor #${sId.slice(-4)}`,
          messages: [],
          lastMessage: "",
          lastTimestamp: msg.timestamp || new Date().toISOString(),
          isOnline: true,
        };
      }
      sessionMap[sId].messages.push(msg);
    }

    // Sort messages inside each session strictly by timestamp ascending & deduplicate by id
    for (const sId of Object.keys(sessionMap)) {
      const dedup = new Map<string, any>();
      for (const m of sessionMap[sId].messages) {
        const key = m.id || `${m.from}_${m.timestamp}_${m.text}`;
        dedup.set(key, m);
      }
      const sortedMsgs = Array.from(dedup.values()).sort(
        (a: any, b: any) =>
          new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
      );
      sessionMap[sId].messages = sortedMsgs;
      const latest = sortedMsgs[sortedMsgs.length - 1];
      if (latest) {
        sessionMap[sId].lastMessage = latest.text || "";
        sessionMap[sId].lastTimestamp = latest.timestamp || sessionMap[sId].lastTimestamp;
      }
    }

    for (const [docId, rawData] of Object.entries(visitorSessionsCacheRef.current)) {
      const sData: any = rawData || {};
      const existing = sessionMap[docId];
      const lastSeenMs = sData.lastSeen ? new Date(sData.lastSeen).getTime() : 0;
      const isOnline = lastSeenMs > 0 ? Date.now() - lastSeenMs < 180000 : false;
      const existingTs = existing?.lastTimestamp ? new Date(existing.lastTimestamp).getTime() : 0;
      const latestTs = Math.max(existingTs, lastSeenMs);

      sessionMap[docId] = {
        sessionId: docId,
        visitorName: sData.visitorName || existing?.visitorName || `Author Visitor #${docId.slice(-4)}`,
        email: sData.email || existing?.email || "",
        phone: sData.phone || existing?.phone || "",
        ip: sData.ip || existing?.ip || "Online",
        country: sData.country || existing?.country || "Visitor",
        countryCode: sData.countryCode || existing?.countryCode || "",
        flag: sData.flag || existing?.flag || "🌐",
        city: sData.city || existing?.city || "",
        region: sData.region || existing?.region || "",
        browser: sData.browser || existing?.browser || "Web Browser",
        device: sData.device || existing?.device || "Desktop",
        currentPage: sData.currentPage || existing?.currentPage || "/",
        notes: sData.notes || existing?.notes || "",
        messages: existing?.messages || [],
        lastMessage: existing?.lastMessage || sData.lastMessage || "Browsing site",
        lastMessageAt: existing?.lastTimestamp || sData.lastMessageAt || "",
        lastTimestamp: existing?.lastTimestamp || (latestTs > 0 ? new Date(latestTs).toISOString() : new Date().toISOString()),
        isOnline,
      };
    }

    // Prioritize real conversations (with messages) sorted by their latest message time so page-view heartbeats don't bury active chats
    const sessionsList = Object.values(sessionMap).sort((a: any, b: any) => {
      const aHasMsgs = (a.messages?.length || 0) > 0 ? 1 : 0;
      const bHasMsgs = (b.messages?.length || 0) > 0 ? 1 : 0;
      if (aHasMsgs !== bHasMsgs) return bHasMsgs - aHasMsgs;
      const aTime = new Date(a.lastMessageAt || a.lastTimestamp || 0).getTime();
      const bTime = new Date(b.lastMessageAt || b.lastTimestamp || 0).getTime();
      return bTime - aTime;
    });

    setChatSessions(sessionsList);
    setLiveVisitorCount(sessionsList.filter((s: any) => s.isOnline).length);

    // Keep user's selected chat locked in — NEVER jump away when updates arrive!
    setActiveChatSessionId((prev) => {
      if (prev && sessionsList.some((s: any) => s.sessionId === prev)) {
        return prev;
      }
      return sessionsList[0]?.sessionId || "";
    });
  };

  // Sync formData with external CMS updates only when not actively editing unsaved changes
  useEffect(() => {
    if (!isDirtyRef.current) {
      setFormData(cms);
    }
  }, [cms]);

  const safeParseJson = async (res: Response): Promise<any | null> => {
    try {
      const text = await res.text();
      if (!text || (!text.trim().startsWith("{") && !text.trim().startsWith("["))) return null;
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const hashPasswordPBKDF2 = async (password: string): Promise<string> => {
    const enc = new TextEncoder();
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    const saltHex = Array.from(saltBytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: enc.encode(saltHex), iterations: 100000, hash: "SHA-256" },
      keyMaterial,
      256
    );
    const hashHex = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
    return `pbkdf2$100000$${saltHex}$${hashHex}`;
  };

  const verifyPasswordPBKDF2 = async (password: string, storedHash: string): Promise<boolean> => {
    try {
      if (!storedHash.startsWith("pbkdf2$")) return false;
      const parts = storedHash.split("$");
      if (parts.length !== 4) return false;
      const iterations = Number(parts[1]);
      const salt = parts[2];
      const expectedHex = parts[3];
      if (!iterations || !salt || !expectedHex) return false;
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
      const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: enc.encode(salt), iterations, hash: "SHA-256" },
        keyMaterial,
        256
      );
      const actualHex = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
      return actualHex === expectedHex;
    } catch {
      return false;
    }
  };

  // Load SEO credential status on mount (with Firestore fallback if /api unavailable)
  useEffect(() => {
    try {
      sessionStorage.removeItem("admin_authenticated");
      localStorage.removeItem("admin_authenticated");
    } catch {}
    (async () => {
      try {
        const res = await fetch("/api/admin/auth-status", { credentials: "same-origin" });
        const d = await safeParseJson(res);
        if (res.ok && d) {
          setSeoConfigured(Boolean(d.seoConfigured));
          if (d.seoUsername) {
            setSeoSetupUsername(d.seoUsername);
            setSeoCredUsername(d.seoUsername);
          }
          return;
        }
      } catch {}

      try {
        const { db } = await import("../lib/firebase");
        const { doc, getDoc } = await import("firebase/firestore");
        const authSnap = await getDoc(doc(db, "cms", "admin_auth"));
        if (authSnap.exists()) {
          const authData = authSnap.data() || {};
          setSeoConfigured(Boolean(authData.seoPasswordHash));
          if (authData.seoUsername) {
            setSeoSetupUsername(authData.seoUsername);
            setSeoCredUsername(authData.seoUsername);
          }
        } else {
          setSeoConfigured(false);
        }
      } catch {
        setSeoConfigured(false);
      }
    })();
  }, []);

  // Fetch leads and attach realtime Firestore listener ONLY for Full Admin
  useEffect(() => {
    if (!isAuthenticated || adminRole !== "full") {
      setLeads([]);
      return;
    }
    fetchLeads();

    let unsubLeads: (() => void) | undefined;
    (async () => {
      try {
        const { db } = await import("../lib/firebase");
        const { collection, onSnapshot } = await import("firebase/firestore");
        unsubLeads = onSnapshot(collection(db, "leads"), (snap) => {
          if (!snap.empty) {
            const liveLeads = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            liveLeads.sort((a: any, b: any) => new Date(b.timestamp || b.createdAt || 0).getTime() - new Date(a.timestamp || a.createdAt || 0).getTime());
            setLeads(liveLeads);
          }
        }, (err) => {
          console.warn("[LEADS] Realtime Firestore sync error:", err);
        });
      } catch (e) {
        // Fallback to fetchLeads
      }
    })();

    return () => {
      if (unsubLeads) unsubLeads();
    };
  }, [isAuthenticated, adminRole, authToken]);

  // Live Chat Real-Time Firestore Listeners ONLY for Full Admin
  useEffect(() => {
    if (!isAuthenticated || adminRole !== "full") {
      setChatSessions([]);
      setLiveVisitorCount(0);
      return;
    }

    let unsubChat: (() => void) | undefined;
    let unsubVisitor: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const { db } = await import("../lib/firebase");
        const { collection, onSnapshot } = await import("firebase/firestore");
        if (cancelled) return;

        unsubChat = onSnapshot(
          collection(db, "chat_messages"),
          (snap) => {
            if (cancelled) return;
            chatMessagesCacheRef.current = snap.docs.map((d) => ({
              id: d.id,
              ...d.data(),
            }));
            rebuildChatSessions();
          },
          (err) => {
            console.warn("[CHAT] Realtime Firestore messages error:", err);
          }
        );

        unsubVisitor = onSnapshot(
          collection(db, "visitor_sessions"),
          (snap) => {
            if (cancelled) return;
            const map: Record<string, any> = {};
            snap.docs.forEach((d) => {
              map[d.id] = d.data();
            });
            visitorSessionsCacheRef.current = map;
            rebuildChatSessions();
          },
          (err) => {
            console.warn("[VISITOR] Realtime Firestore sessions error:", err);
          }
        );
      } catch (e) {
        fetchChatSessions();
      }
    })();

    return () => {
      cancelled = true;
      if (unsubChat) unsubChat();
      if (unsubVisitor) unsubVisitor();
    };
  }, [isAuthenticated, adminRole, authToken]);

  const fetchChatSessions = async () => {
    if (adminRole !== "full") return;
    // Primary: Direct Firestore read so Admin always sees the true database state
    try {
      const { db } = await import("../lib/firebase");
      const { collection, getDocs } = await import("firebase/firestore");
      const [msgSnap, sessSnap] = await Promise.all([
        getDocs(collection(db, "chat_messages")),
        getDocs(collection(db, "visitor_sessions")),
      ]);

      chatMessagesCacheRef.current = msgSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      const map: Record<string, any> = {};
      sessSnap.docs.forEach((d) => {
        map[d.id] = d.data();
      });
      visitorSessionsCacheRef.current = map;
      rebuildChatSessions();
      return;
    } catch (fbErr) {
      console.warn("[CHAT] Direct Firestore session fetch error, trying API:", fbErr);
    }

    // Fallback: Server API
    try {
      const res = await fetch("/api/chat/sessions", {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.sessions && data.sessions.length > 0) {
          setLiveVisitorCount(data.activeCount || data.sessions.length);
          setChatSessions(data.sessions);
          setActiveChatSessionId((prev) =>
            prev && data.sessions.some((s: any) => s.sessionId === prev)
              ? prev
              : data.sessions[0].sessionId
          );
        }
      }
    } catch (e) {}
  };

  const fetchLeads = async () => {
    if (adminRole !== "full") return;
    setIsLoadingLeads(true);
    let loadedLeads: any[] = [];
    try {
      const res = await fetch("/api/leads", {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          loadedLeads = data;
        }
      }
    } catch (err) {
      console.warn("API leads fetch fallback:", err);
    }

    // Direct Firestore fallback for Vercel / serverless deployments
    if (loadedLeads.length === 0) {
      try {
        const { db } = await import("../lib/firebase");
        const { collection, getDocs } = await import("firebase/firestore");
        const snap = await getDocs(collection(db, "leads"));
        if (!snap.empty) {
          loadedLeads = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          loadedLeads.sort((a: any, b: any) => new Date(b.timestamp || b.createdAt || 0).getTime() - new Date(a.timestamp || a.createdAt || 0).getTime());
        }
      } catch (fbErr) {
        console.warn("Direct Firestore leads fetch error:", fbErr);
      }
    }

    setLeads(loadedLeads);
    setIsLoadingLeads(false);
  };

  // ================= HOSTING & INFRASTRUCTURE STATS =================
  const [hostingStats, setHostingStats] = useState<any>(null);
  const [hostingLoading, setHostingLoading] = useState(false);

  const fetchHostingStats = async () => {
    if (adminRole !== "full") return;
    setHostingLoading(true);
    try {
      const res = await fetch("/api/admin/hosting-stats", {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        setHostingStats(data);
      }
    } catch (err) {
      console.warn("Could not load live hosting stats:", err);
    } finally {
      setHostingLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && adminRole === "full" && (activeTab === "hosting" || activeTab === "dashboard")) {
      fetchHostingStats();
    }
  }, [isAuthenticated, adminRole, activeTab, authToken]);

  // Enforce allowed tabs when signed in as SEO Limited role (Leads & Live Chat excluded)
  const SEO_ALLOWED_TABS: AdminTab[] = ["dashboard", "posts", "pages", "redirects", "services", "portfolio", "media", "header_branding", "seo"];
  useEffect(() => {
    if (isAuthenticated && adminRole === "seo" && !SEO_ALLOWED_TABS.includes(activeTab)) {
      setActiveTab("seo");
    }
  }, [isAuthenticated, adminRole, activeTab]);

  // ================= AUTHENTICATION HANDLERS =================
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    const cleanUserInput = loginUsername.trim();
    const cleanUserLower = cleanUserInput.toLowerCase();

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: cleanUserInput,
          password: loginPassword,
        }),
      });

      const data = await safeParseJson(res);
      if (data) {
        if (res.ok && data.success && data.token) {
          const role: "full" | "seo" = data.role === "seo" ? "seo" : "full";
          setAuthToken(data.token);
          setAdminRole(role);
          setLoggedInUsername(data.username || cleanUserInput);
          setActiveTab(role === "seo" ? "seo" : "dashboard");
          setIsAuthenticated(true);
          setLoginError("");
          setLoginLoading(false);
          return;
        }
        setLoginError(data.error || "Invalid username or password. Please verify your credentials.");
        setLoginLoading(false);
        return;
      }
    } catch {
      // Server endpoint unreachable or returned non-JSON (e.g. serverless/static fallback)
    }

    // Firestore fallback verification when /api/admin/login is unreachable
    try {
      const { db } = await import("../lib/firebase");
      const { doc, getDoc } = await import("firebase/firestore");

      // 1. Check Full Admin against live Firestore CMS document
      let validUser = formData.admin_username || "admin";
      let validPass = formData.admin_password || "RRAdmin786110@seo";
      try {
        const cmsSnap = await getDoc(doc(db, "cms", "website_content"));
        if (cmsSnap.exists()) {
          const cmsDoc = cmsSnap.data() || {};
          if (cmsDoc.admin_username) validUser = String(cmsDoc.admin_username);
          if (cmsDoc.admin_password && cmsDoc.admin_password !== "admin123") {
            validPass = String(cmsDoc.admin_password);
          }
        }
      } catch {}

      if (
        (cleanUserLower === validUser.toLowerCase() || cleanUserLower === "fusionsvault@gmail.com") &&
        loginPassword === validPass
      ) {
        setAuthToken("");
        setAdminRole("full");
        setLoggedInUsername(validUser);
        setActiveTab("dashboard");
        setIsAuthenticated(true);
        setLoginError("");
        return;
      }

      // 2. Check SEO Limited Account against Firestore cms/admin_auth PBKDF2 hash
      try {
        const authSnap = await getDoc(doc(db, "cms", "admin_auth"));
        if (authSnap.exists()) {
          const authData = authSnap.data() || {};
          const seoUser = String(authData.seoUsername || "seo").trim();
          const seoHash = String(authData.seoPasswordHash || "");
          if (cleanUserLower === seoUser.toLowerCase() && seoHash) {
            const ok = await verifyPasswordPBKDF2(loginPassword, seoHash);
            if (ok) {
              setAuthToken("");
              setAdminRole("seo");
              setLoggedInUsername(seoUser);
              setActiveTab("seo");
              setIsAuthenticated(true);
              setLoginError("");
              return;
            }
          }
        }
      } catch {}

      setLoginError("Invalid username or password. Please verify your credentials.");
    } catch {
      setLoginError("Unable to verify credentials right now. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleBootstrapSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeoSetupError("");
    const targetUsername = seoSetupUsername.trim() || "seo";
    if (targetUsername.length < 3 || targetUsername.length > 40) {
      setSeoSetupError("SEO username must be between 3 and 40 characters.");
      return;
    }
    if (seoSetupPassword.length < 8) {
      setSeoSetupError("Password must be at least 8 characters long.");
      return;
    }
    if (seoSetupPassword !== seoSetupConfirm) {
      setSeoSetupError("Passwords do not match.");
      return;
    }
    setSeoSetupLoading(true);
    try {
      const res = await fetch("/api/admin/seo-bootstrap", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: targetUsername,
          password: seoSetupPassword,
        }),
      });
      const data = await safeParseJson(res);
      if (data) {
        if (res.ok && data.success && data.token) {
          setSeoConfigured(true);
          setAuthToken(data.token);
          setAdminRole("seo");
          setLoggedInUsername(data.username || targetUsername);
          setActiveTab("seo");
          setIsAuthenticated(true);
          setSeoSetupMode(false);
          setSeoSetupPassword("");
          setSeoSetupConfirm("");
          setSeoSetupLoading(false);
          return;
        }
        setSeoSetupError(data.error || "Could not create SEO access account.");
        setSeoSetupLoading(false);
        return;
      }
    } catch {
      // Fallback to Firestore PBKDF2 setup if /api unavailable
    }

    try {
      const { db } = await import("../lib/firebase");
      const { doc, getDoc, setDoc } = await import("firebase/firestore");
      const authRef = doc(db, "cms", "admin_auth");
      const snap = await getDoc(authRef);
      if (snap.exists() && snap.data()?.seoPasswordHash) {
        setSeoConfigured(true);
        setSeoSetupError("SEO account is already configured. Please ask Full Admin to update it in Security & Tools.");
        return;
      }
      if (
        targetUsername.toLowerCase() === (formData.admin_username || "admin").toLowerCase() ||
        targetUsername.toLowerCase() === "fusionsvault@gmail.com"
      ) {
        setSeoSetupError("SEO username cannot match the Full Admin username.");
        return;
      }
      const seoPasswordHash = await hashPasswordPBKDF2(seoSetupPassword);
      await setDoc(authRef, {
        seoUsername: targetUsername,
        seoPasswordHash,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      setSeoConfigured(true);
      setAuthToken("");
      setAdminRole("seo");
      setLoggedInUsername(targetUsername);
      setActiveTab("seo");
      setIsAuthenticated(true);
      setSeoSetupMode(false);
      setSeoSetupPassword("");
      setSeoSetupConfirm("");
    } catch {
      setSeoSetupError("Unable to save SEO access right now. Please try again.");
    } finally {
      setSeoSetupLoading(false);
    }
  };

  const handleSaveSeoCredentials = async () => {
    setSeoCredStatus("saving");
    setSeoCredMessage("");
    const targetUsername = seoCredUsername.trim();
    if (targetUsername.length < 3 || targetUsername.length > 40) {
      setSeoCredStatus("error");
      setSeoCredMessage("SEO username must be between 3 and 40 characters.");
      return;
    }
    if (seoCredPassword && seoCredPassword.length < 8) {
      setSeoCredStatus("error");
      setSeoCredMessage("SEO password must be at least 8 characters.");
      return;
    }

    try {
      if (authToken) {
        const res = await fetch("/api/admin/seo-credentials", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            username: targetUsername,
            password: seoCredPassword,
          }),
        });
        const data = await safeParseJson(res);
        if (data) {
          if (res.ok && data.success) {
            setSeoConfigured(true);
            setSeoCredPassword("");
            setSeoCredStatus("success");
            setSeoCredMessage(`SEO Limited Access updated for ID "${data.seoUsername}". Chat and Leads are blocked for this account.`);
            setTimeout(() => setSeoCredStatus("idle"), 4500);
            return;
          }
          setSeoCredStatus("error");
          setSeoCredMessage(data.error || "Failed to update SEO credentials.");
          return;
        }
      }
    } catch {}

    // Firestore fallback when Full Admin is in serverless/static mode
    try {
      const { db } = await import("../lib/firebase");
      const { doc, getDoc, setDoc } = await import("firebase/firestore");
      const authRef = doc(db, "cms", "admin_auth");
      const snap = await getDoc(authRef);
      const existingHash = snap.exists() ? String(snap.data()?.seoPasswordHash || "") : "";
      if (!seoCredPassword && !existingHash) {
        setSeoCredStatus("error");
        setSeoCredMessage("Please enter a password (at least 8 characters).");
        return;
      }
      const nextHash = seoCredPassword ? await hashPasswordPBKDF2(seoCredPassword) : existingHash;
      await setDoc(authRef, {
        seoUsername: targetUsername,
        seoPasswordHash: nextHash,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      setSeoConfigured(true);
      setSeoCredPassword("");
      setSeoCredStatus("success");
      setSeoCredMessage(`SEO Limited Access updated for ID "${targetUsername}". Chat and Leads are blocked for this account.`);
      setTimeout(() => setSeoCredStatus("idle"), 4500);
    } catch {
      setSeoCredStatus("error");
      setSeoCredMessage("Could not save SEO credentials. Please try again.");
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem("admin_authenticated");
      localStorage.removeItem("admin_authenticated");
    } catch {}
    setAuthToken("");
    setAdminRole("full");
    setLoggedInUsername("");
    setLeads([]);
    setChatSessions([]);
    setLiveVisitorCount(0);
    setActiveTab("dashboard");
    setIsAuthenticated(false);
  };

  // ================= SAVE DATA HANDLER =================
  const handleSaveAll = async (overrideData?: CMSData) => {
    setSaveStatus("saving");
    const payload = overrideData || formData;
    try {
      const success = await saveData(payload, authToken);
      if (success) {
        isDirtyRef.current = false;
        setSaveStatus("success");
        setSaveMessage("All changes saved successfully! Live website updated.");
        setTimeout(() => setSaveStatus("idle"), 3000);
      } else {
        setSaveStatus("error");
        setSaveMessage("Failed to save changes. Please try again.");
      }
    } catch (err) {
      setSaveStatus("error");
      setSaveMessage("Network error while saving.");
    }
  };

  // Generic Field Updater
  const updateField = (key: keyof CMSData, value: any) => {
    isDirtyRef.current = true;
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // ================= LIVE CHAT ADMIN REPLY =================
  const handleSendAdminReply = async () => {
    const targetSessionId = activeChatSessionId || currentChatSession?.sessionId || "";
    const text = adminReplyText.trim();
    if (!text || !targetSessionId || isSendingReply) return;

    setIsSendingReply(true);
    setAdminReplyText("");

    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const newMsg = {
      id: msgId,
      sessionId: targetSessionId,
      from: "agent",
      text,
      timestamp: now,
    };

    // Optimistic immediate UI append so replying feels instantaneous
    chatMessagesCacheRef.current = [...chatMessagesCacheRef.current, newMsg];
    rebuildChatSessions();

    try {
      const { db } = await import("../lib/firebase");
      const { doc, setDoc } = await import("firebase/firestore");
      await setDoc(doc(db, "chat_messages", msgId), newMsg);
      await setDoc(
        doc(db, "visitor_sessions", targetSessionId),
        {
          sessionId: targetSessionId,
          agentConnected: true,
          lastSeen: now,
          lastMessage: text,
        },
        { merge: true }
      );
    } catch (e) {
      console.warn("Direct Firestore admin reply sync:", e);
    }

    try {
      await fetch("/api/chat/reply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          id: msgId,
          sessionId: targetSessionId,
          text,
          timestamp: now,
        }),
      });
    } catch (err) {
      // API error fallback
    } finally {
      setIsSendingReply(false);
      adminReplyInputRef.current?.focus();
    }
  };

  const handleDeleteChatSession = async (sessionId: string) => {
    if (!sessionId) return;
    chatMessagesCacheRef.current = chatMessagesCacheRef.current.filter((m) => m.sessionId !== sessionId);
    delete visitorSessionsCacheRef.current[sessionId];
    if (activeChatSessionId === sessionId) {
      setActiveChatSessionId("");
    }
    rebuildChatSessions();

    try {
      const { db } = await import("../lib/firebase");
      const { collection, deleteDoc, doc, getDocs, query, where } = await import("firebase/firestore");
      await deleteDoc(doc(db, "visitor_sessions", sessionId));
      const snap = await getDocs(query(collection(db, "chat_messages"), where("sessionId", "==", sessionId)));
      await Promise.allSettled(snap.docs.map((d) => deleteDoc(doc(db, "chat_messages", d.id))));
    } catch {}

    try {
      await fetch(`/api/chat/sessions/${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
      });
    } catch {}
  };

  const handleConvertChatToLead = async (session: ChatSessionItem) => {
    const leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const transcriptSummary = (session.messages || [])
      .slice(-4)
      .map((m: any) => `${m.from === "agent" ? "Agent" : "Visitor"}: ${m.text}`)
      .join(" | ");
    const newLead: LeadItem = {
      id: leadId,
      name: session.visitorName || `Chat Visitor #${session.sessionId.slice(-4)}`,
      email: session.email || `chat_${session.sessionId.slice(-4)}@visitor.com`,
      phone: session.phone || "",
      message: `Inquiry via Live Chat messenger. Country: ${session.country} (${session.city || ""}), IP: ${session.ip}. ${transcriptSummary || session.lastMessage || ""}`,
      source: "live_chat",
      timestamp: now,
    };

    try {
      const { db } = await import("../lib/firebase");
      const { doc, setDoc } = await import("firebase/firestore");
      await setDoc(doc(db, "leads", leadId), newLead);
    } catch (e) {}

    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead),
      });
    } catch (e) {}

    setLeadConvertedNotice(true);
    setTimeout(() => setLeadConvertedNotice(false), 2500);
    fetchLeads();
  };

  const handleSaveAgentProfile = async (profileData: any) => {
    const updated: CMSData = {
      ...formData,
      agent_profile: {
        ...(formData.agent_profile || {
          name: "Sarah Jenkins",
          role: "Senior Publishing Consultant",
          avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150&h=150",
          welcomeMessage: "Hello! Welcome to Beyond Book Publishing. I'm your dedicated publishing consultant. Tell me about your book idea or manuscript!",
          statusText: "Online & replying instantly",
        }),
        ...profileData,
      },
    };
    setFormData(updated);
    await handleSaveAll(updated);
    setAgentProfileSavedNotice(true);
    setTimeout(() => setAgentProfileSavedNotice(false), 2500);
  };



  const updatePageExtraSection = (pageKey: string, html: string) => {
    isDirtyRef.current = true;
    setFormData((prev) => ({
      ...prev,
      page_extra_sections: {
        ...(prev.page_extra_sections || {}),
        [pageKey]: html,
      },
    }));
  };

  // ================= CUSTOM PAGES MANAGEMENT =================
  const handleOpenNewCustomPage = () => {
    const newPage: CustomPageItem = {
      id: `page_${Date.now()}`,
      title: "",
      slug: "",
      status: "published",
      heroHeadline: "",
      heroSubheadline: "",
      content: "<h2>Program Overview</h2><p>Welcome to this page. Use the WordPress Visual Editor to format headings, add callout boxes, lists, buttons, or images.</p><ul><li>Full copyright and 100% author royalty ownership</li><li>Dedicated publishing consultants &amp; master editors</li><li>Global distribution across Amazon, IngramSpark &amp; Barnes &amp; Noble</li></ul>",
      excerpt: "Official page by Beyond Book Publishing.",
      metaTitle: "",
      metaDesc: "",
      focusKeywords: "",
      schemaMarkup: "",
      showInHeaderNav: false,
      showInFooter: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingCustomPage(newPage);
    setIsCreatingCustomPage(true);
    setPreviewCustomPageMode(false);
    setPagesSubTab("custom");
    setActiveTab("pages");
  };

  const handleSaveCustomPage = async () => {
    if (!editingCustomPage) return;
    if (!editingCustomPage.title.trim()) {
      alert("Page Title is required.");
      return;
    }
    const cleanSlug = editingCustomPage.slug.trim()
      ? editingCustomPage.slug.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "")
      : slugifyHeading(editingCustomPage.title);

    const finalPage: CustomPageItem = {
      ...editingCustomPage,
      slug: cleanSlug,
      updatedAt: new Date().toISOString(),
    };

    const currentPages = [...(formData.custom_pages || [])];
    let updatedPages: CustomPageItem[];

    if (isCreatingCustomPage) {
      const existing = currentPages.find((p) => p.slug === cleanSlug);
      if (existing) {
        finalPage.slug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
      }
      updatedPages = [finalPage, ...currentPages];
    } else {
      updatedPages = currentPages.map((p) =>
        p.id === finalPage.id || p.slug === finalPage.slug ? finalPage : p
      );
    }

    // Remove any conflicting redirect on this slug if page is published
    let updatedRedirects = [...(formData.redirects || [])];
    if (finalPage.status === "published") {
      updatedRedirects = updatedRedirects.filter(
        (r) => String(r.from || "").toLowerCase() !== `/${finalPage.slug}`.toLowerCase()
      );
    }

    // Optionally update Header Nav Menu if checkbox was toggled
    let updatedNavLinks = [...(formData.nav_links || [])];
    if (finalPage.showInHeaderNav) {
      const existsInNav = updatedNavLinks.some((l) => l.href === `/${finalPage.slug}` || l.href === `/page/${finalPage.slug}`);
      if (!existsInNav) {
        updatedNavLinks.push({ label: finalPage.title, href: `/${finalPage.slug}` });
      }
    }

    const updatedFormData: CMSData = {
      ...formData,
      custom_pages: updatedPages,
      nav_links: updatedNavLinks,
      redirects: updatedRedirects,
    };

    setFormData(updatedFormData);
    await handleSaveAll(updatedFormData);
    setEditingCustomPage(null);
    setIsCreatingCustomPage(false);
    setPreviewCustomPageMode(false);
  };

  const handleDeleteCustomPage = async (pageId: string) => {
    if (!window.confirm("Are you sure you want to delete this custom page? A 301 redirect to Home will be added automatically so visitors don't see a 404 error.")) {
      return;
    }
    const currentPages = [...(formData.custom_pages || [])];
    const pageToDelete = currentPages.find((p) => p.id === pageId);
    const updatedPages = currentPages.filter((p) => p.id !== pageId);

    // Also remove from header nav if it was there
    let updatedNavLinks = [...(formData.nav_links || [])];
    let updatedRedirects = [...(formData.redirects || [])];
    if (pageToDelete) {
      updatedNavLinks = updatedNavLinks.filter((l) => l.href !== `/${pageToDelete.slug}` && l.href !== `/page/${pageToDelete.slug}`);
      const deletedPath = `/${pageToDelete.slug}`.toLowerCase();
      if (!updatedRedirects.some((r) => String(r.from || "").toLowerCase() === deletedPath)) {
        updatedRedirects = [
          {
            id: `redir-${Date.now()}`,
            from: deletedPath,
            to: "/",
            type: 301,
            enabled: true,
            note: `Deleted custom page "${pageToDelete.title}" -> Home`,
            createdAt: new Date().toISOString().split("T")[0],
          },
          ...updatedRedirects,
        ];
      }
    }

    const updatedFormData: CMSData = {
      ...formData,
      custom_pages: updatedPages,
      nav_links: updatedNavLinks,
      redirects: updatedRedirects,
    };

    setFormData(updatedFormData);
    await handleSaveAll(updatedFormData);
    if (editingCustomPage?.id === pageId) {
      setEditingCustomPage(null);
      setIsCreatingCustomPage(false);
      setPreviewCustomPageMode(false);
    }
  };

  const handleDuplicateCustomPage = async (page: CustomPageItem) => {
    const copy: CustomPageItem = {
      ...page,
      id: `page_${Date.now()}`,
      title: `${page.title} (Copy)`,
      slug: `${page.slug}-copy-${Date.now().toString().slice(-3)}`,
      status: "draft",
      updatedAt: new Date().toISOString(),
    };
    const currentPages = [...(formData.custom_pages || [])];
    const updatedPages = [copy, ...currentPages];
    const updatedFormData: CMSData = {
      ...formData,
      custom_pages: updatedPages,
    };
    setFormData(updatedFormData);
    await handleSaveAll(updatedFormData);
  };

  // ================= BLOG POSTS MANAGEMENT =================
  const handleOpenNewPost = () => {
    const newPost: BlogPostItem = {
      id: `blog-${Date.now()}`,
      slug: `new-publishing-guide-${Math.floor(Math.random() * 1000)}`,
      title: "New Publishing Guide Title",
      category: "Self-Publishing",
      excerpt: "A concise, engaging summary of this publishing guide for search engines and readers.",
      content: `<h2>Introduction to the Topic</h2><p>Write your opening paragraph here using the WordPress Visual Editor. Share actionable insights and industry best practices for authors.</p><h3>Key Strategies for Authors</h3><ul><li>First essential publishing recommendation</li><li>Second actionable author takeaway</li><li>Third industry distribution best practice</li></ul><blockquote><strong>Pro Author Tip:</strong> Keep 100% of your royalties and copyright when publishing with <a href="/about">Beyond Book Publishing</a>.</blockquote><h2>Conclusion &amp; Next Steps</h2><p>Explore our <a href="/pricing">Publishing Packages</a> or <a href="/contact">Schedule a Free Consultation</a>.</p>`,
      author: "Beyond Book Editorial Team",
      authorRole: "Senior Publishing Strategist",
      date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      readTime: "6 min read",
      img: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800&h=500",
      tags: ["Publishing", "Writing", "Royalties"],
    };
    setEditingPost(newPost);
    setOriginalEditingPostSlug("");
    setIsCreatingPost(true);
    setPreviewPostMode(false);
    setActiveTab("posts");
  };

  const handleEditPost = (post: BlogPostItem) => {
    setEditingPost({ ...post });
    setOriginalEditingPostSlug(post.slug);
    setIsCreatingPost(false);
    setPreviewPostMode(false);
  };

  const handleSavePost = async () => {
    if (!editingPost) return;
    if (!editingPost.title.trim()) {
      alert("Post title is required.");
      return;
    }
    const cleanSlug = (editingPost.slug.trim() || slugifyHeading(editingPost.title))
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

    const baseBlogs = Array.isArray(formData.blogs) ? formData.blogs : [];
    const postToSave: BlogPostItem = { ...editingPost, slug: cleanSlug };
    let updatedBlogs = [...baseBlogs];

    if (isCreatingPost) {
      const existing = updatedBlogs.find((b) => b.slug === cleanSlug);
      if (existing) {
        postToSave.slug = `${cleanSlug}-${Date.now().toString().slice(-4)}`;
      }
      updatedBlogs = [postToSave, ...updatedBlogs];
    } else {
      updatedBlogs = updatedBlogs.map((b) =>
        b.slug === originalEditingPostSlug || b.slug === postToSave.slug || (postToSave.id && b.id === postToSave.id)
          ? postToSave
          : b
      );
    }

    // Ensure /blog index and the saved /blog/slug are accessible (disable conflicting redirects)
    let updatedRedirects = (formData.redirects || []).map((r) => {
      const normFrom = String(r.from || "").trim().toLowerCase().replace(/\/+$/, "") || "/";
      if (normFrom === "/blog" || normFrom === `/blog/${postToSave.slug}`) {
        return { ...r, enabled: false };
      }
      return r;
    });

    // If slug changed during edit, add 301 redirect from old slug -> new slug
    if (!isCreatingPost && originalEditingPostSlug && originalEditingPostSlug !== postToSave.slug) {
      const oldPath = `/blog/${originalEditingPostSlug}`;
      updatedRedirects = [
        {
          id: `redir-${Date.now()}`,
          from: oldPath,
          to: `/blog/${postToSave.slug}`,
          type: 301,
          enabled: true,
          note: `Blog slug updated: ${originalEditingPostSlug} -> ${postToSave.slug}`,
          createdAt: new Date().toISOString().split("T")[0],
        },
        ...updatedRedirects.filter((r) => String(r.from || "").toLowerCase() !== oldPath),
      ];
    }

    const updatedFormData: CMSData = {
      ...formData,
      blogs: updatedBlogs,
      redirects: updatedRedirects,
    };

    setFormData(updatedFormData);
    await handleSaveAll(updatedFormData);
    setEditingPost(null);
    setOriginalEditingPostSlug("");
    setIsCreatingPost(false);
    setPreviewPostMode(false);
  };

  const handleDeletePost = async (slugToDelete: string) => {
    if (!window.confirm("Delete this blog post permanently? A 301 redirect to Home will be added automatically for clean SEO.")) {
      return;
    }
    const baseBlogs = Array.isArray(formData.blogs) ? formData.blogs : [];
    const updatedBlogs = baseBlogs.filter((b) => b.slug !== slugToDelete);
    const deletedPath = `/blog/${slugToDelete}`.toLowerCase();

    let updatedRedirects = [...(formData.redirects || [])];
    if (!updatedRedirects.some((r) => String(r.from || "").toLowerCase() === deletedPath)) {
      updatedRedirects = [
        {
          id: `redir-del-${Date.now()}`,
          from: deletedPath,
          to: "/",
          type: 301,
          enabled: true,
          note: `Deleted blog post (${slugToDelete}) -> Home`,
          createdAt: new Date().toISOString().split("T")[0],
        },
        ...updatedRedirects,
      ];
    } else {
      updatedRedirects = updatedRedirects.map((r) =>
        String(r.from || "").toLowerCase() === deletedPath ? { ...r, enabled: true, to: r.to || "/" } : r
      );
    }

    // If 0 blog posts remain, enable /blog -> / redirect so crawlers don't index empty blog hub
    if (updatedBlogs.length === 0) {
      const hasBlogHubRedir = updatedRedirects.some((r) => String(r.from || "").toLowerCase() === "/blog");
      if (hasBlogHubRedir) {
        updatedRedirects = updatedRedirects.map((r) =>
          String(r.from || "").toLowerCase() === "/blog" ? { ...r, enabled: true } : r
        );
      } else {
        updatedRedirects.unshift({
          id: `redir-blog-hub-${Date.now()}`,
          from: "/blog",
          to: "/",
          type: 301,
          enabled: true,
          note: "Blog hub -> Home (no active posts)",
          createdAt: new Date().toISOString().split("T")[0],
        });
      }
    }

    const updatedFormData: CMSData = {
      ...formData,
      blogs: updatedBlogs,
      redirects: updatedRedirects,
      custom_sitemap_xml:
        formData.custom_sitemap_xml && formData.custom_sitemap_xml.includes(slugToDelete)
          ? ""
          : formData.custom_sitemap_xml,
    };
    setFormData(updatedFormData);
    await handleSaveAll(updatedFormData);
    if (editingPost?.slug === slugToDelete) {
      setEditingPost(null);
      setOriginalEditingPostSlug("");
    }
  };

  // ================= REDIRECTIONS (301 / 302) HANDLERS =================
  const normalizeAdminPath = (raw: string, allowExternal = false): string => {
    const trimmed = raw.trim();
    if (!trimmed) return "/";
    if (allowExternal && /^https?:\/\//i.test(trimmed)) return trimmed;
    const noDomain = trimmed.replace(/^https?:\/\/[^/]+/i, "");
    const clean = noDomain.split("?")[0].split("#")[0].trim();
    if (!clean || clean === "/") return "/";
    const withSlash = clean.startsWith("/") ? clean : `/${clean}`;
    return withSlash.replace(/\/+$/, "") || "/";
  };

  const handleAddRedirect = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanFrom = normalizeAdminPath(redirectFrom, false);
    const cleanTo = normalizeAdminPath(redirectTo, true);

    if (!redirectFrom.trim() || cleanFrom === "/") {
      setRedirectFeedback("Please enter a valid source path (e.g. /old-page). Cannot redirect homepage /.");
      return;
    }
    if (cleanFrom.toLowerCase() === cleanTo.toLowerCase()) {
      setRedirectFeedback("Source path and Target URL cannot be the same.");
      return;
    }

    const existing = [...(formData.redirects || [])];
    const newRule: RedirectRule = {
      id: editingRedirectId || `redir_${Date.now()}`,
      from: cleanFrom,
      to: cleanTo,
      type: redirectType,
      enabled: true,
      note: redirectNote.trim() || undefined,
      createdAt: new Date().toISOString().split("T")[0],
    };

    const nextList = editingRedirectId
      ? existing.map((r) => (r.id === editingRedirectId ? newRule : r))
      : [newRule, ...existing.filter((r) => String(r.from || "").toLowerCase() !== cleanFrom.toLowerCase())];

    const updatedData: CMSData = { ...formData, redirects: nextList };
    setFormData(updatedData);
    await handleSaveAll(updatedData);
    setRedirectFrom("");
    setRedirectTo("/");
    setRedirectType(301);
    setRedirectNote("");
    setEditingRedirectId(null);
    setRedirectFeedback(`Saved ${newRule.type} redirect: ${newRule.from} → ${newRule.to}`);
    setTimeout(() => setRedirectFeedback(""), 4000);
  };

  const handleToggleRedirect = async (ruleId: string) => {
    const nextList = (formData.redirects || []).map((r) =>
      r.id === ruleId ? { ...r, enabled: r.enabled === false } : r
    );
    const updatedData: CMSData = { ...formData, redirects: nextList };
    setFormData(updatedData);
    await handleSaveAll(updatedData);
  };

  const handleDeleteRedirect = async (ruleId: string) => {
    if (!window.confirm("Delete this redirect rule?")) return;
    const nextList = (formData.redirects || []).filter((r) => r.id !== ruleId);
    const updatedData: CMSData = { ...formData, redirects: nextList };
    setFormData(updatedData);
    await handleSaveAll(updatedData);
  };

  const handleSyncLegacyRedirects = async () => {
    const current = [...(formData.redirects || [])];
    const existingFroms = new Set(current.map((r) => String(r.from || "").toLowerCase()));
    let added = 0;
    for (const def of LEGACY_BLOG_REDIRECTS) {
      if (!existingFroms.has(def.from.toLowerCase())) {
        current.push(def);
        added++;
      }
    }
    const updatedData: CMSData = { ...formData, redirects: current };
    setFormData(updatedData);
    await handleSaveAll(updatedData);
    setRedirectFeedback(
      added > 0
        ? `Added ${added} missing legacy blog/URL 301 redirects!`
        : "All legacy blog & /testimonials 301 redirects are already synced."
    );
    setTimeout(() => setRedirectFeedback(""), 4000);
  };

  const filteredBlogs = useMemo(() => {
    const base = Array.isArray(formData.blogs) ? formData.blogs : [];
    return base.filter((b) => {
      const matchCat = postCategoryFilter === "All" || b.category === postCategoryFilter;
      const query = postSearch.toLowerCase().trim();
      const matchQuery =
        !query ||
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.slug.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });
  }, [formData.blogs, postCategoryFilter, postSearch]);

  const allCategories = useMemo(() => {
    const base = Array.isArray(formData.blogs) ? formData.blogs : [];
    const set = new Set<string>();
    base.forEach((b) => set.add(b.category));
    return ["All", ...Array.from(set)];
  }, [formData.blogs]);

  // ================= DETAILED SERVICE EDITOR =================
  const handleSaveServiceDetails = async () => {
    if (!editingService) return;
    const syncedService: ServiceItem = editingService.editorialContent
      ? {
          ...editingService,
          tagline: editingService.editorialContent.h1 || editingService.tagline,
          description:
            editingService.editorialContent.leadParagraphs?.[0] || editingService.description,
        }
      : editingService;

    const base = (formData.services && formData.services.length > 0) ? formData.services : SERVICES;
    const exists = base.some((s) => s.slug === syncedService.slug);
    const updatedServices = exists
      ? base.map((s) => (s.slug === syncedService.slug ? syncedService : s))
      : [syncedService, ...base];

    const updatedData = { ...formData, services: updatedServices };
    setFormData(updatedData);
    await handleSaveAll(updatedData);
    setEditingService(null);
  };

  // ================= TESTIMONIALS MANAGEMENT =================
  const handleOpenNewTestimonial = () => {
    setEditingTestimonial({
      name: "Author Name",
      title: "Genre Author",
      quote: "Beyond Book Publishing transformed my rough manuscript into a bestselling masterpiece. I kept 100% of my royalties and loved the transparent process.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200&h=200",
    });
    setIsCreatingTestimonial(true);
  };

  const handleSaveTestimonial = async () => {
    if (!editingTestimonial) return;
    let list = [...(formData.testimonials || [])];
    if (isCreatingTestimonial) {
      list = [editingTestimonial, ...list];
    } else {
      list = list.map((t) => (t.name === editingTestimonial.name ? editingTestimonial : t));
    }
    const updated = { ...formData, testimonials: list };
    setFormData(updated);
    await handleSaveAll(updated);
    setEditingTestimonial(null);
    setIsCreatingTestimonial(false);
  };

  const handleDeleteTestimonial = async (idxToDelete: number) => {
    if (!window.confirm("Delete this author testimonial?")) return;
    const list = (formData.testimonials || []).filter((_, i) => i !== idxToDelete);
    const updated = { ...formData, testimonials: list };
    setFormData(updated);
    await handleSaveAll(updated);
  };

  // ================= PORTFOLIO MANAGEMENT =================
  const handleOpenNewBook = () => {
    setEditingBook({
      title: "New Bestselling Title",
      author: "Published Author",
      genre: "Non-Fiction",
      img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600&h=850",
      rating: "5.0",
      year: "2026",
    });
    setIsCreatingBook(true);
  };

  const handleSaveBook = async () => {
    if (!editingBook) return;
    let list = [...(formData.portfolioBooks || [])];
    if (isCreatingBook) {
      list = [editingBook, ...list];
    } else {
      list = list.map((b) => (b.title === editingBook.title ? editingBook : b));
    }
    const updated = { ...formData, portfolioBooks: list };
    setFormData(updated);
    await handleSaveAll(updated);
    setEditingBook(null);
    setIsCreatingBook(false);
  };

  const handleDeleteBook = async (idxToDelete: number) => {
    if (!window.confirm("Delete this portfolio book?")) return;
    const list = (formData.portfolioBooks || []).filter((_, i) => i !== idxToDelete);
    const updated = { ...formData, portfolioBooks: list };
    setFormData(updated);
    await handleSaveAll(updated);
  };

  // ================= EXPORT & IMPORT =================
  const handleExportData = () => {
    const jsonStr = JSON.stringify(formData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `beyond-book-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const parsed = JSON.parse(evt.target?.result as string);
        if (parsed && typeof parsed === "object") {
          setFormData(parsed);
          await handleSaveAll(parsed);
          alert("CMS Data successfully imported and updated!");
        }
      } catch (err) {
        alert("Invalid JSON file provided.");
      }
    };
    reader.readAsText(file);
  };

  // Effective services and blogs with reliable fallbacks
  const allServicesList = useMemo(() => {
    return (formData.services && formData.services.length > 0) ? formData.services : SERVICES;
  }, [formData.services]);

  const allBlogsList = useMemo(() => {
    return Array.isArray(formData.blogs) ? formData.blogs : [];
  }, [formData.blogs]);

  // Helper to update specific service field
  const updateServiceField = (serviceSlug: string, field: keyof ServiceItem, value: any) => {
    const list = allServicesList.map((s) =>
      s.slug === serviceSlug ? { ...s, [field]: value } : s
    );
    setFormData((prev) => ({ ...prev, services: list }));
  };

  // Helper to update specific blog field
  const updateBlogField = (blogSlug: string, field: keyof BlogPostItem, value: any) => {
    const list = allBlogsList.map((b) =>
      b.slug === blogSlug ? { ...b, [field]: value } : b
    );
    setFormData((prev) => ({ ...prev, blogs: list }));
  };

  // Helper to update specific custom page SEO fields
  const updateCustomPageField = (pageSlug: string, field: keyof CustomPageItem, value: any) => {
    const list = (formData.custom_pages || []).map((p) =>
      p.slug === pageSlug ? { ...p, [field]: value, updatedAt: new Date().toISOString() } : p
    );
    setFormData((prev) => ({ ...prev, custom_pages: list }));
  };

  // Helper for SEO page fields (supports core pages, all 15 services, all blog posts, and custom pages)
  const currentSeoPageData = useMemo(() => {
    if (seoActivePage.startsWith("service:")) {
      const sSlug = seoActivePage.replace("service:", "");
      const svc = allServicesList.find((s) => s.slug === sSlug);
      if (svc) {
        return {
          title: svc.metaTitle || `${svc.title} | Beyond Book Publishing`,
          desc: svc.metaDesc || `${svc.title} - ${svc.tagline} Professional ${svc.category.toLowerCase()} services at Beyond Book Publishing.`,
          h1: svc.title,
          slug: `/services/${svc.slug}`,
          pageLabel: `Service: ${svc.title}`,
          isService: true,
          isBlog: false,
          isCustomPage: false,
          serviceSlug: svc.slug,
          service: svc,
          schema: svc.schemaMarkup || "",
          keywords: svc.focusKeywords || "",
          imgAlt: svc.imgAlt || `${svc.title} - Beyond Book Publishing`,
          titleKey: "seo_services_title" as keyof CMSData,
          descKey: "seo_services_desc" as keyof CMSData,
          h1Key: "seo_services_h1" as keyof CMSData,
        };
      }
    }

    if (seoActivePage.startsWith("blog:")) {
      const bSlug = seoActivePage.replace("blog:", "");
      const blog = allBlogsList.find((b) => b.slug === bSlug);
      if (blog) {
        return {
          title: blog.metaTitle || `${blog.title} | Beyond Book Publishing`,
          desc: blog.metaDesc || blog.excerpt,
          h1: blog.title,
          slug: `/blog/${blog.slug}`,
          pageLabel: `Blog: ${blog.title}`,
          isService: false,
          isBlog: true,
          isCustomPage: false,
          blogSlug: blog.slug,
          blog: blog,
          schema: blog.schemaMarkup || "",
          keywords: blog.focusKeywords || "",
          imgAlt: blog.imgAlt || `${blog.title} - Beyond Book Publishing`,
          titleKey: "seo_blog_title" as keyof CMSData,
          descKey: "seo_blog_desc" as keyof CMSData,
          h1Key: "seo_blog_h1" as keyof CMSData,
        };
      }
    }

    if (seoActivePage.startsWith("custom:")) {
      const pSlug = seoActivePage.replace("custom:", "");
      const customP = (formData.custom_pages || []).find((p) => p.slug === pSlug);
      if (customP) {
        return {
          title: customP.metaTitle || `${customP.title} | Beyond Book Publishing`,
          desc: customP.metaDesc || customP.excerpt || `${customP.title} official page.`,
          h1: customP.heroHeadline || customP.title,
          slug: `/${customP.slug}`,
          pageLabel: `Custom Page: ${customP.title}`,
          isService: false,
          isBlog: false,
          isCustomPage: true,
          customPageSlug: customP.slug,
          customPage: customP,
          schema: customP.schemaMarkup || "",
          keywords: customP.focusKeywords || "",
          imgAlt: `${customP.title} - Beyond Book Publishing`,
          titleKey: "seo_home_title" as keyof CMSData,
          descKey: "seo_home_desc" as keyof CMSData,
          h1Key: "seo_home_h1" as keyof CMSData,
        };
      }
    }

    switch (seoActivePage) {
      case "home":
        return {
          title: formData.seo_home_title,
          desc: formData.seo_home_desc,
          h1: formData.seo_home_h1,
          slug: "/",
          pageLabel: "Homepage",
          isService: false,
          titleKey: "seo_home_title" as keyof CMSData,
          descKey: "seo_home_desc" as keyof CMSData,
          h1Key: "seo_home_h1" as keyof CMSData,
        };
      case "about":
        return {
          title: formData.seo_about_title,
          desc: formData.seo_about_desc,
          h1: formData.seo_about_h1,
          slug: "/about",
          pageLabel: "About Us Page",
          isService: false,
          titleKey: "seo_about_title" as keyof CMSData,
          descKey: "seo_about_desc" as keyof CMSData,
          h1Key: "seo_about_h1" as keyof CMSData,
        };
      case "services":
        return {
          title: formData.seo_services_title,
          desc: formData.seo_services_desc,
          h1: formData.seo_services_h1,
          slug: "/services",
          pageLabel: "Publishing Services Catalog (Hub)",
          isService: false,
          titleKey: "seo_services_title" as keyof CMSData,
          descKey: "seo_services_desc" as keyof CMSData,
          h1Key: "seo_services_h1" as keyof CMSData,
        };
      case "portfolio":
        return {
          title: formData.seo_portfolio_title,
          desc: formData.seo_portfolio_desc,
          h1: formData.seo_portfolio_h1,
          slug: "/portfolio",
          pageLabel: "Portfolio Gallery",
          isService: false,
          titleKey: "seo_portfolio_title" as keyof CMSData,
          descKey: "seo_portfolio_desc" as keyof CMSData,
          h1Key: "seo_portfolio_h1" as keyof CMSData,
        };
      case "pricing":
        return {
          title: formData.seo_pricing_title,
          desc: formData.seo_pricing_desc,
          h1: formData.seo_pricing_h1,
          slug: "/pricing",
          pageLabel: "Pricing Packages",
          isService: false,
          titleKey: "seo_pricing_title" as keyof CMSData,
          descKey: "seo_pricing_desc" as keyof CMSData,
          h1Key: "seo_pricing_h1" as keyof CMSData,
        };
      case "blog":
        return {
          title: formData.seo_blog_title,
          desc: formData.seo_blog_desc,
          h1: formData.seo_blog_h1,
          slug: "/blog",
          pageLabel: "Blog & Guides Catalog",
          isService: false,
          titleKey: "seo_blog_title" as keyof CMSData,
          descKey: "seo_blog_desc" as keyof CMSData,
          h1Key: "seo_blog_h1" as keyof CMSData,
        };
      case "faq":
      case "testimonials":
        return {
          title: formData.seo_testimonials_title,
          desc: formData.seo_testimonials_desc,
          h1: formData.seo_testimonials_h1,
          slug: "/faq",
          pageLabel: "FAQ & Portfolio Page",
          isService: false,
          titleKey: "seo_testimonials_title" as keyof CMSData,
          descKey: "seo_testimonials_desc" as keyof CMSData,
          h1Key: "seo_testimonials_h1" as keyof CMSData,
        };
      case "contact":
      default:
        return {
          title: formData.seo_contact_title,
          desc: formData.seo_contact_desc,
          h1: formData.seo_contact_h1,
          slug: "/contact",
          pageLabel: "Contact Us & Consultation",
          isService: false,
          titleKey: "seo_contact_title" as keyof CMSData,
          descKey: "seo_contact_desc" as keyof CMSData,
          h1Key: "seo_contact_h1" as keyof CMSData,
        };
    }
  }, [formData, seoActivePage, allServicesList, allBlogsList]);

  // Character counter helper
  const getLengthBadge = (current: number, min: number, max: number) => {
    if (current === 0) return { text: "Empty", color: "bg-red-100 text-red-700" };
    if (current < min) return { text: `${current} chars (Too Short)`, color: "bg-yellow-100 text-yellow-800" };
    if (current > max) return { text: `${current} chars (Too Long)`, color: "bg-red-100 text-red-700" };
    return { text: `${current} chars (Optimal)`, color: "bg-green-100 text-green-700 font-bold" };
  };

  // Selected chat session for live messenger
  const currentChatSession = useMemo(() => {
    return chatSessions.find((s) => s.sessionId === activeChatSessionId) || chatSessions[0] || null;
  }, [chatSessions, activeChatSessionId]);

  // Keep ONLY the admin messages container scrolled to bottom (never jump the page!)
  useEffect(() => {
    if (activeTab === "live_chat" && adminMessagesBoxRef.current) {
      adminMessagesBoxRef.current.scrollTop = adminMessagesBoxRef.current.scrollHeight;
    }
  }, [activeTab, currentChatSession?.sessionId, currentChatSession?.messages?.length]);

  // ================= CENTRALIZED SEO & NO-INDEX STATE & HELPERS =================
  const [propagationFeedback, setPropagationFeedback] = useState<string | null>(null);
  const [indexationDirectoryFilter, setIndexationDirectoryFilter] = useState<string>("");
  const [indexationTypeFilter, setIndexationTypeFilter] = useState<"all" | "core" | "service" | "blog" | "custom">("all");

  const handleToggleGlobalNoIndex = (enabled: boolean) => {
    const updatedRobots = enabled
      ? "User-agent: *\nDisallow: /\nSitemap: https://beyondbookpublishing.com/sitemap.xml"
      : "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://beyondbookpublishing.com/sitemap.xml";
    setFormData((prev) => ({
      ...prev,
      global_noindex: enabled,
      global_nofollow: enabled,
      custom_robots_txt: updatedRobots,
    }));
  };

  const handleTogglePageNoIndex = (type: "core" | "service" | "blog" | "custom", slugOrKey: string, value: boolean) => {
    if (type === "service") {
      updateServiceField(slugOrKey, "noindex", value);
    } else if (type === "blog") {
      updateBlogField(slugOrKey, "noindex", value);
    } else if (type === "custom") {
      updateCustomPageField(slugOrKey, "noindex", value);
    } else {
      setFormData((prev) => ({
        ...prev,
        page_noindex: {
          ...(prev.page_noindex || {}),
          [slugOrKey]: value,
        },
      }));
    }
  };

  const isPageDirectlyNoIndexed = (type: "core" | "service" | "blog" | "custom", slug: string, item?: any): boolean => {
    if (type === "service") return Boolean(item?.noindex);
    if (type === "blog") return Boolean(item?.noindex);
    if (type === "custom") return Boolean(item?.noindex);
    return Boolean(
      formData.page_noindex && (formData.page_noindex[slug] || (slug === "/" && formData.page_noindex["/"]))
    );
  };

  const allWebsitePagesList = useMemo(() => {
    const corePages = [
      { id: "home", label: "Homepage", slug: "/", type: "core" as const, rawSlug: "/" },
      { id: "about", label: "About Us", slug: "/about", type: "core" as const, rawSlug: "/about" },
      { id: "services", label: "Services Hub", slug: "/services", type: "core" as const, rawSlug: "/services" },
      { id: "portfolio", label: "Portfolio Gallery", slug: "/portfolio", type: "core" as const, rawSlug: "/portfolio" },
      { id: "pricing", label: "Pricing Packages", slug: "/pricing", type: "core" as const, rawSlug: "/pricing" },
      ...(allBlogsList.length > 0 ? [{ id: "blog", label: "Blog & Guides Hub", slug: "/blog", type: "core" as const, rawSlug: "/blog" }] : []),
      { id: "faq", label: "FAQ & Portfolio", slug: "/faq", type: "core" as const, rawSlug: "/faq" },
      { id: "contact", label: "Contact Us & Consultation", slug: "/contact", type: "core" as const, rawSlug: "/contact" },
    ];
    const services = allServicesList.map((s) => ({
      id: `service:${s.slug}`,
      label: s.title,
      slug: `/services/${s.slug}`,
      rawSlug: s.slug,
      type: "service" as const,
      item: s,
    }));
    const blogs = allBlogsList.map((b) => ({
      id: `blog:${b.slug}`,
      label: b.title,
      slug: `/blog/${b.slug}`,
      rawSlug: b.slug,
      type: "blog" as const,
      item: b,
    }));
    const custom = (formData.custom_pages || []).map((cp) => ({
      id: `custom:${cp.slug}`,
      label: cp.title,
      slug: `/${cp.slug}`,
      rawSlug: cp.slug,
      type: "custom" as const,
      item: cp,
    }));
    return [...corePages, ...services, ...blogs, ...custom];
  }, [allServicesList, allBlogsList, formData.custom_pages]);

  const handlePropagateMetaDefaults = () => {
    const defaults = formData.global_meta_defaults || {
      title_suffix: " | Beyond Book Publishing",
      default_meta_desc:
        "Beyond Book Publishing (BeyondBookpublishing.com) provides premier book publishing, ghostwriting, editorial, design, and marketing services. Retain 100% royalties.",
      default_og_image:
        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=1200&h=630",
    };
    const suffix = defaults.title_suffix || " | Beyond Book Publishing";
    let updatedCount = 0;

    const newForm = { ...formData };
    const coreKeys: Array<{ titleKey: keyof CMSData; descKey: keyof CMSData; fallbackTitle: string }> = [
      {
        titleKey: "seo_home_title",
        descKey: "seo_home_desc",
        fallbackTitle: "Beyond Book Publishing | Professional Ghostwriting, Editing & Book Publishing",
      },
      { titleKey: "seo_about_title", descKey: "seo_about_desc", fallbackTitle: "About Us" },
      { titleKey: "seo_services_title", descKey: "seo_services_desc", fallbackTitle: "Publishing Services & Packages" },
      { titleKey: "seo_portfolio_title", descKey: "seo_portfolio_desc", fallbackTitle: "Author Portfolio Gallery" },
      { titleKey: "seo_pricing_title", descKey: "seo_pricing_desc", fallbackTitle: "Transparent Publishing Investment" },
      { titleKey: "seo_blog_title", descKey: "seo_blog_desc", fallbackTitle: "Author Resource Center & Guides" },
      { titleKey: "seo_testimonials_title", descKey: "seo_testimonials_desc", fallbackTitle: "Publishing FAQ & Book Portfolio" },
      { titleKey: "seo_contact_title", descKey: "seo_contact_desc", fallbackTitle: "Request Free Publishing Consultation" },
    ];

    coreKeys.forEach(({ titleKey, descKey, fallbackTitle }) => {
      const currentTitle = (newForm[titleKey] as string) || "";
      if (!currentTitle.trim()) {
        (newForm[titleKey] as string) = fallbackTitle.includes("Beyond Book")
          ? fallbackTitle
          : `${fallbackTitle}${suffix}`;
        updatedCount++;
      } else if (!currentTitle.includes("Beyond Book") && !currentTitle.endsWith(suffix)) {
        (newForm[titleKey] as string) = `${currentTitle}${suffix}`;
        updatedCount++;
      }
      const currentDesc = (newForm[descKey] as string) || "";
      if (!currentDesc.trim()) {
        (newForm[descKey] as string) = defaults.default_meta_desc || "";
        updatedCount++;
      }
    });

    const updatedServices = (newForm.services || []).map((s) => {
      let changed = false;
      let metaTitle = s.metaTitle || "";
      let metaDesc = s.metaDesc || "";
      if (!metaTitle.trim()) {
        metaTitle = `${s.title}${suffix}`;
        changed = true;
      }
      if (!metaDesc.trim()) {
        metaDesc = `${s.title} - ${s.tagline}. Professional ${s.category.toLowerCase()} services at Beyond Book Publishing.`;
        changed = true;
      }
      if (changed) updatedCount++;
      return { ...s, metaTitle, metaDesc };
    });
    newForm.services = updatedServices;

    const updatedBlogs = (newForm.blogs || []).map((b) => {
      let changed = false;
      let metaTitle = b.metaTitle || "";
      let metaDesc = b.metaDesc || "";
      if (!metaTitle.trim()) {
        metaTitle = `${b.title}${suffix}`;
        changed = true;
      }
      if (!metaDesc.trim()) {
        metaDesc = b.excerpt || defaults.default_meta_desc || "";
        changed = true;
      }
      if (changed) updatedCount++;
      return { ...b, metaTitle, metaDesc };
    });
    newForm.blogs = updatedBlogs;

    setFormData(newForm);
    setPropagationFeedback(
      `Propagated global defaults across ${updatedCount} meta fields and pages! Remember to click 'Save All SEO Settings'.`
    );
    setTimeout(() => setPropagationFeedback(null), 6000);
  };

  // ================= IF NOT AUTHENTICATED: SHOW SECURE LOGIN SCREEN =================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#1d2327] flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-gray-100 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-navy rounded-xl flex items-center justify-center mx-auto shadow-md">
              <BookOpen className="w-7 h-7 text-gold" />
            </div>
            <h1 className="text-2xl font-serif font-black text-navy pt-2">
              Beyond Book Publishing
            </h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
              Client Custom Dashboard Portal
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>{loginError}</span>
            </div>
          )}

          {!seoSetupMode ? (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Username or Client Email
                </label>
                <input
                  type="text"
                  required
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Enter username or email"
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm text-navy outline-none focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-gray-700 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-500 hover:text-navy text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border border-gray-300 rounded-lg p-3 pr-10 text-sm text-navy outline-none focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-navy cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-gray-600 text-[11px] leading-relaxed flex items-center gap-2">
                <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                <span>Protected administration area. Enter your authorized username and password to proceed.</span>
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-[#2271b1] hover:bg-[#135e96] disabled:opacity-50 text-white font-bold py-3 rounded-lg text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <Lock className="w-4 h-4" />
                <span>{loginLoading ? "Authenticating..." : "Log In to Custom Dashboard"}</span>
              </button>

              {seoConfigured === false && (
                <button
                  type="button"
                  onClick={() => {
                    setSeoSetupError("");
                    setSeoSetupMode(true);
                  }}
                  className="w-full text-center text-[11px] font-bold text-[#2271b1] hover:underline pt-1 cursor-pointer"
                >
                  Create SEO Account ID &amp; Password →
                </button>
              )}
            </form>
          ) : (
            <form onSubmit={handleBootstrapSeo} className="space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-[11px] leading-relaxed">
                <strong>Create SEO Account:</strong> Set an ID and password for managing SEO settings, sitemaps, and page metadata.
              </div>

              {seoSetupError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{seoSetupError}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  SEO Login ID / Username
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={seoSetupUsername}
                  onChange={(e) => setSeoSetupUsername(e.target.value)}
                  placeholder="e.g. seo"
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm text-navy outline-none focus:border-[#2271b1]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  SEO Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={seoSetupPassword}
                  onChange={(e) => setSeoSetupPassword(e.target.value)}
                  placeholder="Create SEO password"
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm text-navy outline-none focus:border-[#2271b1]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Confirm SEO Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={seoSetupConfirm}
                  onChange={(e) => setSeoSetupConfirm(e.target.value)}
                  placeholder="Re-enter SEO password"
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm text-navy outline-none focus:border-[#2271b1]"
                />
              </div>

              <button
                type="submit"
                disabled={seoSetupLoading}
                className="w-full bg-navy hover:bg-[#135e96] disabled:opacity-50 text-white font-bold py-3 rounded-lg text-sm transition-colors cursor-pointer"
              >
                {seoSetupLoading ? "Creating SEO Access..." : "Create SEO Access & Sign In"}
              </button>

              <button
                type="button"
                onClick={() => setSeoSetupMode(false)}
                className="w-full text-center text-[11px] text-gray-500 hover:text-navy cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-gray-400 hover:text-navy transition-colors">
              ← Return to live website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ================= MAIN AUTHENTICATED DASHBOARD =================
  return (
    <div className="min-h-screen bg-[#f0f2f5] text-slate-800 flex flex-col font-sans" id="admin-root">
      {/* ================= CUSTOM DASHBOARD TOP ADMIN BAR ================= */}
      <header className="bg-[#1d2327] text-white h-12 flex items-center justify-between px-4 z-50 sticky top-0 shadow-md">
        <div className="flex items-center gap-4 text-xs">
          <Link href="/" className="flex items-center gap-2 text-white hover:text-gold font-bold">
            <BookOpen className="w-4 h-4 text-gold" />
            <span className="hidden sm:inline">Beyond Book Publishing</span>
            <span className="bg-gold/20 text-gold text-[10px] px-1.5 py-0.5 rounded uppercase font-black">
              Custom Dashboard
            </span>
          </Link>
          <div className="h-4 w-[1px] bg-white/20 hidden sm:block" />
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-1.5 text-gray-300 hover:text-white transition-colors"
            title="View Live Website in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Visit Site</span>
          </Link>
          <button
            onClick={handleOpenNewPost}
            className="flex items-center gap-1 bg-white/10 hover:bg-gold hover:text-navy text-white px-2.5 py-1 rounded text-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Post</span>
          </button>
          <button
            onClick={handleOpenNewCustomPage}
            className="hidden sm:flex items-center gap-1 bg-white/10 hover:bg-[#2271b1] text-white px-2.5 py-1 rounded text-xs transition-colors cursor-pointer"
          >
            <FilePlus className="w-3.5 h-3.5" />
            <span>New Page</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {/* Live Visitor Indicator (Full Admin Only) */}
          {adminRole === "full" && (
            <span className="hidden md:flex items-center gap-1.5 bg-green-950/60 text-green-300 border border-green-700/50 px-2 py-0.5 rounded-full text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span>{liveVisitorCount} Live Online</span>
            </span>
          )}
          {adminRole === "seo" && loggedInUsername && (
            <span className="hidden md:inline text-[11px] text-gray-300 font-semibold">
              {loggedInUsername}
            </span>
          )}

          {/* Firebase Firestore Cloud Database Live Indicator */}
          {dbConnected ? (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-950/80 text-emerald-300 border border-emerald-500/30"
              title="Connected to Firebase Firestore Cloud Database (Permanent Storage)"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Firestore Live</span>
            </span>
          ) : (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-950/80 text-amber-300 border border-amber-500/30"
              title="Syncing with Firebase Firestore Database..."
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
              <span>Firestore Syncing</span>
            </span>
          )}

          {saveStatus === "saving" && (
            <span className="flex items-center gap-1.5 text-yellow-400">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Saving...</span>
            </span>
          )}
          {saveStatus === "success" && (
            <span className="flex items-center gap-1.5 text-green-400 animate-fade-in">
              <Check className="w-3.5 h-3.5" />
              <span>Saved Live</span>
            </span>
          )}
          {saveStatus === "error" && (
            <span className="flex items-center gap-1.5 text-red-400">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Error</span>
            </span>
          )}

          <button
            onClick={handleClearCache}
            disabled={isClearingCache}
            className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-3 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm text-xs"
            title="Purge browser and server cache to force instant live update across all devices"
          >
            <Sparkles className={`w-3.5 h-3.5 text-yellow-300 ${isClearingCache ? "animate-spin" : ""}`} />
            <span>{isClearingCache ? "Clearing..." : "Clear Cache & Sync"}</span>
          </button>

          <button
            onClick={() => handleSaveAll()}
            className="bg-gold hover:bg-yellow-400 text-navy font-bold px-3 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm text-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>

          <button
            onClick={handleLogout}
            className="p-1.5 bg-white/10 hover:bg-red-600 text-gray-200 hover:text-white rounded transition-colors cursor-pointer flex items-center gap-1"
            title="Log out of CMS"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">Logout</span>
          </button>
        </div>
      </header>

      {/* Cache purge notification banner */}
      {cacheToast && (
        <div className="bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold flex items-center justify-between shadow-md animate-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-yellow-200" />
            <span>{cacheToast}</span>
          </div>
          <button
            onClick={() => setCacheToast("")}
            className="text-white hover:text-yellow-200 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ================= MAIN CUSTOM DASHBOARD TWO-COLUMN WRAPPER ================= */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* ================= CUSTOM DASHBOARD DARK SIDEBAR ================= */}
        <aside className="w-full md:w-60 bg-[#1d2327] text-[#a7aaad] flex-shrink-0 flex md:flex-col justify-between border-r border-[#2c3338]">
          <div className="py-2 w-full flex md:flex-col overflow-x-auto md:overflow-visible">
            {[
              { id: "dashboard", label: adminRole === "seo" ? "SEO Dashboard" : "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
              { id: "posts", label: "Blog Posts", icon: <FileText className="w-4 h-4" />, badge: allBlogsList.length },
              { id: "pages", label: "Pages (WordPress)", icon: <Layers className="w-4 h-4" />, badge: 9 + (formData.custom_pages?.length || 0) },
              { id: "redirects", label: "Redirections (301)", icon: <Shuffle className="w-4 h-4" />, badge: (formData.redirects || []).filter((r) => r.enabled !== false).length },
              { id: "services", label: "Services (Pages)", icon: <Wrench className="w-4 h-4" />, badge: allServicesList.length },
              { id: "header_branding", label: "Header & Branding", icon: <Sliders className="w-4 h-4" /> },
              { id: "live_chat", label: "Live Messenger", icon: <MessageSquare className="w-4 h-4" />, badge: liveVisitorCount, fullOnly: true },
              { id: "pricing", label: "Pricing Packages", icon: <Tag className="w-4 h-4" />, fullOnly: true },
              { id: "testimonials", label: "Testimonials", icon: <Star className="w-4 h-4" />, badge: formData.testimonials?.length, fullOnly: true },
              { id: "portfolio", label: "Portfolio Books", icon: <BookOpen className="w-4 h-4" />, badge: formData.portfolioBooks?.length },
              { id: "media", label: "Media & Images", icon: <ImageIcon className="w-4 h-4" /> },
              { id: "seo", label: "SEO & Indexation", icon: <Search className="w-4 h-4" />, badge: formData.global_noindex !== false ? "NOINDEX" : undefined },
              { id: "contact", label: "Contact Details", icon: <Phone className="w-4 h-4" />, fullOnly: true },
              { id: "leads", label: "Form Inquiries", icon: <Users className="w-4 h-4" />, badge: leads?.length, fullOnly: true },
              { id: "hosting", label: "Hosting & Server", icon: <Server className="w-4 h-4" />, badge: hostingStats?.daysRemaining ? `${hostingStats.daysRemaining}d` : "364 Days", fullOnly: true },
              { id: "tools", label: "Security & Tools", icon: <Database className="w-4 h-4" />, fullOnly: true },
            ].filter((menu) => adminRole === "full" || !menu.fullOnly).map((menu) => {
              const active = activeTab === menu.id;
              return (
                <button
                  key={menu.id}
                  onClick={() => {
                    setActiveTab(menu.id as AdminTab);
                    if (editingPost) setEditingPost(null);
                    if (editingService) setEditingService(null);
                    if (editingTestimonial) setEditingTestimonial(null);
                    if (editingBook) setEditingBook(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold text-left transition-colors cursor-pointer whitespace-nowrap md:whitespace-normal ${
                    active
                      ? "bg-[#2271b1] text-white font-bold"
                      : "hover:bg-[#131719] hover:text-[#72aee6]"
                  }`}
                >
                  <span className={active ? "text-white" : "text-gray-400"}>{menu.icon}</span>
                  <span className="flex-1">{menu.label}</span>
                  {menu.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        active ? "bg-white text-[#2271b1]" : "bg-white/10 text-gray-300"
                      }`}
                    >
                      {menu.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-[#2c3338] hidden md:block text-[11px] text-gray-400 space-y-3">
            <button
              type="button"
              onClick={downloadSeoGuidePdf}
              className="w-full bg-[#2c3338] hover:bg-[#2271b1] text-gray-100 font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer text-[11px]"
              title="Download 5-page SEO Dashboard User Guide (PDF)"
            >
              <Download className="w-3.5 h-3.5 text-gold flex-shrink-0" />
              <span>SEO Guide (PDF)</span>
            </button>
            <div>
              <p className="font-semibold text-gray-300">Beyond Book Publishing</p>
              <p className="text-[10px]">Client Content CMS v3.2</p>
            </div>
          </div>
        </aside>

        {/* ================= MAIN CONTENT PANE ================= */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {/* Notification Alert */}
          {saveStatus === "success" && (
            <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>{saveMessage || "Settings updated and saved to server."}</span>
              </div>
              <button onClick={() => setSaveStatus("idle")} className="text-green-600 hover:text-green-900">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ================= TAB: DASHBOARD ================= */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl md:text-3xl font-serif font-black text-navy">
                    {adminRole === "seo" ? "SEO Management Dashboard" : "Website Management Dashboard"}
                  </h1>
                  <p className="text-gray-500 text-xs md:text-sm mt-1">
                    {adminRole === "seo"
                      ? "Manage SEO meta titles, descriptions, robots.txt, sitemaps, schema markup, image alt tags, and page copy."
                      : "Manage all 15 service detail pages, images with alt tags, live chat visitors, SEO options, and customer leads."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleOpenNewPost}
                    className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Blog Post</span>
                  </button>
                  <button
                    onClick={handleOpenNewCustomPage}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FilePlus className="w-4 h-4" />
                    <span>New Page</span>
                  </button>
                  <Link
                    href="/"
                    target="_blank"
                    className="bg-navy hover:bg-gold hover:text-navy text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>View Live Site</span>
                  </Link>
                </div>
              </div>

              {/* Metric Cards */}
              <div className={`grid grid-cols-2 ${adminRole === "seo" ? "lg:grid-cols-4" : "lg:grid-cols-5"} gap-4`}>
                {adminRole === "full" && (
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Live Visitors</span>
                    <div className="text-3xl font-serif font-black text-green-600 flex items-center gap-2">
                      <span>{liveVisitorCount}</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                    </div>
                    <span className="text-[11px] text-green-700 font-semibold">Active in Messenger</span>
                  </div>
                )}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1">
                  <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Services</span>
                  <div className="text-3xl font-serif font-black text-navy">{formData.services?.length || 13}</div>
                  <span className="text-[11px] text-blue-600 font-semibold">SEO &amp; Copy Editing Ready</span>
                </div>
                {adminRole === "full" && (
                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Form Inquiries</span>
                    <div className="text-3xl font-serif font-black text-navy">{leads?.length || 0}</div>
                    <span className="text-[11px] text-gold font-semibold">Captured Author Leads</span>
                  </div>
                )}
                {adminRole === "seo" && (
                  <div
                    onClick={() => setActiveTab("seo")}
                    className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1 cursor-pointer hover:border-[#2271b1]"
                  >
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Index Status</span>
                    <div className={`text-2xl font-serif font-black ${formData.global_noindex !== false ? "text-amber-600" : "text-green-600"}`}>
                      {formData.global_noindex !== false ? "NOINDEX" : "INDEXABLE"}
                    </div>
                    <span className="text-[11px] text-gray-500 font-semibold">Click to configure</span>
                  </div>
                )}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1">
                  <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Portfolio Books</span>
                  <div className="text-3xl font-serif font-black text-navy">{formData.portfolioBooks?.length || 0}</div>
                  <span className="text-[11px] text-gray-500 font-semibold">Alt Tags &amp; Metadata</span>
                </div>
                {adminRole === "full" ? (
                  <div 
                    onClick={() => {
                      setActiveTab("hosting");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1 cursor-pointer hover:border-[#2271b1] transition-all col-span-2 lg:col-span-1"
                    title="Click to view Hosting details"
                  >
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Hosting Active</span>
                    <div className="text-3xl font-serif font-black text-navy flex items-baseline gap-1">
                      <span>{hostingStats?.daysRemaining ?? 364}</span>
                      <span className="text-xs font-sans text-gray-500 font-normal">Days</span>
                    </div>
                    <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> 100 GB &bull; Unlimited BW
                    </span>
                  </div>
                ) : (
                  <div
                    onClick={() => setActiveTab("pages")}
                    className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs space-y-1 cursor-pointer hover:border-[#2271b1]"
                  >
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Pages &amp; Copy</span>
                    <div className="text-2xl font-serif font-black text-navy pt-1">Active</div>
                    <span className="text-[11px] text-blue-600 font-semibold">Edit H1 &amp; Page Content</span>
                  </div>
                )}
              </div>

              {/* Quick Navigation Cards */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {adminRole === "full" ? (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                    <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                      <Server className="w-5 h-5 text-gold" />
                      <span>Hosting &amp; Server</span>
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      100 GB SSD storage, unmetered bandwidth, and 1-year hosting active until Oct 12, 2027.
                    </p>
                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setActiveTab("hosting");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="bg-navy hover:bg-gold text-white hover:text-navy text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        View Hosting ({hostingStats?.daysRemaining ?? 364}d left)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                    <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                      <Search className="w-5 h-5 text-gold" />
                      <span>SEO &amp; Indexation</span>
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Edit meta titles, descriptions, robots.txt, XML sitemap, and Schema.org markup for every page.
                    </p>
                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setActiveTab("seo");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="bg-navy hover:bg-gold text-white hover:text-navy text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Open SEO Manager
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-gold" />
                    <span>Edit Services</span>
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Edit benefits, process blueprints, FAQs, meta tags, and image alt tags for every publishing service page.
                  </p>
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        setActiveTab("services");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="bg-navy hover:bg-gold text-white hover:text-navy text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Open Services Editor
                    </button>
                  </div>
                </div>

                {adminRole === "full" ? (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                    <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-green-600" />
                      <span>Live Visitor Messenger</span>
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Chat directly with online website visitors in real-time. Respond to book inquiries and quotation requests.
                    </p>
                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setActiveTab("live_chat");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="bg-green-700 hover:bg-green-800 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Open Live Chat ({liveVisitorCount} Online)
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                    <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                      <Layers className="w-5 h-5 text-gold" />
                      <span>Pages &amp; On-Page Copy</span>
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Update H1 headings, page content, and image alt text across Home, About, and custom pages.
                    </p>
                    <div className="pt-1">
                      <button
                        onClick={() => {
                          setActiveTab("pages");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="bg-navy hover:bg-gold text-white hover:text-navy text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        Edit Pages &amp; Copy
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-gold" />
                    <span>Header, Logo &amp; Favicon</span>
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Upload your custom logo image, change favicon icon, and customize top navigation menu links.
                  </p>
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        setActiveTab("header_branding");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                    >
                      Customize Header &amp; Logo
                    </button>
                  </div>
                </div>
              </div>

              {/* SEO Dashboard User Guide (PDF) Download Card */}
              <div className="bg-navy text-white p-6 rounded-xl border border-gold/30 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-gold flex-shrink-0" />
                    <h3 className="font-serif font-bold text-lg text-white">
                      SEO Dashboard User Guide (PDF Manual)
                    </h3>
                  </div>
                  <p className="text-xs text-gray-300 max-w-2xl leading-relaxed">
                    Download the complete 5-page step-by-step PDF manual covering Save &amp; Cache Sync, Global No-Index switch, Meta Titles/Descriptions, SERP Preview, Google Search Console, GA4, XML Sitemap, Robots.txt, Schema JSON-LD, Service Pages, and Image Alt Tags.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={downloadSeoGuidePdf}
                  className="bg-gold hover:bg-yellow-400 text-navy font-bold text-xs px-5 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md flex-shrink-0 whitespace-nowrap"
                  id="download-seo-guide-pdf-btn"
                >
                  <Download className="w-4 h-4" />
                  <span>Download SEO Guide (PDF)</span>
                </button>
              </div>
            </div>
          )}

          {/* ================= TAB: BLOG POSTS MANAGER (Full Admin + SEO Role) ================= */}
          {activeTab === "posts" && (
            <div className="space-y-6 animate-fade-in">
              {editingPost ? (
                /* Post Editor Form */
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => {
                          setEditingPost(null);
                          setIsCreatingPost(false);
                          setPreviewPostMode(false);
                        }}
                        className="text-gray-500 hover:text-navy text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        ← Back to All Posts
                      </button>
                      <h2 className="text-xl md:text-2xl font-serif font-black text-navy">
                        {isCreatingPost ? "Create New Blog Post" : `Edit Post: ${editingPost.title}`}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isCreatingPost && (
                        <Link
                          href={`/blog/${editingPost.slug}`}
                          target="_blank"
                          className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Live Article</span>
                        </Link>
                      )}

                      <button
                        onClick={handleSavePost}
                        className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isCreatingPost ? "Publish Post" : "Save Changes"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs">
                    {/* Left 8 cols: Main Article Body & Editorial */}
                    <div className="lg:col-span-8 space-y-5">
                      <div>
                        <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Post Title (H1)
                        </label>
                        <input
                          type="text"
                          value={editingPost.title}
                          onChange={(e) => {
                            const newTitle = e.target.value;
                            if (isCreatingPost && !editingPost.slug) {
                              setEditingPost({
                                ...editingPost,
                                title: newTitle,
                                slug: slugifyHeading(newTitle),
                              });
                            } else {
                              setEditingPost({ ...editingPost, title: newTitle });
                            }
                          }}
                          placeholder="e.g. The Complete Guide to Self-Publishing in 2026"
                          className="w-full font-serif font-bold text-lg md:text-xl text-navy border border-gray-300 rounded-lg p-3 outline-none focus:border-[#2271b1]"
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">
                            URL Slug (/blog/{editingPost.slug})
                          </label>
                          <input
                            type="text"
                            value={editingPost.slug}
                            onChange={(e) => setEditingPost({ ...editingPost, slug: slugifyHeading(e.target.value) })}
                            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono text-gray-700 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-gray-700 mb-1">
                            Estimated Read Time
                          </label>
                          <input
                            type="text"
                            value={editingPost.readTime}
                            onChange={(e) => setEditingPost({ ...editingPost, readTime: e.target.value })}
                            placeholder="e.g. 7 min read"
                            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-gray-700 mb-1">
                          Post Excerpt &amp; Search Engine Summary
                        </label>
                        <textarea
                          rows={3}
                          value={editingPost.excerpt}
                          onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                          placeholder="A compelling 2-sentence summary explaining what the reader will learn..."
                          className="w-full border border-gray-300 rounded-lg p-2.5 text-xs text-gray-700 outline-none leading-relaxed focus:border-[#2271b1]"
                        />
                        <p className="text-[10px] text-gray-400 mt-1">
                          Appears in blog index cards and as the default meta description for search engines.
                        </p>
                      </div>

                      {/* WordPress Visual Block & WYSIWYG Editor */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-navy text-xs uppercase tracking-wider">
                            Article Content Editor (WordPress Visual Mode)
                          </span>
                          <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                            <button
                              type="button"
                              onClick={() => setPreviewPostMode(false)}
                              className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                                !previewPostMode ? "bg-[#2271b1] text-white" : "text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              Visual / HTML Editor
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewPostMode(true)}
                              className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                                previewPostMode ? "bg-[#2271b1] text-white" : "text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              Live Article Preview
                            </button>
                          </div>
                        </div>

                        {!previewPostMode ? (
                          <VisualEditor
                            value={editingPost.content}
                            onChange={(html) => setEditingPost({ ...editingPost, content: html })}
                            placeholder="Write your article visually or insert WordPress blocks (Callout Boxes, CTA Banners, Checklists)..."
                            minHeight={420}
                          />
                        ) : (
                          <div className="p-6 bg-white border border-gray-300 rounded-xl max-w-none min-h-[420px]">
                            <ArticleRenderer content={editingPost.content} />
                          </div>
                        )}
                      </div>

                      {/* Author Info */}
                      <div className="grid sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">Author Name</label>
                          <input
                            type="text"
                            value={editingPost.author}
                            onChange={(e) => setEditingPost({ ...editingPost, author: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded p-2 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">Author Role / Byline</label>
                          <input
                            type="text"
                            value={editingPost.authorRole}
                            onChange={(e) => setEditingPost({ ...editingPost, authorRole: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded p-2 outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right 4 cols: Featured Image, Category, Tags & SEO */}
                    <div className="lg:col-span-4 space-y-5">
                      {/* Publishing Details */}
                      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
                        <h4 className="font-bold text-navy text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
                          Category &amp; Classification
                        </h4>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">Category</label>
                          <select
                            value={editingPost.category}
                            onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded p-2 text-xs font-semibold text-navy outline-none"
                          >
                            <option value="Self-Publishing">Self-Publishing</option>
                            <option value="Ghostwriting">Ghostwriting</option>
                            <option value="Book Editing">Book Editing</option>
                            <option value="Book Marketing">Book Marketing</option>
                            <option value="Author Resources">Author Resources</option>
                            <option value="Publishing Industry">Publishing Industry</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">Tags (Comma-separated)</label>
                          <input
                            type="text"
                            value={(editingPost.tags || []).join(", ")}
                            onChange={(e) =>
                              setEditingPost({
                                ...editingPost,
                                tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                              })
                            }
                            placeholder="Publishing, Royalties, Ghostwriting"
                            className="w-full bg-white border border-gray-300 rounded p-2 text-xs outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">Publish Date</label>
                          <input
                            type="text"
                            value={editingPost.date}
                            onChange={(e) => setEditingPost({ ...editingPost, date: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded p-2 text-xs outline-none"
                          />
                        </div>
                      </div>

                      {/* Featured Image & Alt Tag */}
                      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                          <h4 className="font-bold text-navy text-xs uppercase tracking-wider">
                            Featured Post Image
                          </h4>
                          <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold">
                            1200 x 675 px
                          </span>
                        </div>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">Image URL</label>
                          <input
                            type="text"
                            value={editingPost.img}
                            onChange={(e) => setEditingPost({ ...editingPost, img: e.target.value })}
                            placeholder="https://..."
                            className="w-full bg-white border border-gray-300 rounded p-2 font-mono text-[11px] outline-none"
                          />
                        </div>

                        {editingPost.img && (
                          <div className="aspect-video rounded-lg overflow-hidden bg-navy border border-gray-200">
                            <img
                              src={editingPost.img}
                              alt={editingPost.imgAlt || editingPost.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">
                            Image Alt Tag (SEO &amp; Google Images)
                          </label>
                          <input
                            type="text"
                            value={editingPost.imgAlt || ""}
                            onChange={(e) => setEditingPost({ ...editingPost, imgAlt: e.target.value })}
                            placeholder={`${editingPost.title} - Guide by Beyond Book Publishing`}
                            className="w-full bg-white border border-gray-300 rounded p-2 text-xs outline-none"
                          />
                        </div>
                      </div>

                      {/* Post SEO & Social Metadata */}
                      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-xs">
                        <h4 className="font-bold text-navy text-xs uppercase tracking-wider border-b border-gray-200 pb-2 flex items-center justify-between">
                          <span>Article SEO Metadata</span>
                          <span className="text-[10px] bg-green-100 text-green-800 font-bold px-1.5 py-0.5 rounded">
                            Google Ready
                          </span>
                        </h4>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">
                            SEO Meta Title Tag
                          </label>
                          <input
                            type="text"
                            value={editingPost.metaTitle || ""}
                            onChange={(e) => setEditingPost({ ...editingPost, metaTitle: e.target.value })}
                            placeholder={`${editingPost.title} | Beyond Book Publishing`}
                            className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-xs outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">
                            Meta Description
                          </label>
                          <textarea
                            rows={3}
                            value={editingPost.metaDesc || ""}
                            onChange={(e) => setEditingPost({ ...editingPost, metaDesc: e.target.value })}
                            placeholder={editingPost.excerpt || "Comprehensive publishing roadmap for authors."}
                            className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-xs outline-none leading-relaxed"
                          />
                        </div>
                      </div>

                      {/* Delete Option */}
                      {!isCreatingPost && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => handleDeletePost(editingPost.slug)}
                            className="w-full bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs py-2.5 rounded-lg border border-red-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete This Post</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Posts Catalog List Table */
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                    <div>
                      <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-serif font-black text-navy">
                          Blog Posts &amp; Publishing Guides
                        </h1>
                        <span className="bg-blue-100 text-[#2271b1] text-xs px-2.5 py-0.5 rounded-full font-bold">
                          {formData.blogs?.length || 0} Total Posts
                        </span>
                      </div>
                      <p className="text-gray-500 text-xs mt-1">
                        Create, edit, and organize author resource guides, ghostwriting tutorials, and industry insights.
                      </p>
                    </div>

                    <button
                      onClick={handleOpenNewPost}
                      className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Blog Post</span>
                    </button>
                  </div>

                  {/* Search & Filters */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={postSearch}
                        onChange={(e) => setPostSearch(e.target.value)}
                        placeholder="Search posts by title, author, or keyword..."
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-xs text-navy outline-none focus:border-[#2271b1]"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 font-bold whitespace-nowrap">Filter:</span>
                      <select
                        value={postCategoryFilter}
                        onChange={(e) => setPostCategoryFilter(e.target.value)}
                        className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-xs text-navy outline-none"
                      >
                        {allCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Blog Posts Table */}
                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-600 uppercase font-bold border-b border-gray-200">
                        <tr>
                          <th className="py-3 px-4">Article</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Author</th>
                          <th className="py-3 px-4">Date &amp; Read Time</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150">
                        {filteredBlogs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-14 text-center space-y-3">
                              <FileText className="w-8 h-8 text-gray-300 mx-auto" />
                              <div className="text-gray-600 font-bold text-sm">
                                {(formData.blogs || []).length === 0
                                  ? "No Active Blog Posts — All Legacy Posts Deleted & 301 Redirected"
                                  : "No blog posts matched your search filter."}
                              </div>
                              <p className="text-xs text-gray-400 max-w-md mx-auto">
                                Legacy blog URLs are cleanly redirected (301) to Home. Click below whenever you want to publish a fresh article.
                              </p>
                              <button
                                type="button"
                                onClick={handleOpenNewPost}
                                className="inline-flex items-center gap-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add New Blog Post</span>
                              </button>
                            </td>
                          </tr>
                        ) : (
                          filteredBlogs.map((post) => (
                            <tr key={post.slug} className="hover:bg-gray-50/80 transition-colors">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  {post.img ? (
                                    <img
                                      src={post.img}
                                      alt={post.title}
                                      className="w-14 h-10 object-cover rounded border border-gray-200 flex-shrink-0"
                                    />
                                  ) : (
                                    <div className="w-14 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                                      <FileText className="w-4 h-4 text-gray-400" />
                                    </div>
                                  )}
                                  <div>
                                    <button
                                      type="button"
                                      onClick={() => handleEditPost(post)}
                                      className="font-bold text-navy hover:text-[#2271b1] text-xs transition-colors text-left font-serif cursor-pointer line-clamp-1"
                                    >
                                      {post.title}
                                    </button>
                                    <span className="text-[11px] text-gray-400 font-mono block">
                                      /blog/{post.slug}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4">
                                <span className="bg-gold/20 text-navy font-bold px-2 py-0.5 rounded text-[10px]">
                                  {post.category}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 font-medium text-gray-700">
                                {post.author}
                              </td>

                              <td className="py-3.5 px-4 text-gray-500">
                                <div>{post.date}</div>
                                <div className="text-[10px] text-gray-400">{post.readTime}</div>
                              </td>

                              <td className="py-3.5 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Link
                                    href={`/blog/${post.slug}`}
                                    target="_blank"
                                    className="p-1.5 text-gray-400 hover:text-navy hover:bg-gray-100 rounded transition-colors"
                                    title="View Live Article"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => handleEditPost(post)}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                                    title="Edit Post"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePost(post.slug)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                    title="Delete Post"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: LIVE CHAT & MESSENGER (Full Admin Only) ================= */}
          {activeTab === "live_chat" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-serif font-black text-navy">Live Chat &amp; Visitor Messenger</h1>
                    <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      {liveVisitorCount} Online Now
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">
                    Manage real-time visitor conversations, view accurate geolocations, and configure your live support agent profile.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {agentProfileSavedNotice && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1 animate-fade-in">
                      <Check className="w-3.5 h-3.5" /> Agent Profile Synced!
                    </span>
                  )}
                  {leadConvertedNotice && (
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 flex items-center gap-1 animate-fade-in">
                      <Check className="w-3.5 h-3.5" /> Added to Leads!
                    </span>
                  )}
                  <button
                    onClick={fetchChatSessions}
                    className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Three-Column Tawk.to Messenger Layout */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 min-h-[620px] overflow-hidden">
                {/* Left Column: Chat Sessions List & Filter (3 cols) */}
                <div className="lg:col-span-3 border-r border-gray-200 flex flex-col bg-gray-50/50">
                  <div className="p-3 border-b border-gray-200 bg-white space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-navy">
                      <span>Conversations</span>
                      <span className="text-gray-400 font-mono text-[11px]">{chatSessions.length} total</span>
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={chatSearchQuery}
                        onChange={(e) => setChatSearchQuery(e.target.value)}
                        placeholder="Search name, country, IP..."
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-8 pr-2.5 py-1.5 text-xs outline-none focus:border-navy text-gray-700"
                      />
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-1 pt-1">
                      <button
                        type="button"
                        onClick={() => setChatFilterTab("chats")}
                        className={`flex-1 text-[10px] font-bold py-1 rounded-md transition-colors cursor-pointer ${
                          chatFilterTab === "chats" ? "bg-navy text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        Chats ({chatSessions.filter((s) => (s.messages?.length || 0) > 0).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatFilterTab("online")}
                        className={`flex-1 text-[10px] font-bold py-1 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                          chatFilterTab === "online" ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>Live ({chatSessions.filter((s) => s.isOnline).length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setChatFilterTab("all")}
                        className={`flex-1 text-[10px] font-bold py-1 rounded-md transition-colors cursor-pointer ${
                          chatFilterTab === "all" ? "bg-navy text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        All ({chatSessions.length})
                      </button>
                    </div>
                  </div>

                  {/* Sessions List */}
                  <div className="flex-1 overflow-y-auto divide-y divide-gray-100 max-h-[520px]">
                    {chatSessions.length === 0 ? (
                      <div className="p-8 text-center text-gray-400 text-xs">
                        No active visitor sessions recorded yet. When a visitor opens the website chat, their conversation and verified location will appear here!
                      </div>
                    ) : (
                      chatSessions
                        .filter((session) => {
                          if (chatFilterTab === "chats" && (!session.messages || session.messages.length === 0)) return false;
                          if (chatFilterTab === "online" && !session.isOnline) return false;
                          if (!chatSearchQuery.trim()) return true;
                          const q = chatSearchQuery.toLowerCase();
                          return (
                            (session.visitorName && session.visitorName.toLowerCase().includes(q)) ||
                            (session.email && session.email.toLowerCase().includes(q)) ||
                            (session.country && session.country.toLowerCase().includes(q)) ||
                            (session.city && session.city.toLowerCase().includes(q)) ||
                            (session.ip && session.ip.toLowerCase().includes(q)) ||
                            (session.lastMessage && session.lastMessage.toLowerCase().includes(q))
                          );
                        })
                        .map((session) => {
                          const isSelected = session.sessionId === activeChatSessionId;
                          return (
                            <button
                              key={session.sessionId}
                              type="button"
                              onClick={() => setActiveChatSessionId(session.sessionId)}
                              className={`w-full text-left p-3 transition-colors cursor-pointer block ${
                                isSelected ? "bg-white border-l-4 border-navy shadow-xs" : "hover:bg-gray-100/70"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-navy text-xs flex items-center gap-1.5 truncate">
                                  <span className="text-base">{session.flag || "🌐"}</span>
                                  <span
                                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                      session.isOnline ? "bg-emerald-500 animate-pulse" : "bg-gray-300"
                                    }`}
                                  />
                                  <span className="truncate">{session.visitorName || `Visitor #${session.sessionId.slice(-4)}`}</span>
                                </span>
                                <span className="text-[10px] text-gray-400 flex-shrink-0">
                                  {session.lastTimestamp
                                    ? new Date(session.lastTimestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                                    : ""}
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-500 truncate leading-snug">
                                {session.lastMessage || "Started chat session"}
                              </p>
                              <div className="flex items-center justify-between mt-1.5 text-[10px] text-gray-400">
                                <span className="font-mono bg-gray-100 px-1 py-0.2 rounded text-[10px]">
                                  {session.ip || "Online"}
                                </span>
                                <span className="font-medium text-gray-600 truncate max-w-[120px]">
                                  {session.city ? `${session.city}, ` : ""}{session.country || "Visitor"}
                                </span>
                              </div>
                            </button>
                          );
                        })
                    )}
                  </div>
                </div>

                {/* Middle Column: Chat Conversation Thread & Direct Reply (6 cols) */}
                <div className="lg:col-span-6 flex flex-col justify-between bg-white border-r border-gray-200">
                  {currentChatSession ? (
                    <>
                      {/* Chat Header */}
                      <div className="p-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50/80">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-navy text-gold flex items-center justify-center font-bold text-xs relative flex-shrink-0">
                            <span>{currentChatSession.visitorName?.slice(0, 1) || "V"}</span>
                            <span className="absolute -bottom-1 -right-1 text-sm">{currentChatSession.flag || "🌐"}</span>
                          </div>
                          <div>
                            <h4 className="font-bold text-navy text-xs flex items-center gap-2">
                              <span>{currentChatSession.visitorName}</span>
                              <span
                                className={`text-[10px] px-2 py-0.2 rounded font-semibold ${
                                  currentChatSession.isOnline
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-gray-200 text-gray-700"
                                }`}
                              >
                                {currentChatSession.isOnline ? "Online" : "Away"}
                              </span>
                            </h4>
                            <p className="text-[10px] text-gray-500 font-mono mt-0.5">
                              {currentChatSession.city ? `${currentChatSession.city}, ` : ""}{currentChatSession.country || "Visitor"} · IP: {currentChatSession.ip || "Online"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleConvertChatToLead(currentChatSession)}
                            className="text-[11px] font-bold bg-blue-50 text-navy hover:bg-navy hover:text-white border border-blue-200 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            title="Save this conversation as a Lead in the CRM"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-gold" />
                            <span className="hidden sm:inline">Save as Lead</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteChatSession(currentChatSession.sessionId)}
                            className="text-[11px] font-bold bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 px-2 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center"
                            title="Delete Chat Session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Messages Flow */}
                      <div
                        ref={adminMessagesBoxRef}
                        className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#fcfcfd]"
                        style={{ maxHeight: 380 }}
                      >
                        {(!currentChatSession.messages || currentChatSession.messages.length === 0) ? (
                          <div className="text-center p-8 text-gray-400 text-xs">
                            No messages in this conversation yet. Send the first greeting below!
                          </div>
                        ) : (
                          currentChatSession.messages.map((msg: any, mIdx: number) => {
                            const isAgent = msg.from === "agent";
                            const agentName = formData.agent_profile?.name || "Consultant (You)";
                            return (
                              <div
                                key={msg.id || mIdx}
                                className={`flex flex-col ${isAgent ? "items-end" : "items-start"}`}
                              >
                                <span className="text-[10px] text-gray-400 mb-0.5 px-1 font-semibold flex items-center gap-1">
                                  {isAgent ? agentName : currentChatSession.visitorName}
                                  {!isAgent && <span>{currentChatSession.flag || "🌐"}</span>}
                                  {msg.timestamp && (
                                    <span className="text-[9px] font-normal text-gray-400">
                                      · {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  )}
                                </span>
                                <div
                                  className={`max-w-md p-3 rounded-2xl text-xs leading-relaxed shadow-xs whitespace-pre-wrap break-words ${
                                    isAgent
                                      ? "bg-navy text-white rounded-tr-none"
                                      : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                                  }`}
                                >
                                  {msg.text}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      {/* Quick Canned Replies */}
                      <div className="px-3.5 py-1.5 bg-gray-50 border-t border-gray-200 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex-shrink-0">
                          Quick:
                        </span>
                        {[
                          "Hello! How can I assist with your book manuscript today?",
                          "What genre is your book project?",
                          "We provide full publishing & you keep 100% of royalties.",
                          "Would you like me to email you a custom publishing quote?",
                        ].map((canned, cIdx) => (
                          <button
                            key={cIdx}
                            type="button"
                            onClick={() => {
                              setAdminReplyText(canned);
                              adminReplyInputRef.current?.focus();
                            }}
                            className="whitespace-nowrap text-[10px] bg-white hover:bg-gold/10 hover:border-gold/50 text-navy border border-gray-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer flex-shrink-0"
                          >
                            {canned.slice(0, 32)}...
                          </button>
                        ))}
                      </div>

                      {/* Admin Direct Reply Box */}
                      <div className="p-3.5 border-t border-gray-200 bg-white">
                        <div className="flex gap-2">
                          <textarea
                            ref={adminReplyInputRef}
                            rows={2}
                            value={adminReplyText}
                            onChange={(e) => setAdminReplyText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSendAdminReply();
                              }
                            }}
                            placeholder={`Reply as ${formData.agent_profile?.name || "Consultant"} (Press Enter to send)...`}
                            className="flex-1 border border-gray-300 rounded-xl p-2.5 text-xs outline-none focus:border-navy resize-none text-slate-800"
                          />
                          <button
                            type="button"
                            onClick={handleSendAdminReply}
                            disabled={isSendingReply || !adminReplyText.trim()}
                            className="bg-navy hover:bg-[#1a2c42] disabled:opacity-50 text-white font-bold px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                          >
                            <Send className="w-4 h-4 text-gold" />
                            <span>{isSendingReply ? "..." : "Send"}</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1 italic">
                          Instant delivery: Displays in visitor&apos;s live widget in real time without bot interruption.
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="p-12 text-center text-gray-400 text-xs flex flex-col items-center justify-center h-full">
                      <MessageSquare className="w-10 h-10 text-gray-300 mb-3" />
                      <span>Select a conversation from the left to start live messaging.</span>
                    </div>
                  )}
                </div>

                {/* Right Column: Two Subtabs -> [Visitor Info] & [Agent Profile (Tawk.to style)] (3 cols) */}
                <div className="lg:col-span-3 bg-gray-50/70 p-4 flex flex-col justify-between overflow-y-auto">
                  {/* Top Tab Toggle: Visitor Info vs Agent Settings */}
                  <div className="flex items-center gap-1 p-1 bg-gray-200/80 rounded-lg mb-4">
                    <button
                      type="button"
                      onClick={() => setChatRightTab("visitor")}
                      className={`flex-1 text-[11px] font-bold py-1.5 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        chatRightTab === "visitor" ? "bg-white text-navy shadow-xs" : "text-gray-600 hover:text-navy"
                      }`}
                    >
                      <User className="w-3.5 h-3.5 text-gold" />
                      <span>Visitor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatRightTab("agent_profile")}
                      className={`flex-1 text-[11px] font-bold py-1.5 rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        chatRightTab === "agent_profile" ? "bg-white text-navy shadow-xs" : "text-gray-600 hover:text-navy"
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5 text-gold" />
                      <span>Agent Profile</span>
                    </button>
                  </div>

                  {/* TAB 1: VISITOR TELEMETRY & INFO */}
                  {chatRightTab === "visitor" && (
                    currentChatSession ? (
                      <div className="space-y-4 text-xs">
                        {/* Visitor Quick Bio */}
                        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs text-center space-y-1.5">
                          <div className="w-12 h-12 bg-navy text-gold font-bold text-sm rounded-full flex items-center justify-center mx-auto relative">
                            <span>{currentChatSession.visitorName?.slice(0, 1) || "V"}</span>
                            <span className="absolute -bottom-1 -right-1 text-sm">{currentChatSession.flag || "🌐"}</span>
                          </div>
                          <h5 className="font-bold text-navy text-xs">{currentChatSession.visitorName}</h5>
                          <p className="text-[10px] text-gray-400 font-mono">ID: {currentChatSession.sessionId}</p>
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{currentChatSession.isOnline ? "Active on Website" : "Session Idle"}</span>
                          </div>
                        </div>

                        {/* Verified Geolocation & IP */}
                        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs space-y-2">
                          <h6 className="font-bold text-navy text-[10px] uppercase tracking-wider text-gray-400">
                            Location &amp; Network
                          </h6>
                          <div className="flex items-start justify-between">
                            <span className="text-gray-500 text-[11px]">Country:</span>
                            <span className="font-bold text-navy text-[11px] flex items-center gap-1">
                              <span>{currentChatSession.flag || "🌐"}</span>
                              <span>{currentChatSession.country || "Visitor Location"}</span>
                            </span>
                          </div>
                          <div className="flex items-start justify-between">
                            <span className="text-gray-500 text-[11px]">City / Region:</span>
                            <span className="font-semibold text-gray-700 text-[11px]">
                              {currentChatSession.city || "Detected via Client"}, {currentChatSession.countryCode || ""}
                            </span>
                          </div>
                          <div className="flex items-start justify-between">
                            <span className="text-gray-500 text-[11px]">IP Address:</span>
                            <span className="font-mono text-navy font-bold text-[10px] bg-gray-100 px-1.5 py-0.5 rounded">
                              {currentChatSession.ip || "Online"}
                            </span>
                          </div>
                        </div>

                        {/* Device & Active Page */}
                        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs space-y-2">
                          <h6 className="font-bold text-navy text-[10px] uppercase tracking-wider text-gray-400">
                            Device &amp; Navigation
                          </h6>
                          <div className="flex items-start justify-between">
                            <span className="text-gray-500 text-[11px]">Browser:</span>
                            <span className="font-semibold text-gray-700 text-[11px]">
                              {currentChatSession.browser || "Web Browser"}
                            </span>
                          </div>
                          <div className="flex items-start justify-between">
                            <span className="text-gray-500 text-[11px]">Device:</span>
                            <span className="font-semibold text-gray-700 text-[11px]">
                              {currentChatSession.device || "Desktop"}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5 pt-1 border-t border-gray-100">
                            <span className="text-gray-500 text-[10px]">Active Page:</span>
                            <span className="font-mono text-navy font-semibold text-[10px] truncate">
                              {currentChatSession.currentPage || "/"}
                            </span>
                          </div>
                        </div>

                        {/* Contact Details */}
                        <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs space-y-2">
                          <h6 className="font-bold text-navy text-[10px] uppercase tracking-wider text-gray-400">
                            Author Contact
                          </h6>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-gray-500 text-[10px]">Email:</span>
                            <span className="font-semibold text-navy text-[11px] truncate">
                              {currentChatSession.email || <span className="text-gray-400 italic font-normal">Not entered yet</span>}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-gray-500 text-[10px]">Phone:</span>
                            <span className="font-semibold text-navy text-[11px]">
                              {currentChatSession.phone || <span className="text-gray-400 italic font-normal">Not entered yet</span>}
                            </span>
                          </div>
                        </div>

                        {/* 1-Click Lead Converter Button */}
                        <button
                          type="button"
                          onClick={() => handleConvertChatToLead(currentChatSession)}
                          className="w-full bg-navy hover:bg-[#1a2c42] text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer border border-gold/40"
                        >
                          <UserCheck className="w-4 h-4 text-gold" />
                          <span>Convert to Lead in CRM</span>
                        </button>
                      </div>
                    ) : (
                      <div className="text-center p-6 text-gray-400 text-xs">
                        Select a conversation to view visitor details
                      </div>
                    )
                  )}

                  {/* TAB 2: AGENT PROFILE SETTINGS (Tawk.to Style) */}
                  {chatRightTab === "agent_profile" && (
                    <div className="space-y-3.5 text-xs">
                      <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs space-y-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={formData.agent_profile?.avatar || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150&h=150"}
                            alt="Agent Avatar"
                            className="w-12 h-12 rounded-full object-cover border-2 border-gold flex-shrink-0"
                          />
                          <div>
                            <h5 className="font-bold text-navy text-xs">
                              {formData.agent_profile?.name || "Sarah Jenkins"}
                            </h5>
                            <p className="text-[10px] text-gray-500">
                              {formData.agent_profile?.role || "Senior Publishing Consultant"}
                            </p>
                            <span className="inline-block mt-0.5 text-[9px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-semibold">
                              ● Live on Website
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Agent Form */}
                      <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs space-y-2.5">
                        <h6 className="font-bold text-navy text-[10px] uppercase tracking-wider text-gray-400">
                          Support Agent Identity
                        </h6>

                        <div>
                          <label className="text-[10px] font-bold text-navy block mb-1">
                            Agent Display Name
                          </label>
                          <input
                            type="text"
                            value={formData.agent_profile?.name || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                agent_profile: {
                                  ...(formData.agent_profile || {
                                    name: "Sarah Jenkins",
                                    role: "Senior Publishing Consultant",
                                    avatar: "",
                                  }),
                                  name: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. Sarah Jenkins"
                            className="w-full border border-gray-300 rounded-lg p-2 text-xs outline-none focus:border-navy text-gray-800"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-navy block mb-1">
                            Role / Job Title
                          </label>
                          <input
                            type="text"
                            value={formData.agent_profile?.role || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                agent_profile: {
                                  ...(formData.agent_profile || {
                                    name: "Sarah Jenkins",
                                    role: "Senior Publishing Consultant",
                                    avatar: "",
                                  }),
                                  role: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. Senior Publishing Consultant"
                            className="w-full border border-gray-300 rounded-lg p-2 text-xs outline-none focus:border-navy text-gray-800"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-navy block mb-1">
                            Avatar Photo URL
                          </label>
                          <input
                            type="text"
                            value={formData.agent_profile?.avatar || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                agent_profile: {
                                  ...(formData.agent_profile || {
                                    name: "Sarah Jenkins",
                                    role: "Senior Publishing Consultant",
                                    avatar: "",
                                  }),
                                  avatar: e.target.value,
                                },
                              })
                            }
                            placeholder="https://..."
                            className="w-full border border-gray-300 rounded-lg p-2 text-xs outline-none focus:border-navy text-gray-800 font-mono text-[11px]"
                          />
                          {/* Quick pick avatars */}
                          <div className="flex gap-1.5 mt-2">
                            {[
                              { label: "Sarah", url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150&h=150" },
                              { label: "David", url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=150&h=150" },
                              { label: "Elena", url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150&h=150" },
                            ].map((preset, pIdx) => (
                              <button
                                key={pIdx}
                                type="button"
                                onClick={() =>
                                  setFormData({
                                    ...formData,
                                    agent_profile: {
                                      ...(formData.agent_profile || {
                                        name: "Sarah Jenkins",
                                        role: "Senior Publishing Consultant",
                                        avatar: "",
                                      }),
                                      avatar: preset.url,
                                    },
                                  })
                                }
                                className="text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-0.5 rounded cursor-pointer"
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-navy block mb-1">
                            Greeting / Welcome Message
                          </label>
                          <textarea
                            rows={3}
                            value={formData.agent_profile?.welcomeMessage || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                agent_profile: {
                                  ...(formData.agent_profile || {
                                    name: "Sarah Jenkins",
                                    role: "Senior Publishing Consultant",
                                    avatar: "",
                                  }),
                                  welcomeMessage: e.target.value,
                                },
                              })
                            }
                            placeholder="Message shown when visitor opens chat widget..."
                            className="w-full border border-gray-300 rounded-lg p-2 text-xs outline-none focus:border-navy text-gray-800"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-navy block mb-1">
                            Status Text
                          </label>
                          <input
                            type="text"
                            value={formData.agent_profile?.statusText || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                agent_profile: {
                                  ...(formData.agent_profile || {
                                    name: "Sarah Jenkins",
                                    role: "Senior Publishing Consultant",
                                    avatar: "",
                                  }),
                                  statusText: e.target.value,
                                },
                              })
                            }
                            placeholder="e.g. Online & replying instantly"
                            className="w-full border border-gray-300 rounded-lg p-2 text-xs outline-none focus:border-navy text-gray-800"
                          />
                        </div>
                      </div>

                      {/* Save Agent Profile Button */}
                      <button
                        type="button"
                        onClick={() => handleSaveAgentProfile(formData.agent_profile)}
                        className="w-full bg-gold hover:bg-gold-light text-navy text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4 text-navy" />
                        <span>Save &amp; Update Live Messenger</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: SERVICES CATALOG (ALL 15 PAGES FULL EDITING) ================= */}
          {activeTab === "services" && (
            <div className="space-y-6 animate-fade-in">
              {editingService ? (
                /* Full Detailed Service Page Editor */
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setEditingService(null)}
                        className="text-gray-500 hover:text-navy text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        ← Back to Services
                      </button>
                      <h2 className="text-xl md:text-2xl font-serif font-black text-navy">
                        Edit Service Page: {editingService.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/services/${editingService.slug}`}
                        target="_blank"
                        className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Live Page</span>
                      </Link>

                      <button
                        onClick={handleSaveServiceDetails}
                        className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save Service Page</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs">
                    {/* Left 8 cols: Content, Description, Process, FAQs */}
                    <div className="lg:col-span-8 space-y-6">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Service Title (H1)
                          </label>
                          <input
                            type="text"
                            value={editingService.title}
                            onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                            className="w-full font-serif font-bold text-base text-navy border border-gray-300 rounded-lg p-2.5 outline-none focus:border-[#2271b1]"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            URL Slug (/services/{editingService.slug})
                          </label>
                          <input
                            type="text"
                            value={editingService.slug}
                            onChange={(e) => setEditingService({ ...editingService, slug: slugifyHeading(e.target.value) })}
                            className="w-full font-mono font-semibold text-gray-700 border border-gray-300 rounded-lg p-2.5 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Tagline / Hero Hook
                        </label>
                        <input
                          type="text"
                          value={editingService.tagline}
                          onChange={(e) => setEditingService({ ...editingService, tagline: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg p-2.5 outline-none text-gray-700"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Full Editorial Description (Summary / Card Preview)
                        </label>
                        <textarea
                          rows={4}
                          value={editingService.description}
                          onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none focus:border-[#2271b1]"
                        />
                      </div>

                      {/* Live Page Structured Editorial Content (H1, Lead Paragraphs, H2/H3 Sections & Bullets) */}
                      <div className="bg-amber-50/50 p-5 rounded-xl border border-gold/40 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/30 pb-3">
                          <div>
                            <h3 className="font-bold text-navy text-sm flex items-center gap-2">
                              <FileText className="w-4 h-4 text-gold" />
                              <span>Live Page Editorial Content (H1, H2, H3 &amp; Paragraphs)</span>
                            </h3>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              This exact content is displayed live on /services/{editingService.slug}. Changes reflect immediately after saving.
                            </p>
                          </div>
                          {!editingService.editorialContent ? (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingService({
                                  ...editingService,
                                  editorialContent: {
                                    eyebrow: editingService.category || editingService.title,
                                    h1: editingService.title,
                                    leadParagraphs: [editingService.description || ""],
                                    sections: [
                                      {
                                        heading: "Section Heading",
                                        headingLevel: "h2",
                                        paragraphs: ["Write section content here..."],
                                      },
                                    ],
                                  },
                                })
                              }
                              className="bg-navy text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-gold hover:text-navy transition-colors cursor-pointer"
                            >
                              + Enable Custom Page Sections
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const ec = editingService.editorialContent!;
                                setEditingService({
                                  ...editingService,
                                  editorialContent: {
                                    ...ec,
                                    sections: [
                                      ...ec.sections,
                                      {
                                        heading: "New Section Heading",
                                        headingLevel: "h2",
                                        paragraphs: [""],
                                      },
                                    ],
                                  },
                                });
                              }}
                              className="bg-navy text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-gold hover:text-navy transition-colors cursor-pointer"
                            >
                              + Add H2/H3 Section
                            </button>
                          )}
                        </div>

                        {editingService.editorialContent && (
                          <div className="space-y-4">
                            <div className="grid sm:grid-cols-3 gap-3">
                              <div>
                                <label className="block font-bold text-gray-700 mb-1">Eyebrow Label</label>
                                <input
                                  type="text"
                                  value={editingService.editorialContent.eyebrow}
                                  onChange={(e) =>
                                    setEditingService({
                                      ...editingService,
                                      editorialContent: {
                                        ...editingService.editorialContent!,
                                        eyebrow: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full bg-white border border-gray-300 rounded-lg p-2 text-xs text-navy font-semibold"
                                />
                              </div>
                              <div className="sm:col-span-2">
                                <label className="block font-bold text-gray-700 mb-1">Main Page H1 Heading</label>
                                <input
                                  type="text"
                                  value={editingService.editorialContent.h1}
                                  onChange={(e) =>
                                    setEditingService({
                                      ...editingService,
                                      editorialContent: {
                                        ...editingService.editorialContent!,
                                        h1: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full bg-white border border-gray-300 rounded-lg p-2 text-sm font-serif font-bold text-navy"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block font-bold text-gray-700 mb-1">
                                Intro / Lead Paragraphs (separate paragraphs with a blank line)
                              </label>
                              <textarea
                                rows={5}
                                value={(editingService.editorialContent.leadParagraphs || []).join("\n\n")}
                                onChange={(e) =>
                                  setEditingService({
                                    ...editingService,
                                    editorialContent: {
                                      ...editingService.editorialContent!,
                                      leadParagraphs: e.target.value.split("\n\n"),
                                    },
                                  })
                                }
                                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-xs text-gray-700 leading-relaxed"
                              />
                            </div>

                            {/* Individual H2/H3 Sections */}
                            <div className="space-y-4">
                              {(editingService.editorialContent.sections || []).map((sec, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="bg-white border border-gray-200 rounded-xl p-4 space-y-3 shadow-2xs"
                                >
                                  <div className="flex flex-wrap items-center gap-2">
                                    <select
                                      value={sec.headingLevel || "h2"}
                                      onChange={(e) => {
                                        const ec = editingService.editorialContent!;
                                        const next = [...ec.sections];
                                        next[sIdx] = {
                                          ...sec,
                                          headingLevel: e.target.value as "h2" | "h3",
                                        };
                                        setEditingService({
                                          ...editingService,
                                          editorialContent: { ...ec, sections: next },
                                        });
                                      }}
                                      className="bg-navy text-gold font-bold text-[11px] uppercase px-2.5 py-1.5 rounded border border-navy"
                                    >
                                      <option value="h2">H2</option>
                                      <option value="h3">H3</option>
                                    </select>
                                    <input
                                      type="text"
                                      value={sec.heading}
                                      onChange={(e) => {
                                        const ec = editingService.editorialContent!;
                                        const next = [...ec.sections];
                                        next[sIdx] = { ...sec, heading: e.target.value };
                                        setEditingService({
                                          ...editingService,
                                          editorialContent: { ...ec, sections: next },
                                        });
                                      }}
                                      placeholder="Section Heading"
                                      className="flex-1 font-serif font-bold text-sm text-navy border border-gray-300 rounded-lg px-3 py-1.5 outline-none focus:border-[#2271b1]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const ec = editingService.editorialContent!;
                                        const next = ec.sections.filter((_, idx) => idx !== sIdx);
                                        setEditingService({
                                          ...editingService,
                                          editorialContent: { ...ec, sections: next },
                                        });
                                      }}
                                      className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                                      title="Delete section"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-bold text-gray-600 mb-1">
                                      Paragraphs (blank line between paragraphs)
                                    </label>
                                    <textarea
                                      rows={4}
                                      value={(sec.paragraphs || []).join("\n\n")}
                                      onChange={(e) => {
                                        const ec = editingService.editorialContent!;
                                        const next = [...ec.sections];
                                        next[sIdx] = {
                                          ...sec,
                                          paragraphs: e.target.value.split("\n\n"),
                                        };
                                        setEditingService({
                                          ...editingService,
                                          editorialContent: { ...ec, sections: next },
                                        });
                                      }}
                                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs text-gray-700 leading-relaxed outline-none focus:bg-white"
                                    />
                                  </div>

                                  <div className="grid sm:grid-cols-2 gap-3">
                                    <div>
                                      <label className="block text-[11px] font-bold text-gray-600 mb-1">
                                        Bullet List Intro (optional)
                                      </label>
                                      <input
                                        type="text"
                                        value={sec.bulletIntro || ""}
                                        onChange={(e) => {
                                          const ec = editingService.editorialContent!;
                                          const next = [...ec.sections];
                                          next[sIdx] = { ...sec, bulletIntro: e.target.value };
                                          setEditingService({
                                            ...editingService,
                                            editorialContent: { ...ec, sections: next },
                                          });
                                        }}
                                        placeholder="e.g. A well-marketed Instagram can:"
                                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs text-gray-700 outline-none focus:bg-white"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-[11px] font-bold text-gray-600 mb-1">
                                        Bullet Points (one per line, optional)
                                      </label>
                                      <textarea
                                        rows={3}
                                        value={(sec.bullets || []).join("\n")}
                                        onChange={(e) => {
                                          const ec = editingService.editorialContent!;
                                          const next = [...ec.sections];
                                          const rawVal = e.target.value;
                                          next[sIdx] = {
                                            ...sec,
                                            bullets: rawVal.length > 0 ? rawVal.split("\n") : undefined,
                                          };
                                          setEditingService({
                                            ...editingService,
                                            editorialContent: { ...ec, sections: next },
                                          });
                                        }}
                                        placeholder="One bullet per line..."
                                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs text-gray-700 outline-none focus:bg-white"
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Benefits Bullets List */}
                      <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="font-bold text-navy text-xs uppercase tracking-wider">
                            Key Service Benefits ({editingService.benefits?.length || 0})
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const list = [...(editingService.benefits || []), "New Benefit Feature"];
                              setEditingService({ ...editingService, benefits: list });
                            }}
                            className="text-[#2271b1] font-bold text-xs hover:underline cursor-pointer"
                          >
                            + Add Benefit
                          </button>
                        </div>
                        <div className="space-y-2">
                          {(editingService.benefits || []).map((ben, bIdx) => (
                            <div key={bIdx} className="flex gap-2 items-center">
                              <input
                                type="text"
                                value={ben}
                                onChange={(e) => {
                                  const list = [...editingService.benefits];
                                  list[bIdx] = e.target.value;
                                  setEditingService({ ...editingService, benefits: list });
                                }}
                                className="flex-1 bg-white border border-gray-300 rounded p-2 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const list = editingService.benefits.filter((_, i) => i !== bIdx);
                                  setEditingService({ ...editingService, benefits: list });
                                }}
                                className="p-1 text-gray-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* FAQ Section */}
                      <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <label className="font-bold text-navy text-xs uppercase tracking-wider">
                            Service FAQs ({editingService.faq?.length || 0} Questions)
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const list = [...(editingService.faq || []), { q: "New Question?", a: "Detailed answer..." }];
                              setEditingService({ ...editingService, faq: list });
                            }}
                            className="text-[#2271b1] font-bold text-xs hover:underline cursor-pointer"
                          >
                            + Add FAQ Question
                          </button>
                        </div>
                        <div className="space-y-3">
                          {(editingService.faq || []).map((faqItem, fIdx) => (
                            <div key={fIdx} className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <input
                                  type="text"
                                  value={faqItem.q}
                                  placeholder="Question"
                                  onChange={(e) => {
                                    const list = [...editingService.faq];
                                    list[fIdx] = { ...faqItem, q: e.target.value };
                                    setEditingService({ ...editingService, faq: list });
                                  }}
                                  className="flex-1 font-bold text-navy border-b border-gray-200 pb-1 outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const list = editingService.faq.filter((_, i) => i !== fIdx);
                                    setEditingService({ ...editingService, faq: list });
                                  }}
                                  className="text-gray-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <textarea
                                rows={2}
                                value={faqItem.a}
                                placeholder="Answer"
                                onChange={(e) => {
                                  const list = [...editingService.faq];
                                  list[fIdx] = { ...faqItem, a: e.target.value };
                                  setEditingService({ ...editingService, faq: list });
                                }}
                                className="w-full text-xs text-gray-700 outline-none"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right 4 cols: Image with Dimensions, Alt Tag & Category */}
                    <div className="lg:col-span-4 space-y-6">
                      <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
                        <h4 className="font-bold text-navy text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
                          Service Visual &amp; Alt Tag
                        </h4>

                        <div>
                          <label className="block text-gray-600 font-bold mb-1">Category</label>
                          <input
                            type="text"
                            value={editingService.category}
                            onChange={(e) => setEditingService({ ...editingService, category: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded p-2 font-bold text-navy outline-none"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-gray-600 font-bold">Featured Image URL</label>
                            <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">
                              1200 x 675 px
                            </span>
                          </div>
                          <input
                            type="text"
                            value={editingService.img}
                            onChange={(e) => setEditingService({ ...editingService, img: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded p-2 font-mono text-[11px] outline-none"
                          />
                          {editingService.img && (
                            <div className="mt-2 aspect-video rounded-lg overflow-hidden bg-navy border border-gray-200">
                              <img src={editingService.img} alt={editingService.title} className="w-full h-full object-cover" />
                            </div>
                          )}
                        </div>

                        {/* Image Alt Tag field */}
                        <div>
                          <label className="block text-gray-600 font-bold mb-1">
                            Image Alt Tag (SEO &amp; Accessibility)
                          </label>
                          <input
                            type="text"
                            value={(editingService as any).imgAlt || `${editingService.title} - Beyond Book Publishing`}
                            onChange={(e) => setEditingService({ ...editingService, imgAlt: e.target.value } as any)}
                            placeholder="e.g. Professional Ghostwriting Services by Beyond Book Publishing"
                            className="w-full bg-white border border-gray-300 rounded p-2 text-xs outline-none"
                          />
                          <p className="text-[10px] text-gray-400 mt-1">
                            Crucial for Google Image search rankings and screen readers.
                          </p>
                        </div>
                      </div>

                      {/* Service Page SEO Meta & Structured Data Schema Box */}
                      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 shadow-xs">
                        <h4 className="font-bold text-navy text-xs uppercase tracking-wider border-b border-gray-200 pb-2 flex items-center justify-between">
                          <span>Service SEO &amp; Schema.org</span>
                          <span className="text-[10px] bg-green-100 text-green-800 font-bold px-1.5 py-0.5 rounded">
                            Rich Snippet
                          </span>
                        </h4>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">
                            Page Meta Title (&lt;title&gt;)
                          </label>
                          <input
                            type="text"
                            value={editingService.metaTitle || ""}
                            onChange={(e) => setEditingService({ ...editingService, metaTitle: e.target.value })}
                            placeholder={`${editingService.title} | Beyond Book Publishing`}
                            className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-xs outline-none focus:border-[#2271b1]"
                          />
                          <p className="text-[10px] text-gray-400 mt-1">
                            Recommended 50 - 60 chars. Appears as Google search title.
                          </p>
                        </div>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">
                            Meta Description
                          </label>
                          <textarea
                            rows={3}
                            value={editingService.metaDesc || ""}
                            onChange={(e) => setEditingService({ ...editingService, metaDesc: e.target.value })}
                            placeholder={`${editingService.title} - ${editingService.tagline} Professional publishing services.`}
                            className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-xs outline-none leading-relaxed focus:border-[#2271b1]"
                          />
                          <p className="text-[10px] text-gray-400 mt-1">
                            Recommended 130 - 160 chars. Google search snippet description.
                          </p>
                        </div>

                        <div>
                          <label className="block text-gray-700 font-bold mb-1">
                            Target Focus Keywords
                          </label>
                          <input
                            type="text"
                            value={editingService.focusKeywords || ""}
                            onChange={(e) => setEditingService({ ...editingService, focusKeywords: e.target.value })}
                            placeholder="e.g. ghostwriting, book writing, hire ghostwriter"
                            className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-xs outline-none"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-gray-700 font-bold">
                              Custom Schema.org JSON-LD
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const autoSchema = JSON.stringify({
                                  "@context": "https://schema.org",
                                  "@type": "Service",
                                  "name": `${editingService.title} - Beyond Book Publishing`,
                                  "serviceType": editingService.title,
                                  "provider": {
                                    "@type": "Organization",
                                    "name": "Beyond Book Publishing",
                                    "url": "https://beyondbookpublishing.com"
                                  },
                                  "description": editingService.description || editingService.tagline,
                                  "areaServed": "Global",
                                  "offers": {
                                    "@type": "Offer",
                                    "price": "0",
                                    "priceCurrency": "USD",
                                    "description": "Free publishing quotation and author consultation"
                                  }
                                }, null, 2);
                                setEditingService({ ...editingService, schemaMarkup: autoSchema });
                              }}
                              className="text-[11px] text-[#2271b1] hover:underline font-bold cursor-pointer"
                            >
                              Auto-Fill Schema
                            </button>
                          </div>
                          <textarea
                            rows={5}
                            value={editingService.schemaMarkup || ""}
                            onChange={(e) => setEditingService({ ...editingService, schemaMarkup: e.target.value })}
                            placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "Service", ...\n}`}
                            className="w-full bg-gray-900 text-green-400 font-mono text-[11px] rounded p-2.5 outline-none"
                          />
                          <p className="text-[10px] text-gray-400 mt-1">
                            Injected into &lt;head&gt; as structured data for Google Rich Results.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Services List Grid with Search */
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                    <div>
                      <h1 className="text-2xl font-serif font-black text-navy">
                        Publishing Services Catalog (15 Individual Pages)
                      </h1>
                      <p className="text-gray-500 text-xs mt-1">
                        Click &ldquo;Edit Page Details&rdquo; on any service to customize its benefits, process, FAQs, image, and alt tags.
                      </p>
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder="Search 15 services..."
                        className="bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-navy outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {allServicesList
                      .filter(
                        (svc) =>
                          !serviceSearch ||
                          svc.title.toLowerCase().includes(serviceSearch.toLowerCase()) ||
                          svc.category.toLowerCase().includes(serviceSearch.toLowerCase())
                      )
                      .map((svc, idx) => (
                        <div
                          key={svc.slug || idx}
                          className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 space-y-4 hover:border-[#2271b1] transition-all flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-gold uppercase tracking-wider bg-navy px-2 py-0.5 rounded">
                                {svc.category}
                              </span>
                              <Link
                                href={`/services/${svc.slug}`}
                                target="_blank"
                                className="text-gray-400 hover:text-navy text-xs flex items-center gap-1"
                              >
                                <span>Live</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            </div>

                            <div className="aspect-video rounded-lg overflow-hidden bg-navy relative border border-gray-200">
                              <img src={svc.img} alt={svc.title} className="w-full h-full object-cover" />
                            </div>

                            <div>
                              <h3 className="font-serif font-bold text-navy text-base leading-snug">{svc.title}</h3>
                              <p className="text-gray-500 text-xs line-clamp-2 mt-1">{svc.tagline}</p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-[11px] text-gray-400 font-mono">/services/{svc.slug}</span>
                            <button
                              onClick={() => setEditingService({ ...svc })}
                              className="bg-[#2271b1] hover:bg-[#135e96] text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer"
                            >
                              Edit Page Details
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: HEADER, LOGO & FAVICON ================= */}
          {activeTab === "header_branding" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Header Navigation, Logo &amp; Favicon</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Upload custom brand logo, change browser favicon icon, edit phone number and navigation bar links.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveAll()}
                  className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Header &amp; Logo</span>
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6 text-xs">
                {/* Logo Customization Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <h3 className="font-serif font-bold text-navy text-base">Website Brand Logo</h3>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">
                      Recommended: 512 x 512 px or SVG
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Custom Logo Image URL (PNG/SVG)</label>
                    <input
                      type="text"
                      value={formData.logo_image_url || ""}
                      onChange={(e) => updateField("logo_image_url", e.target.value)}
                      placeholder="Paste image URL here, or leave empty to use text logo..."
                      className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-mono outline-none"
                    />
                  </div>

                  {formData.logo_image_url && (
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex items-center gap-4">
                      <img
                        src={formData.logo_image_url}
                        alt={formData.logo_img_alt || "Logo preview"}
                        className="h-12 w-auto object-contain"
                      />
                      <span className="text-gray-500 text-[11px]">Live Logo Preview</span>
                    </div>
                  )}

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Logo Image Alt Tag</label>
                    <input
                      type="text"
                      value={formData.logo_img_alt || "Beyond Book Publishing Premium Logo"}
                      onChange={(e) => updateField("logo_img_alt", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Brand Name Text</label>
                      <input
                        type="text"
                        value={formData.logo_text || "Beyond Book"}
                        onChange={(e) => updateField("logo_text", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Brand Subtitle Text</label>
                      <input
                        type="text"
                        value={formData.logo_subtext || "Publishing"}
                        onChange={(e) => updateField("logo_subtext", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Browser Favicon Customization Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <h3 className="font-serif font-bold text-navy text-base">Browser Favicon Icon</h3>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">
                      Recommended: 32 x 32 or 64 x 64 px (.ico / .png)
                    </span>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Favicon URL</label>
                    <input
                      type="text"
                      value={formData.favicon_url || "/favicon.ico"}
                      onChange={(e) => updateField("favicon_url", e.target.value)}
                      placeholder="/favicon.ico or custom image URL"
                      className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-mono outline-none"
                    />
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 flex items-center gap-3">
                    <img
                      src={formData.favicon_url || "/favicon.ico"}
                      alt="Favicon"
                      className="w-8 h-8 rounded border border-gray-300 object-contain p-0.5 bg-white shadow-xs"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/favicon.ico";
                      }}
                    />
                    <div>
                      <p className="font-bold text-navy">Browser Tab Icon Preview</p>
                      <p className="text-gray-400 text-[11px]">This icon appears in the browser tab beside the page title.</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 space-y-4">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Header Top Call-To-Action Button Text</label>
                      <input
                        type="text"
                        value={formData.header_cta_text || "Contact With Our Expert"}
                        onChange={(e) => updateField("header_cta_text", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none font-bold text-navy text-xs"
                      />
                    </div>

                    {/* Header Phone Number Settings */}
                    <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-200/70 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="block font-bold text-navy text-xs">Show Phone Number in Header</label>
                          <p className="text-[11px] text-gray-500">Enable or disable the click-to-call phone number across desktop and mobile headers.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.header_show_phone !== false}
                            onChange={(e) => updateField("header_show_phone", e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#2271b1]"></div>
                        </label>
                      </div>

                      <div>
                        <label className="block font-bold text-gray-700 mb-1 text-xs">Top Header Contact Email</label>
                        <input
                          type="email"
                          value={formData.contact_email || "info@beyondbookpublishing.com"}
                          onChange={(e) => updateField("contact_email", e.target.value)}
                          placeholder="e.g. info@beyondbookpublishing.com"
                          className="w-full bg-white border border-gray-300 rounded p-2 outline-none font-bold text-navy text-xs mb-3"
                        />
                        <label className="block font-bold text-gray-700 mb-1 text-xs">Header Phone Number</label>
                        <input
                          type="text"
                          value={formData.header_phone || ""}
                          onChange={(e) => updateField("header_phone", e.target.value)}
                          placeholder="e.g. +1 (800) 555-0199"
                          className="w-full bg-white border border-gray-300 rounded p-2 outline-none font-bold text-navy text-xs"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">
                          Both email and phone display prominently in the top bar across the entire site.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= INTERACTIVE NAVIGATION MENU BUILDER ================= */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
                  <div>
                    <h3 className="font-serif font-bold text-navy text-base">Header Navigation Menu Links</h3>
                    <p className="text-gray-500 text-xs mt-0.5">
                      Customize, reorder, add, or delete the menu navigation links displayed in your website header.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const defaultLinks = [
                        { label: "Home", href: "/" },
                        { label: "About Us", href: "/about" },
                        { label: "Services", href: "/services" },
                        { label: "Portfolio", href: "/portfolio" },
                        { label: "Pricing", href: "/pricing" },
                        { label: "FAQ", href: "/faq" },
                        { label: "Contact", href: "/contact" },
                      ];
                      updateField("nav_links", defaultLinks);
                    }}
                    className="text-xs text-gray-500 hover:text-navy font-bold flex items-center gap-1 cursor-pointer bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset Standard Navigation</span>
                  </button>
                </div>

                {/* Current Links List */}
                <div className="space-y-3">
                  {(formData.nav_links || []).map((link, lIdx) => (
                    <div
                      key={lIdx}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-200 hover:border-[#2271b1] transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-navy text-gold text-xs font-bold flex items-center justify-center flex-shrink-0">
                          {lIdx + 1}
                        </span>
                        <span className="text-[11px] font-bold text-gray-400 sm:hidden">Item #{lIdx + 1}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 text-xs">
                        <div>
                          <label className="text-[10px] text-gray-500 font-bold block mb-1">Menu Label</label>
                          <input
                            type="text"
                            value={link.label}
                            onChange={(e) => {
                              const list = [...(formData.nav_links || [])];
                              list[lIdx] = { ...list[lIdx], label: e.target.value };
                              updateField("nav_links", list);
                            }}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2 font-bold text-navy outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-gray-500 font-bold block mb-1">Destination URL</label>
                          <input
                            type="text"
                            value={link.href}
                            onChange={(e) => {
                              const list = [...(formData.nav_links || [])];
                              list[lIdx] = { ...list[lIdx], href: e.target.value };
                              updateField("nav_links", list);
                            }}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2 font-mono text-gray-700 outline-none"
                          />
                        </div>
                      </div>

                      {/* Reorder and Delete Controls */}
                      <div className="flex items-center gap-1.5 self-end sm:self-center pt-2 sm:pt-0">
                        <button
                          type="button"
                          disabled={lIdx === 0}
                          onClick={() => {
                            if (lIdx === 0) return;
                            const list = [...(formData.nav_links || [])];
                            const temp = list[lIdx - 1];
                            list[lIdx - 1] = list[lIdx];
                            list[lIdx] = temp;
                            updateField("nav_links", list);
                          }}
                          className="p-1.5 text-gray-500 hover:text-navy disabled:opacity-25 rounded bg-white border border-gray-200 cursor-pointer"
                          title="Move Link Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={lIdx === (formData.nav_links || []).length - 1}
                          onClick={() => {
                            const list = [...(formData.nav_links || [])];
                            if (lIdx >= list.length - 1) return;
                            const temp = list[lIdx + 1];
                            list[lIdx + 1] = list[lIdx];
                            list[lIdx] = temp;
                            updateField("nav_links", list);
                          }}
                          className="p-1.5 text-gray-500 hover:text-navy disabled:opacity-25 rounded bg-white border border-gray-200 cursor-pointer"
                          title="Move Link Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const list = (formData.nav_links || []).filter((_, i) => i !== lIdx);
                            updateField("nav_links", list);
                          }}
                          className="p-1.5 text-red-500 hover:text-red-700 rounded bg-white border border-gray-200 cursor-pointer ml-1"
                          title="Remove Menu Link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add New Link Card */}
                <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-200 space-y-3 text-xs">
                  <h4 className="font-bold text-navy uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-[#2271b1]" />
                    <span>Add New Navigation Menu Link</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] text-gray-600 font-semibold block mb-1">New Link Title / Label</label>
                      <input
                        type="text"
                        value={newMenuLabel}
                        onChange={(e) => setNewMenuLabel(e.target.value)}
                        placeholder="e.g. Free Consultation, Awards, Our Process"
                        className="w-full bg-white border border-gray-300 rounded-lg p-2 outline-none focus:border-[#2271b1]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-600 font-semibold block mb-1">Destination URL (href)</label>
                      <input
                        type="text"
                        value={newMenuHref}
                        onChange={(e) => setNewMenuHref(e.target.value)}
                        placeholder="e.g. /contact, /about/awards, /pricing/combo"
                        className="w-full bg-white border border-gray-300 rounded-lg p-2 font-mono outline-none focus:border-[#2271b1]"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newMenuLabel.trim() || !newMenuHref.trim()) {
                        alert("Please specify both link title and URL destination.");
                        return;
                      }
                      const list = [...(formData.nav_links || []), { label: newMenuLabel.trim(), href: newMenuHref.trim() }];
                      updateField("nav_links", list);
                      setNewMenuLabel("");
                      setNewMenuHref("");
                    }}
                    className="bg-[#2271b1] hover:bg-[#135e96] text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Header Menu</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: WORDPRESS PAGES, VISUAL BUILDER & CORE PAGE CONTENT ================= */}
          {activeTab === "pages" && (() => {
            const coreDirectory = [
              { id: "home", title: "Homepage", path: "/", typeLabel: "Core Page", seoId: "home", extraKey: "home" },
              { id: "about", title: "About Us", path: "/about", typeLabel: "Core Page", seoId: "about", extraKey: "about" },
              { id: "services", title: "Services Catalog Hub", path: "/services", typeLabel: "Core Page", seoId: "services", extraKey: "services" },
              { id: "portfolio", title: "Portfolio Gallery", path: "/portfolio", typeLabel: "Core Page", seoId: "portfolio", extraKey: "portfolio" },
              { id: "pricing", title: "Pricing & Investment", path: "/pricing", typeLabel: "Core Page", seoId: "pricing", extraKey: "pricing" },
              { id: "faq", title: "FAQ & Book Portfolio", path: "/faq", typeLabel: "Core Page", seoId: "faq", extraKey: "faq" },
              { id: "contact", title: "Contact & Consultation", path: "/contact", typeLabel: "Core Page", seoId: "contact", extraKey: "contact" },
              { id: "policies", title: "Legal Policies (Privacy & Terms)", path: "/privacy-policy", typeLabel: "Legal Core", seoId: "home", extraKey: "policies" },
              { id: "blog", title: "Blog & Author Guides Hub", path: "/blog", typeLabel: (formData.blogs || []).length > 0 ? "Core Hub" : "301 -> Home", seoId: "blog", extraKey: "blog" },
            ];

            const renderVisualAddonBox = (pageKey: string, pageName: string, livePath: string) => {
              const currentHtml = formData.page_extra_sections?.[pageKey] || "";
              const hasContent = currentHtml.replace(/<[^>]+>/g, "").trim().length > 0 || /<img/i.test(currentHtml);
              return (
                <div className="bg-white rounded-xl border-2 border-[#2271b1]/25 p-6 shadow-xs space-y-4 mt-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-[#2271b1] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          WordPress Visual Block
                        </span>
                        <h4 className="font-serif font-bold text-navy text-base">
                          Additional Content Section — {pageName} ({livePath})
                        </h4>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Add custom headings, paragraphs, SEO text, callout boxes, images, or CTA banners to the existing <strong>{pageName}</strong> page without touching existing design. Leave empty to show nothing extra.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {hasContent && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Clear additional WordPress content on ${pageName}?`)) {
                              updatePageExtraSection(pageKey, "");
                            }
                          }}
                          className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-lg border border-red-200 cursor-pointer"
                        >
                          Clear Content
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSaveAll()}
                        className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Publish Section Live</span>
                      </button>
                    </div>
                  </div>
                  <VisualEditor
                    value={currentHtml}
                    onChange={(html) => updatePageExtraSection(pageKey, html)}
                    placeholder={`Add extra visual sections, FAQs, announcements, or SEO blocks to ${pageName}...`}
                    minHeight={280}
                  />
                </div>
              );
            };

            const customPages = formData.custom_pages || [];
            const customPublishedCount = customPages.filter((p) => p.status === "published").length;
            const customDraftCount = customPages.filter((p) => p.status === "draft").length;

            return (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Pages — WordPress Visual CMS</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Add new pages, delete pages (auto-301), or open any existing page in the WordPress Visual Editor to add or update content.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleOpenNewCustomPage}
                    className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Page</span>
                  </button>
                  <button
                    onClick={() => handleSaveAll()}
                    className="bg-navy hover:bg-navy-light text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save All Changes</span>
                  </button>
                </div>
              </div>

              {/* Sub-tabs for pages */}
              <div className="flex gap-2 border-b border-gray-200 pb-2 overflow-x-auto">
                {[
                  { id: "all", label: `All Pages (${coreDirectory.length + customPages.length})` },
                  { id: "custom", label: `Custom Builder (${customPages.length})` },
                  { id: "home", label: "Homepage" },
                  { id: "about", label: "About Us" },
                  { id: "services", label: "Services Catalog" },
                  { id: "portfolio", label: "Portfolio Page" },
                  { id: "pricing", label: "Pricing Page" },
                  { id: "faq", label: "FAQ & Portfolio" },
                  { id: "contact", label: "Contact Page" },
                  { id: "policies", label: "Legal Policies" },
                  { id: "blog", label: "Blog Hub" },
                  { id: "footer", label: "Footer Copy" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setPagesSubTab(tab.id as any);
                      if (tab.id !== "custom") setEditingCustomPage(null);
                    }}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      pagesSubTab === tab.id
                        ? "bg-[#2271b1] text-white shadow-xs"
                        : "bg-white hover:bg-gray-100 text-gray-600 border border-gray-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* ================= SUB-TAB: WORDPRESS ALL PAGES DIRECTORY ================= */}
              {pagesSubTab === "all" && (
                <div className="space-y-4">
                  {/* WordPress Status Bar + Search */}
                  <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {[
                        { id: "all", label: `All (${coreDirectory.length + customPages.length})` },
                        { id: "core", label: `Core Pages (${coreDirectory.length})` },
                        { id: "published", label: `Published Custom (${customPublishedCount})` },
                        { id: "draft", label: `Drafts (${customDraftCount})` },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setPagesStatusFilter(f.id as any)}
                          className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                            pagesStatusFilter === f.id
                              ? "bg-navy text-white"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <div className="relative md:w-72">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={pagesSearch}
                        onChange={(e) => setPagesSearch(e.target.value)}
                        placeholder="Search pages by title or /slug..."
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-navy outline-none focus:border-[#2271b1]"
                      />
                    </div>
                  </div>

                  {/* Unified WordPress Pages Table */}
                  <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 text-gray-600 font-bold border-b border-gray-200 uppercase text-[11px]">
                          <tr>
                            <th className="p-3.5">Page Title &amp; Quick Actions</th>
                            <th className="p-3.5">URL Permalink</th>
                            <th className="p-3.5">Type &amp; Visual Blocks</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {/* Custom Pages first (WordPress style newest/custom pages) */}
                          {(pagesStatusFilter === "all" || pagesStatusFilter === "published" || pagesStatusFilter === "draft") &&
                            customPages
                              .filter((p) => {
                                if (pagesStatusFilter === "published" && p.status !== "published") return false;
                                if (pagesStatusFilter === "draft" && p.status !== "draft") return false;
                                if (
                                  pagesSearch &&
                                  !p.title.toLowerCase().includes(pagesSearch.toLowerCase()) &&
                                  !p.slug.toLowerCase().includes(pagesSearch.toLowerCase())
                                ) {
                                  return false;
                                }
                                return true;
                              })
                              .map((page) => (
                                <tr key={page.id} className="group hover:bg-blue-50/40 transition-colors">
                                  <td className="p-3.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingCustomPage({ ...page });
                                        setIsCreatingCustomPage(false);
                                        setPreviewCustomPageMode(false);
                                        setPagesSubTab("custom");
                                      }}
                                      className="font-bold text-navy hover:text-[#2271b1] text-sm text-left cursor-pointer"
                                    >
                                      {page.title}
                                    </button>
                                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-gray-500">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingCustomPage({ ...page });
                                          setIsCreatingCustomPage(false);
                                          setPreviewCustomPageMode(false);
                                          setPagesSubTab("custom");
                                        }}
                                        className="text-[#2271b1] hover:underline font-semibold cursor-pointer"
                                      >
                                        Edit in Visual Editor
                                      </button>
                                      <span>|</span>
                                      <button
                                        type="button"
                                        onClick={() => handleDuplicateCustomPage(page)}
                                        className="hover:text-navy cursor-pointer"
                                      >
                                        Duplicate
                                      </button>
                                      <span>|</span>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCustomPage(page.id)}
                                        className="text-red-600 hover:underline cursor-pointer"
                                      >
                                        Trash (301)
                                      </button>
                                    </div>
                                  </td>
                                  <td className="p-3.5 font-mono text-[#2271b1]">
                                    <a href={`/${page.slug}`} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                                      <span>/{page.slug}</span>
                                      <ExternalLink className="w-3 h-3 text-gray-400" />
                                    </a>
                                  </td>
                                  <td className="p-3.5">
                                    <span className="bg-blue-100 text-[#2271b1] font-bold px-2 py-0.5 rounded text-[10px]">
                                      Custom Page
                                    </span>
                                  </td>
                                  <td className="p-3.5">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      page.status === "published"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}>
                                      {page.status === "published" ? "Published" : "Draft"}
                                    </span>
                                  </td>
                                  <td className="p-3.5 text-right whitespace-nowrap">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingCustomPage({ ...page });
                                          setIsCreatingCustomPage(false);
                                          setPreviewCustomPageMode(false);
                                          setPagesSubTab("custom");
                                        }}
                                        className="px-2.5 py-1 bg-[#2271b1] text-white font-bold rounded hover:bg-[#135e96] cursor-pointer"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSeoActivePage(`custom:${page.slug}`);
                                          setActiveTab("seo");
                                        }}
                                        className="px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 font-bold rounded hover:bg-amber-100 cursor-pointer"
                                      >
                                        SEO
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCustomPage(page.id)}
                                        className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                                        title="Delete Page & Create 301 Redirect"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}

                          {/* Core Website Pages */}
                          {(pagesStatusFilter === "all" || pagesStatusFilter === "core") &&
                            coreDirectory
                              .filter(
                                (c) =>
                                  !pagesSearch ||
                                  c.title.toLowerCase().includes(pagesSearch.toLowerCase()) ||
                                  c.path.toLowerCase().includes(pagesSearch.toLowerCase())
                              )
                              .map((cp) => {
                                const hasExtraHtml = Boolean(
                                  formData.page_extra_sections?.[cp.extraKey] &&
                                    (formData.page_extra_sections[cp.extraKey].replace(/<[^>]+>/g, "").trim().length > 0 ||
                                      /<img/i.test(formData.page_extra_sections[cp.extraKey]))
                                );
                                return (
                                  <tr key={cp.id} className="group hover:bg-gray-50 transition-colors">
                                    <td className="p-3.5">
                                      <button
                                        type="button"
                                        onClick={() => setPagesSubTab(cp.id as any)}
                                        className="font-bold text-navy hover:text-[#2271b1] text-sm text-left cursor-pointer"
                                      >
                                        {cp.title}
                                      </button>
                                      <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
                                        <button
                                          type="button"
                                          onClick={() => setPagesSubTab(cp.id as any)}
                                          className="text-[#2271b1] hover:underline font-semibold cursor-pointer"
                                        >
                                          Edit Page &amp; Add Visual Blocks
                                        </button>
                                        <span>|</span>
                                        <a href={cp.path} target="_blank" rel="noreferrer" className="hover:text-navy">
                                          View Live
                                        </a>
                                      </div>
                                    </td>
                                    <td className="p-3.5 font-mono text-gray-600">
                                      <a href={cp.path} target="_blank" rel="noreferrer" className="hover:text-[#2271b1] hover:underline flex items-center gap-1">
                                        <span>{cp.path}</span>
                                        <ExternalLink className="w-3 h-3 text-gray-400" />
                                      </a>
                                    </td>
                                    <td className="p-3.5">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="bg-gray-100 text-gray-700 font-bold px-2 py-0.5 rounded text-[10px]">
                                          {cp.typeLabel}
                                        </span>
                                        {hasExtraHtml && (
                                          <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
                                            + Visual Content
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="p-3.5">
                                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        Live Core
                                      </span>
                                    </td>
                                    <td className="p-3.5 text-right whitespace-nowrap">
                                      <div className="flex items-center justify-end gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => setPagesSubTab(cp.id as any)}
                                          className="px-2.5 py-1 bg-[#2271b1] text-white font-bold rounded hover:bg-[#135e96] cursor-pointer"
                                        >
                                          Edit Content
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setSeoActivePage(cp.seoId);
                                            setActiveTab("seo");
                                          }}
                                          className="px-2 py-1 bg-amber-50 text-amber-800 border border-amber-200 font-bold rounded hover:bg-amber-100 cursor-pointer"
                                        >
                                          SEO
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SUB-TAB: CUSTOM PAGES & NEW PAGE BUILDER ================= */}
              {pagesSubTab === "custom" && (
                <div className="space-y-6">
                  {editingCustomPage ? (
                    /* WordPress 2-Column Custom Page Editor View */
                    <div className="bg-white rounded-xl border border-gray-200 p-6 md:p-8 shadow-sm space-y-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs bg-gold/20 text-navy font-bold px-2.5 py-0.5 rounded-full">
                              {isCreatingCustomPage ? "WordPress New Page Builder" : "Editing Custom Page"}
                            </span>
                            <span className="text-gray-400 text-xs">·</span>
                            <span className="text-xs font-mono text-gray-500">
                              /{editingCustomPage.slug || "custom-slug"}
                            </span>
                          </div>
                          <h2 className="text-2xl font-serif font-black text-navy mt-1">
                            {editingCustomPage.title || "Untitled Custom Page"}
                          </h2>
                        </div>
                        <div className="flex items-center gap-2">
                          {!isCreatingCustomPage && editingCustomPage.slug && (
                            <a
                              href={`/${editingCustomPage.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-2 text-xs font-bold bg-gray-100 hover:bg-gray-200 text-navy rounded-lg flex items-center gap-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>View Page</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCustomPage(null);
                              setIsCreatingCustomPage(false);
                              setPreviewCustomPageMode(false);
                            }}
                            className="px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                          >
                            ← Back to Pages
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveCustomPage}
                            className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-5 py-2.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                          >
                            <Save className="w-4 h-4" />
                            <span>Save &amp; Publish Page</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Left 8 Cols: Main Page Content + Visual Editor */}
                        <div className="lg:col-span-8 space-y-5 text-xs">
                          <div>
                            <label className="block font-bold text-gray-700 mb-1 text-xs">
                              Page Title (H1) <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={editingCustomPage.title}
                              onChange={(e) => {
                                const newTitle = e.target.value;
                                setEditingCustomPage((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        title: newTitle,
                                        slug: isCreatingCustomPage && !prev.slug ? slugifyHeading(newTitle) : prev.slug,
                                      }
                                    : null
                                );
                              }}
                              placeholder="e.g. Author Fellowship & Publishing Grants"
                              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 font-serif font-bold text-base text-navy outline-none focus:border-[#2271b1]"
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block font-bold text-gray-700 mb-1 text-xs">
                                Permalink / URL Slug <span className="text-red-500">*</span>
                              </label>
                              <div className="flex items-center bg-gray-50 border border-gray-300 rounded-lg overflow-hidden focus-within:border-[#2271b1]">
                                <span className="px-2.5 text-gray-400 font-mono text-[11px] bg-gray-100 border-r border-gray-300">/</span>
                                <input
                                  type="text"
                                  value={editingCustomPage.slug}
                                  onChange={(e) =>
                                    setEditingCustomPage((prev) =>
                                      prev ? { ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") } : null
                                    )
                                  }
                                  placeholder="author-fellowship"
                                  className="w-full p-2.5 font-mono text-xs bg-transparent outline-none text-navy"
                                />
                              </div>
                              <p className="text-[10px] text-gray-400 mt-1">
                                Live URL: https://beyondbookpublishing.com/{editingCustomPage.slug || "slug"}
                              </p>
                            </div>

                            <div>
                              <label className="block font-bold text-gray-700 mb-1 text-xs">Hero Section Headline (Optional)</label>
                              <input
                                type="text"
                                value={editingCustomPage.heroHeadline || ""}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) => (prev ? { ...prev, heroHeadline: e.target.value } : null))
                                }
                                placeholder="Override banner H1 headline"
                                className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-semibold text-navy outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block font-bold text-gray-700 mb-1 text-xs">Hero Subheadline / Brief Tagline</label>
                            <input
                              type="text"
                              value={editingCustomPage.heroSubheadline || ""}
                              onChange={(e) =>
                                setEditingCustomPage((prev) => (prev ? { ...prev, heroSubheadline: e.target.value } : null))
                              }
                              placeholder="Short tagline shown under the hero banner heading..."
                              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-gray-600 outline-none"
                            />
                          </div>

                          {/* WordPress Visual Editor */}
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <label className="block font-bold text-navy text-xs uppercase tracking-wider">
                                Page Body Content (WordPress Visual Editor) <span className="text-red-500">*</span>
                              </label>
                              <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                                <button
                                  type="button"
                                  onClick={() => setPreviewCustomPageMode(false)}
                                  className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                                    !previewCustomPageMode ? "bg-[#2271b1] text-white" : "text-gray-600 hover:bg-gray-200"
                                  }`}
                                >
                                  Visual / HTML Editor
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPreviewCustomPageMode(true)}
                                  className={`px-3 py-1 rounded text-xs font-bold cursor-pointer ${
                                    previewCustomPageMode ? "bg-[#2271b1] text-white" : "text-gray-600 hover:bg-gray-200"
                                  }`}
                                >
                                  Live Page Preview
                                </button>
                              </div>
                            </div>

                            {!previewCustomPageMode ? (
                              <VisualEditor
                                value={editingCustomPage.content}
                                onChange={(html) =>
                                  setEditingCustomPage((prev) => (prev ? { ...prev, content: html } : null))
                                }
                                placeholder="Design your page visually with headings, lists, links, images, Callout Boxes & CTA Banners..."
                                minHeight={400}
                              />
                            ) : (
                              <div className="p-6 bg-white border border-gray-300 rounded-xl min-h-[400px]">
                                <ArticleRenderer content={editingCustomPage.content} />
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="block font-bold text-gray-700 mb-1 text-xs">Page Excerpt / Summary Box</label>
                            <textarea
                              rows={2}
                              value={editingCustomPage.excerpt || ""}
                              onChange={(e) =>
                                setEditingCustomPage((prev) => (prev ? { ...prev, excerpt: e.target.value } : null))
                              }
                              placeholder="Short highlighted summary displayed at the top of the page."
                              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs text-gray-700 outline-none"
                            />
                          </div>
                        </div>

                        {/* Right 4 Cols: WordPress Publish Box, Nav Attributes & SEO */}
                        <div className="lg:col-span-4 space-y-5">
                          {/* WordPress Publish Meta Box */}
                          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3 text-xs">
                            <h4 className="font-bold text-navy uppercase tracking-wider border-b border-gray-200 pb-2">
                              Publish Settings
                            </h4>
                            <div>
                              <label className="block font-bold text-gray-700 mb-1">Visibility Status</label>
                              <select
                                value={editingCustomPage.status}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) => (prev ? { ...prev, status: e.target.value as any } : null))
                                }
                                className="w-full bg-white border border-gray-300 rounded p-2 font-bold text-navy outline-none"
                              >
                                <option value="published">Published (Live &amp; Sitemap)</option>
                                <option value="draft">Draft (Hidden 404)</option>
                              </select>
                            </div>
                            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                              <input
                                type="checkbox"
                                checked={editingCustomPage.showInHeaderNav || false}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) =>
                                    prev ? { ...prev, showInHeaderNav: e.target.checked } : null
                                  )
                                }
                                className="mt-0.5 rounded text-[#2271b1]"
                              />
                              <span className="text-xs text-gray-700 leading-snug">
                                <strong>Add to Header Navigation Menu</strong>
                                <span className="block text-[11px] text-gray-400">Adds this page link to top navbar automatically.</span>
                              </span>
                            </label>
                            <div className="pt-2 space-y-2">
                              <button
                                type="button"
                                onClick={handleSaveCustomPage}
                                className="w-full bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                              >
                                <Save className="w-4 h-4" />
                                <span>{isCreatingCustomPage ? "Publish Page" : "Update Page"}</span>
                              </button>
                              {!isCreatingCustomPage && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCustomPage(editingCustomPage.id)}
                                  className="w-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Delete Page (Auto 301 Redirect)</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* SEO & Meta Suite Card */}
                          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 space-y-3">
                            <h4 className="font-bold text-navy text-xs uppercase tracking-wider flex items-center gap-1.5">
                              <Search className="w-3.5 h-3.5 text-gold" />
                              <span>Page SEO &amp; Meta Tags</span>
                            </h4>

                            <div>
                              <label className="block font-bold text-gray-700 mb-1 text-[11px]">Meta SEO Title</label>
                              <input
                                type="text"
                                value={editingCustomPage.metaTitle || ""}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) => (prev ? { ...prev, metaTitle: e.target.value } : null))
                                }
                                placeholder={`${editingCustomPage.title || "Page Title"} | Beyond Book Publishing`}
                                className="w-full bg-white border border-gray-300 rounded p-2 text-xs text-navy outline-none"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-gray-700 mb-1 text-[11px]">Meta Description</label>
                              <textarea
                                rows={3}
                                value={editingCustomPage.metaDesc || ""}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) => (prev ? { ...prev, metaDesc: e.target.value } : null))
                                }
                                placeholder="150-160 characters search engine summary snippet..."
                                className="w-full bg-white border border-gray-300 rounded p-2 text-xs text-gray-700 outline-none"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-gray-700 mb-1 text-[11px]">Focus Keywords</label>
                              <input
                                type="text"
                                value={editingCustomPage.focusKeywords || ""}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) =>
                                    prev ? { ...prev, focusKeywords: e.target.value } : null
                                  )
                                }
                                placeholder="publishing grants, book awards, authors"
                                className="w-full bg-white border border-gray-300 rounded p-2 text-xs text-navy outline-none"
                              />
                            </div>

                            <div>
                              <label className="block font-bold text-gray-700 mb-1 text-[11px]">Custom Schema.org JSON</label>
                              <textarea
                                rows={4}
                                value={editingCustomPage.schemaMarkup || ""}
                                onChange={(e) =>
                                  setEditingCustomPage((prev) => (prev ? { ...prev, schemaMarkup: e.target.value } : null))
                                }
                                placeholder='{"@context":"https://schema.org","@type":"WebPage",...}'
                                className="w-full bg-white border border-gray-300 rounded p-2 text-[10px] font-mono text-gray-700 outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Custom Pages List View */
                    <div className="space-y-6">
                      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="font-serif font-bold text-navy text-base">Custom Pages Created</h3>
                          <p className="text-gray-500 text-xs mt-0.5">
                            {customPages.length} custom page(s) in your CMS. Create new landing pages or edit existing ones with WordPress Visual Editor.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="relative sm:w-64">
                            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={customPageSearch}
                              onChange={(e) => setCustomPageSearch(e.target.value)}
                              placeholder="Search custom pages..."
                              className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-navy outline-none focus:border-[#2271b1]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleOpenNewCustomPage}
                            className="bg-[#2271b1] hover:bg-[#135e96] text-white font-bold text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add New Page</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                        {customPages.length === 0 ? (
                          <div className="p-12 text-center space-y-3">
                            <div className="w-12 h-12 bg-blue-50 text-[#2271b1] rounded-full flex items-center justify-center mx-auto">
                              <FilePlus className="w-6 h-6" />
                            </div>
                            <h4 className="font-bold text-navy text-sm">No Custom Pages Added Yet</h4>
                            <p className="text-gray-400 text-xs max-w-md mx-auto">
                              Need a new landing page, service promo, or author program page? Click "Add New Page" to build and publish one with the WordPress Visual Editor.
                            </p>
                            <button
                              type="button"
                              onClick={handleOpenNewCustomPage}
                              className="inline-flex items-center gap-1.5 bg-[#2271b1] text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-[#135e96] transition-colors cursor-pointer shadow-xs"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Create First Custom Page</span>
                            </button>
                          </div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200">
                                <tr>
                                  <th className="p-3.5">Page Title</th>
                                  <th className="p-3.5">URL Path</th>
                                  <th className="p-3.5">Status</th>
                                  <th className="p-3.5">Last Updated</th>
                                  <th className="p-3.5 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {customPages
                                  .filter(
                                    (p) =>
                                      !customPageSearch ||
                                      p.title.toLowerCase().includes(customPageSearch.toLowerCase()) ||
                                      p.slug.toLowerCase().includes(customPageSearch.toLowerCase())
                                  )
                                  .map((page) => (
                                    <tr key={page.id} className="hover:bg-gray-50/80 transition-colors">
                                      <td className="p-3.5 font-bold text-navy">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingCustomPage({ ...page });
                                            setIsCreatingCustomPage(false);
                                            setPreviewCustomPageMode(false);
                                          }}
                                          className="flex items-center gap-2 hover:text-[#2271b1] cursor-pointer text-left"
                                        >
                                          <FileText className="w-4 h-4 text-[#2271b1]" />
                                          <span>{page.title}</span>
                                        </button>
                                      </td>
                                      <td className="p-3.5 font-mono text-gray-600">
                                        <a
                                          href={`/${page.slug}`}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="text-[#2271b1] hover:underline flex items-center gap-1"
                                        >
                                          <span>/{page.slug}</span>
                                          <ExternalLink className="w-3 h-3 text-gray-400" />
                                        </a>
                                      </td>
                                      <td className="p-3.5">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                          page.status === "published"
                                            ? "bg-green-100 text-green-800"
                                            : "bg-yellow-100 text-yellow-800"
                                        }`}>
                                          {page.status === "published" ? "Published" : "Draft"}
                                        </span>
                                      </td>
                                      <td className="p-3.5 text-gray-400">
                                        {page.updatedAt ? new Date(page.updatedAt).toLocaleDateString() : "Recently"}
                                      </td>
                                      <td className="p-3.5 text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                          <a
                                            href={`/${page.slug}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="p-1.5 text-gray-500 hover:text-navy hover:bg-gray-100 rounded cursor-pointer"
                                            title="View Live Page"
                                          >
                                            <Eye className="w-4 h-4" />
                                          </a>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingCustomPage({ ...page });
                                              setIsCreatingCustomPage(false);
                                              setPreviewCustomPageMode(false);
                                            }}
                                            className="p-1.5 text-[#2271b1] hover:bg-blue-50 rounded cursor-pointer"
                                            title="Edit in Visual Editor"
                                          >
                                            <Edit3 className="w-4 h-4" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setSeoActivePage(`custom:${page.slug}`);
                                              setActiveTab("seo");
                                            }}
                                            className="px-2 py-1 text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 rounded border border-amber-200 cursor-pointer"
                                            title="Configure SEO & Schema"
                                          >
                                            SEO
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDuplicateCustomPage(page)}
                                            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded cursor-pointer"
                                            title="Duplicate Page"
                                          >
                                            <Copy className="w-4 h-4" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteCustomPage(page.id)}
                                            className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                                            title="Delete Page (Auto 301)"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Homepage Editor */}
              {pagesSubTab === "home" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <h3 className="font-serif font-bold text-navy text-lg border-b border-gray-200 pb-2">
                      Homepage Hero Section
                    </h3>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Hero Eyebrow Label</label>
                        <input
                          type="text"
                          value={formData.hero_eyebrow}
                          onChange={(e) => updateField("hero_eyebrow", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Main H1 Headline</label>
                        <input
                          type="text"
                          value={formData.hero_headline}
                          onChange={(e) => updateField("hero_headline", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-serif font-bold text-lg text-navy outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Hero Subtext Description</label>
                        <textarea
                          rows={4}
                          value={formData.hero_subtext}
                          onChange={(e) => updateField("hero_subtext", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none"
                        />
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">Rating Score Text</label>
                          <input
                            type="text"
                            value={formData.hero_ratingText}
                            onChange={(e) => updateField("hero_ratingText", e.target.value)}
                            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">Rating Review Count</label>
                          <input
                            type="text"
                            value={formData.hero_ratingCount}
                            onChange={(e) => updateField("hero_ratingCount", e.target.value)}
                            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("home", "Homepage", "/")}
                </div>
              )}

              {/* About Us Editor (100% synced with live /about page) */}
              {pagesSubTab === "about" && (() => {
                const aboutContent = formData.about_page_content || fallbackCMSData.about_page_content!;
                const updateAboutContent = (patch: Partial<NonNullable<CMSData["about_page_content"]>>) => {
                  const nextAbout = { ...aboutContent, ...patch };
                  setFormData((prev) => ({
                    ...prev,
                    about_page_content: nextAbout,
                    about_headline: nextAbout.overview_heading,
                    about_description: nextAbout.hero_subtext,
                    about_story_p1: nextAbout.overview_paragraphs[0] || prev.about_story_p1,
                    about_story_p2: nextAbout.overview_paragraphs[1] || prev.about_story_p2,
                  }));
                };

                return (
                  <div>
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
                        <div>
                          <h3 className="font-serif font-bold text-navy text-lg">
                            About Us Live Page Content (/about)
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Displays and updates every heading and paragraph live on the About Us page.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            href="/about"
                            target="_blank"
                            className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>View Live /about</span>
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleSaveAll()}
                            className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save About Us Live</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-5 text-xs">
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block font-bold text-gray-700 mb-1">Hero Eyebrow</label>
                            <input
                              type="text"
                              value={aboutContent.hero_eyebrow}
                              onChange={(e) => updateAboutContent({ hero_eyebrow: e.target.value })}
                              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-navy font-bold outline-none focus:bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block font-bold text-gray-700 mb-1">Hero Main H1 Heading</label>
                            <input
                              type="text"
                              value={aboutContent.hero_h1}
                              onChange={(e) => updateAboutContent({ hero_h1: e.target.value })}
                              className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-serif font-bold text-base text-navy outline-none focus:bg-white"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-bold text-gray-700 mb-1">Hero Lead Description</label>
                          <textarea
                            rows={3}
                            value={aboutContent.hero_subtext}
                            onChange={(e) => updateAboutContent({ hero_subtext: e.target.value })}
                            className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none focus:bg-white"
                          />
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                          <label className="block font-bold text-navy uppercase tracking-wider">
                            Section 1 — Overview &amp; Self-Publishing Model (H2)
                          </label>
                          <input
                            type="text"
                            value={aboutContent.overview_heading}
                            onChange={(e) => updateAboutContent({ overview_heading: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 font-serif font-bold text-navy outline-none"
                          />
                          <textarea
                            rows={6}
                            value={aboutContent.overview_paragraphs.join("\n\n")}
                            onChange={(e) =>
                              updateAboutContent({
                                overview_paragraphs: e.target.value.split("\n\n"),
                              })
                            }
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none"
                          />
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                          <label className="block font-bold text-navy uppercase tracking-wider">
                            Section 2 — How We Assist Authors (H2)
                          </label>
                          <input
                            type="text"
                            value={aboutContent.assist_heading}
                            onChange={(e) => updateAboutContent({ assist_heading: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 font-serif font-bold text-navy outline-none"
                          />
                          <textarea
                            rows={5}
                            value={aboutContent.assist_paragraphs.join("\n\n")}
                            onChange={(e) =>
                              updateAboutContent({
                                assist_paragraphs: e.target.value.split("\n\n"),
                              })
                            }
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none"
                          />
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                          <label className="block font-bold text-navy uppercase tracking-wider">
                            Section 3 — One-Stop Solution Under One Roof (H2)
                          </label>
                          <input
                            type="text"
                            value={aboutContent.onestop_heading}
                            onChange={(e) => updateAboutContent({ onestop_heading: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 font-serif font-bold text-navy outline-none"
                          />
                          <textarea
                            rows={6}
                            value={aboutContent.onestop_paragraphs.join("\n\n")}
                            onChange={(e) =>
                              updateAboutContent({
                                onestop_paragraphs: e.target.value.split("\n\n"),
                              })
                            }
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none"
                          />
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                          <label className="block font-bold text-navy uppercase tracking-wider">
                            Section 4 — Meeting Deadlines and Hidden Charges (H2)
                          </label>
                          <input
                            type="text"
                            value={aboutContent.transparency_heading}
                            onChange={(e) => updateAboutContent({ transparency_heading: e.target.value })}
                            className="w-full bg-white border border-gray-300 rounded-lg p-2.5 font-serif font-bold text-navy outline-none"
                          />
                          <textarea
                            rows={5}
                            value={aboutContent.transparency_paragraphs.join("\n\n")}
                            onChange={(e) =>
                              updateAboutContent({
                                transparency_paragraphs: e.target.value.split("\n\n"),
                              })
                            }
                            className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm text-gray-700 leading-relaxed outline-none"
                          />
                        </div>
                      </div>
                    </div>
                    {renderVisualAddonBox("about", "About Us", "/about")}
                  </div>
                );
              })()}

              {/* Contact Page Editor */}
              {pagesSubTab === "contact" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <h3 className="font-serif font-bold text-navy text-lg border-b border-gray-200 pb-2">
                      Contact Consultation Page (/contact)
                    </h3>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Contact Page H1 Headline</label>
                        <input
                          type="text"
                          value={formData.seo_contact_h1}
                          onChange={(e) => updateField("seo_contact_h1", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Sidebar Graphic URL</label>
                        <input
                          type="text"
                          value={formData.contact_sidebar_img}
                          onChange={(e) => updateField("contact_sidebar_img", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Sidebar Image Alt Tag</label>
                        <input
                          type="text"
                          value={formData.contact_sidebar_img_alt || "Writer notes and planner"}
                          onChange={(e) => updateField("contact_sidebar_img_alt", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("contact", "Contact Page", "/contact")}
                </div>
              )}

              {/* Services Catalog Page Editor */}
              {pagesSubTab === "services" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                      <h3 className="font-serif font-bold text-navy text-lg">
                        Services Catalog Main Page (/services)
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("services")}
                        className="text-xs text-[#2271b1] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Manage Individual Service Pages ({allServicesList.length}) →</span>
                      </button>
                    </div>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Services Page H1 Main Headline</label>
                        <input
                          type="text"
                          value={formData.seo_services_h1}
                          onChange={(e) => updateField("seo_services_h1", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Services Catalog Intro Description</label>
                        <textarea
                          rows={3}
                          value={formData.seo_services_desc}
                          onChange={(e) => updateField("seo_services_desc", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 outline-none leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Page Meta Title</label>
                        <input
                          type="text"
                          value={formData.seo_services_title}
                          onChange={(e) => updateField("seo_services_title", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("services", "Services Catalog", "/services")}
                </div>
              )}

              {/* Portfolio Page Editor */}
              {pagesSubTab === "portfolio" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                      <h3 className="font-serif font-bold text-navy text-lg">
                        Portfolio Showcase Page (/portfolio)
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("portfolio")}
                        className="text-xs text-[#2271b1] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Manage Portfolio Books Catalog ({formData.portfolioBooks?.length || 0}) →</span>
                      </button>
                    </div>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Portfolio Page H1 Headline</label>
                        <input
                          type="text"
                          value={formData.seo_portfolio_h1}
                          onChange={(e) => updateField("seo_portfolio_h1", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Portfolio Intro Subtitle / Description</label>
                        <textarea
                          rows={3}
                          value={formData.seo_portfolio_desc}
                          onChange={(e) => updateField("seo_portfolio_desc", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 outline-none leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Portfolio Meta Title</label>
                        <input
                          type="text"
                          value={formData.seo_portfolio_title}
                          onChange={(e) => updateField("seo_portfolio_title", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("portfolio", "Portfolio Gallery", "/portfolio")}
                </div>
              )}

              {/* Pricing Page Editor */}
              {pagesSubTab === "pricing" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                      <h3 className="font-serif font-bold text-navy text-lg">
                        Pricing &amp; Investment Page (/pricing)
                      </h3>
                      {adminRole === "full" && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("pricing")}
                          className="text-xs text-[#2271b1] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Tag className="w-3.5 h-3.5" />
                          <span>Edit Individual Pricing Packages →</span>
                        </button>
                      )}
                    </div>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Pricing Page H1 Headline</label>
                        <input
                          type="text"
                          value={formData.seo_pricing_h1}
                          onChange={(e) => updateField("seo_pricing_h1", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Pricing Guarantee Subtext &amp; Overview</label>
                        <textarea
                          rows={3}
                          value={formData.seo_pricing_desc}
                          onChange={(e) => updateField("seo_pricing_desc", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 outline-none leading-relaxed"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">Pricing Meta Title</label>
                        <input
                          type="text"
                          value={formData.seo_pricing_title}
                          onChange={(e) => updateField("seo_pricing_title", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("pricing", "Pricing Page", "/pricing")}
                </div>
              )}

              {/* FAQ & Portfolio Page Editor (Replaced stale Testimonials route) */}
              {pagesSubTab === "faq" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                      <h3 className="font-serif font-bold text-navy text-lg">
                        FAQ &amp; Published Book Portfolio Page (/faq)
                      </h3>
                      <Link
                        href="/faq"
                        target="_blank"
                        className="text-xs text-[#2271b1] font-bold hover:underline flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>View Live /faq →</span>
                      </Link>
                    </div>
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">FAQ Page Meta Title</label>
                        <input
                          type="text"
                          value={formData.seo_testimonials_title}
                          onChange={(e) => updateField("seo_testimonials_title", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 outline-none font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-gray-700 mb-1">FAQ Page Meta Description</label>
                        <textarea
                          rows={3}
                          value={formData.seo_testimonials_desc}
                          onChange={(e) => updateField("seo_testimonials_desc", e.target.value)}
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 outline-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("faq", "FAQ & Portfolio", "/faq")}
                </div>
              )}

              {/* Blog Resource Center Editor */}
              {pagesSubTab === "blog" && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <h3 className="font-serif font-bold text-navy text-lg">
                      Blog &amp; Author Guides Center (/blog)
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab("posts")}
                      className="text-xs text-[#2271b1] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Manage Blog Posts ({formData.blogs?.length || 0}) →</span>
                    </button>
                  </div>
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Blog Center H1 Headline</label>
                      <input
                        type="text"
                        value={formData.seo_blog_h1}
                        onChange={(e) => updateField("seo_blog_h1", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Blog Center Subtitle &amp; Description</label>
                      <textarea
                        rows={3}
                        value={formData.seo_blog_desc}
                        onChange={(e) => updateField("seo_blog_desc", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 outline-none leading-relaxed"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Blog Center Meta Title</label>
                      <input
                        type="text"
                        value={formData.seo_blog_title}
                        onChange={(e) => updateField("seo_blog_title", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Policies & Legal Guarantees Editor */}
              {pagesSubTab === "policies" && (
                <div>
                  <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                    <h3 className="font-serif font-bold text-navy text-lg border-b border-gray-200 pb-2">
                      Legal Policies &amp; Author Guarantees (/privacy-policy &amp; /terms-of-service)
                    </h3>
                    <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 text-xs leading-relaxed space-y-1">
                      <p className="font-bold flex items-center gap-1.5 text-navy">
                        <CheckCircle className="w-4 h-4 text-gold" />
                        <span>Ironclad Author Rights Built-in Guarantee:</span>
                      </p>
                      <p>
                        Beyond Book Publishing guarantees 100% author copyright retention, 100% royalty payments directly to authors, and strict Non-Disclosure Agreement (NDA) confidentiality on all ghostwriting projects.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                        <h4 className="font-bold text-navy">Privacy Policy (/privacy-policy)</h4>
                        <p className="text-gray-500 text-[11px]">
                          Covers GDPR, CCPA, manuscript NDA privacy, and author data encryption.
                        </p>
                        <Link
                          href="/privacy-policy"
                          target="_blank"
                          className="text-[#2271b1] font-bold inline-flex items-center gap-1 hover:underline"
                        >
                          <span>View Live Privacy Policy</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
                        <h4 className="font-bold text-navy">Terms of Service (/terms-of-service)</h4>
                        <p className="text-gray-500 text-[11px]">
                          Covers publishing distribution imprints, revision rounds, and copyright assignments.
                        </p>
                        <Link
                          href="/terms-of-service"
                          target="_blank"
                          className="text-[#2271b1] font-bold inline-flex items-center gap-1 hover:underline"
                        >
                          <span>View Live Terms of Service</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                  {renderVisualAddonBox("policies", "Legal Policies", "/privacy-policy")}
                </div>
              )}

              {/* Footer Editor */}
              {pagesSubTab === "footer" && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                  <h3 className="font-serif font-bold text-navy text-lg border-b border-gray-200 pb-2">
                    Footer Brand Bio &amp; Description
                  </h3>
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Footer Brand Bio Description</label>
                      <textarea
                        rows={3}
                        value={formData.footer_desc}
                        onChange={(e) => updateField("footer_desc", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-3 text-sm text-gray-700 outline-none leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            );
          })()}

          {/* ================= TAB: URL REDIRECTIONS MANAGER (301 / 302 — Full Admin + SEO Role) ================= */}
          {activeTab === "redirects" && (() => {
            const rules = formData.redirects || [];
            const activeCount = rules.filter((r) => r.enabled !== false).length;
            const filteredRules = rules.filter((r) => {
              const q = redirectSearch.toLowerCase().trim();
              if (!q) return true;
              return (
                String(r.from || "").toLowerCase().includes(q) ||
                String(r.to || "").toLowerCase().includes(q) ||
                String(r.note || "").toLowerCase().includes(q)
              );
            });

            return (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-serif font-black text-navy">URL Redirections Manager (301 / 302)</h1>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {activeCount} Active Rules
                      </span>
                    </div>
                    <p className="text-gray-500 text-xs mt-1">
                      Server-side HTTP 301 &amp; 302 redirects + SPA routing protection. Redirected URLs are automatically excluded from /sitemap.xml.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncLegacyRedirects}
                      className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer border border-gray-300"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Sync Deleted Legacy Blog 301s</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveAll()}
                      className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Rules</span>
                    </button>
                  </div>
                </div>

                {redirectFeedback && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-between">
                    <span>{redirectFeedback}</span>
                    <button type="button" onClick={() => setRedirectFeedback("")} className="text-emerald-700 cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Add / Edit Redirect Rule Form */}
                <form onSubmit={handleAddRedirect} className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                  <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2 border-b border-gray-100 pb-2">
                    <Shuffle className="w-4 h-4 text-[#2271b1]" />
                    <span>{editingRedirectId ? "Edit Redirect Rule" : "Add New 301 / 302 Redirect"}</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                    <div className="md:col-span-4">
                      <label className="block font-bold text-gray-700 mb-1">Source URL Path (Old URL)</label>
                      <input
                        type="text"
                        value={redirectFrom}
                        onChange={(e) => setRedirectFrom(e.target.value)}
                        placeholder="/old-page-slug"
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-mono text-navy outline-none focus:border-[#2271b1]"
                      />
                    </div>

                    <div className="md:col-span-4">
                      <label className="block font-bold text-gray-700 mb-1">Target URL (Destination)</label>
                      <input
                        type="text"
                        value={redirectTo}
                        onChange={(e) => setRedirectTo(e.target.value)}
                        placeholder="/ or /services/ghost-writing"
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-mono text-navy outline-none focus:border-[#2271b1]"
                      />
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {["/", "/services", "/pricing", "/faq", "/contact"].map((dest) => (
                          <button
                            key={dest}
                            type="button"
                            onClick={() => setRedirectTo(dest)}
                            className="text-[10px] bg-gray-100 hover:bg-navy hover:text-white px-2 py-0.5 rounded font-mono cursor-pointer transition-colors"
                          >
                            {dest}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block font-bold text-gray-700 mb-1">HTTP Status</label>
                      <select
                        value={redirectType}
                        onChange={(e) => setRedirectType(Number(e.target.value) === 302 ? 302 : 301)}
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                      >
                        <option value={301}>301 Permanent</option>
                        <option value={302}>302 Temporary</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 flex items-end gap-2">
                      <button
                        type="submit"
                        className="w-full bg-[#2271b1] hover:bg-[#135e96] text-white font-bold py-2.5 px-4 rounded-lg cursor-pointer shadow-xs"
                      >
                        {editingRedirectId ? "Update Rule" : "Add Redirect"}
                      </button>
                      {editingRedirectId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRedirectId(null);
                            setRedirectFrom("");
                            setRedirectTo("/");
                            setRedirectNote("");
                          }}
                          className="bg-gray-100 text-gray-700 font-bold py-2.5 px-3 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                    <div className="md:col-span-12">
                      <input
                        type="text"
                        value={redirectNote}
                        onChange={(e) => setRedirectNote(e.target.value)}
                        placeholder="Optional internal note (e.g. Old deleted campaign URL redirected to homepage)"
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-gray-700 outline-none"
                      />
                    </div>
                  </div>
                </form>

                {/* Redirects Rules Table */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                  <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="font-bold text-navy text-xs uppercase tracking-wider">
                      Configured Redirect Rules ({filteredRules.length})
                    </span>
                    <div className="relative sm:w-64">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={redirectSearch}
                        onChange={(e) => setRedirectSearch(e.target.value)}
                        placeholder="Filter redirects..."
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-navy outline-none"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-600 font-bold border-b border-gray-200 uppercase text-[10px]">
                        <tr>
                          <th className="p-3.5">Source Path</th>
                          <th className="p-3.5">Target Destination</th>
                          <th className="p-3.5">Code</th>
                          <th className="p-3.5">Status</th>
                          <th className="p-3.5">Note</th>
                          <th className="p-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredRules.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-gray-400">
                              No redirect rules match your search.
                            </td>
                          </tr>
                        ) : (
                          filteredRules.map((rule) => {
                            const isEnabled = rule.enabled !== false;
                            return (
                              <tr key={rule.id} className="hover:bg-gray-50/80 transition-colors">
                                <td className="p-3.5 font-mono font-bold text-navy">{rule.from}</td>
                                <td className="p-3.5 font-mono text-[#2271b1]">
                                  <span className="inline-flex items-center gap-1">
                                    <ArrowRight className="w-3 h-3 text-gray-400" />
                                    <span>{rule.to}</span>
                                  </span>
                                </td>
                                <td className="p-3.5">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    rule.type === 301 ? "bg-blue-100 text-[#2271b1]" : "bg-amber-100 text-amber-800"
                                  }`}>
                                    {rule.type || 301}
                                  </span>
                                </td>
                                <td className="p-3.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleRedirect(rule.id)}
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                                      isEnabled ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-600"
                                    }`}
                                  >
                                    {isEnabled ? "Active" : "Paused"}
                                  </button>
                                </td>
                                <td className="p-3.5 text-gray-500 max-w-xs truncate">{rule.note || "—"}</td>
                                <td className="p-3.5 text-right whitespace-nowrap">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <a
                                      href={rule.from}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="p-1.5 text-gray-400 hover:text-navy hover:bg-gray-100 rounded"
                                      title="Test Redirect in New Tab"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingRedirectId(rule.id);
                                        setRedirectFrom(rule.from);
                                        setRedirectTo(rule.to);
                                        setRedirectType(rule.type === 302 ? 302 : 301);
                                        setRedirectNote(rule.note || "");
                                      }}
                                      className="p-1.5 text-[#2271b1] hover:bg-blue-50 rounded cursor-pointer"
                                      title="Edit Rule"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteRedirect(rule.id)}
                                      className="p-1.5 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                                      title="Delete Rule"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ================= TAB: MEDIA & IMAGES (WITH DIMENSIONS & ALT TAGS) ================= */}
          {activeTab === "media" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Media Library &amp; Alt Tags</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Control every hero banner, background image, author portrait, and book cover with recommended dimensions and alt tags.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveAll()}
                  className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Media</span>
                </button>
              </div>

              {/* Recommended Image Dimensions Cheatsheet */}
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                  <Info className="w-4 h-4 text-blue-600" />
                  <h3 className="font-serif font-bold text-navy text-sm">
                    Recommended Image Dimensions &amp; Upload Specifications
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Hero Illustration / Desk</span>
                    <span className="text-blue-700 font-mono font-bold">1920 x 1080 px</span>
                    <p className="text-gray-400 text-[10px]">16:9 ratio, Max 2MB, WebP/PNG</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Brand Logo</span>
                    <span className="text-blue-700 font-mono font-bold">512 x 512 px / SVG</span>
                    <p className="text-gray-400 text-[10px]">1:1 square, Transparent PNG</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Browser Favicon</span>
                    <span className="text-blue-700 font-mono font-bold">32x32 or 64x64 px</span>
                    <p className="text-gray-400 text-[10px]">.ico or .png icon</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Social Share Card (OG)</span>
                    <span className="text-blue-700 font-mono font-bold">1200 x 630 px</span>
                    <p className="text-gray-400 text-[10px]">Facebook &amp; Twitter share</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Service Banners</span>
                    <span className="text-blue-700 font-mono font-bold">1200 x 675 px</span>
                    <p className="text-gray-400 text-[10px]">16:9 ratio</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Book Portfolio Covers</span>
                    <span className="text-blue-700 font-mono font-bold">600 x 900 px</span>
                    <p className="text-gray-400 text-[10px]">2:3 portrait book ratio</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">Testimonial Avatars</span>
                    <span className="text-blue-700 font-mono font-bold">400 x 400 px</span>
                    <p className="text-gray-400 text-[10px]">1:1 square face photo</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg border border-gray-150 space-y-1">
                    <span className="font-bold text-navy block">About Lit Books</span>
                    <span className="text-blue-700 font-mono font-bold">800 x 600 px</span>
                    <p className="text-gray-400 text-[10px]">4:3 ratio</p>
                  </div>
                </div>
              </div>

              {/* Core Global Website Images Grid with Alt Tags */}
              <div className="grid md:grid-cols-2 gap-6 text-xs">
                {/* Hero Editorial Desk */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-navy text-sm">Homepage Hero Desk Image</h3>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold font-mono">1920x1080 px</span>
                  </div>
                  <div className="aspect-video rounded-lg overflow-hidden bg-navy border border-gray-200">
                    <img src={formData.hero_image_url} alt={formData.hero_image_alt || "Hero desk"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image URL</label>
                    <input
                      type="text"
                      value={formData.hero_image_url}
                      onChange={(e) => updateField("hero_image_url", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image Alt Tag (SEO)</label>
                    <input
                      type="text"
                      value={formData.hero_image_alt || "Beyond Book Publishing Editorial Desk"}
                      onChange={(e) => updateField("hero_image_alt", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                    />
                  </div>
                </div>

                {/* About Banner Image */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-navy text-sm">About Us Classical Lit Books Graphic</h3>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold font-mono">800x600 px</span>
                  </div>
                  <div className="aspect-video rounded-lg overflow-hidden bg-navy border border-gray-200">
                    <img src={formData.about_intro_img} alt={formData.about_intro_img_alt || "About books"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image URL</label>
                    <input
                      type="text"
                      value={formData.about_intro_img}
                      onChange={(e) => updateField("about_intro_img", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image Alt Tag (SEO)</label>
                    <input
                      type="text"
                      value={formData.about_intro_img_alt || "Stack of hardcover classical lit books"}
                      onChange={(e) => updateField("about_intro_img_alt", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                    />
                  </div>
                </div>

                {/* OpenGraph Social Card Image */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-navy text-sm">OpenGraph Social Share Card (1200x630)</h3>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold font-mono">1200x630 px</span>
                  </div>
                  <div className="aspect-video rounded-lg overflow-hidden bg-navy border border-gray-200">
                    <img src={formData.og_image_url} alt={formData.og_image_alt || "OG Card"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image URL</label>
                    <input
                      type="text"
                      value={formData.og_image_url}
                      onChange={(e) => updateField("og_image_url", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image Alt Tag (SEO)</label>
                    <input
                      type="text"
                      value={formData.og_image_alt || "Beyond Book Publishing Author-First Services Share Card"}
                      onChange={(e) => updateField("og_image_alt", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                    />
                  </div>
                </div>

                {/* Contact Sidebar Image */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-navy text-sm">Contact Page Sidebar Graphic</h3>
                    <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold font-mono">600x800 px</span>
                  </div>
                  <div className="aspect-video rounded-lg overflow-hidden bg-navy border border-gray-200">
                    <img src={formData.contact_sidebar_img} alt={formData.contact_sidebar_img_alt || "Contact coffee"} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image URL</label>
                    <input
                      type="text"
                      value={formData.contact_sidebar_img}
                      onChange={(e) => updateField("contact_sidebar_img", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-600 mb-1">Image Alt Tag (SEO)</label>
                    <input
                      type="text"
                      value={formData.contact_sidebar_img_alt || "Writer notes and planner beside cup of hot coffee"}
                      onChange={(e) => updateField("contact_sidebar_img_alt", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: PRICING PACKAGES (Full Admin Only) ================= */}
          {activeTab === "pricing" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Pricing &amp; Packages Manager</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Customize package rates, badges, and included features for all 5 publishing categories.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveAll()}
                  className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Packages</span>
                </button>
              </div>

              {Object.entries(formData.pricingPackages || {}).map(([catName, pkgListRaw]) => {
                const pkgList = (pkgListRaw || []) as PricingPackageItem[];
                return (
                  <div key={catName} className="bg-white rounded-xl border border-gray-200 shadow-xs p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                      <h3 className="text-lg font-serif font-bold text-navy">{catName} Tier Packages</h3>
                      <span className="text-xs bg-gold/20 text-navy font-bold px-2 py-0.5 rounded">
                        {pkgList.length} Packages
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {pkgList.map((pkg, pIdx) => (
                        <div key={pIdx} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50/50">
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <label className="block text-gray-500 font-bold mb-1">Package Name</label>
                              <input
                                type="text"
                                value={pkg.name}
                                onChange={(e) => {
                                  const newMap = { ...formData.pricingPackages };
                                  newMap[catName][pIdx].name = e.target.value;
                                  updateField("pricingPackages", newMap);
                                }}
                                className="w-full bg-white border border-gray-300 rounded p-1.5 text-navy font-bold"
                              />
                            </div>
                            <div>
                              <label className="block text-gray-500 font-bold mb-1">Price</label>
                              <input
                                type="text"
                                value={pkg.price}
                                onChange={(e) => {
                                  const newMap = { ...formData.pricingPackages };
                                  newMap[catName][pIdx].price = e.target.value;
                                  updateField("pricingPackages", newMap);
                                }}
                                className="w-full bg-white border border-gray-300 rounded p-1.5 text-gold font-bold font-mono"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-gray-500 font-bold text-xs mb-1">Badge (Optional)</label>
                            <input
                              type="text"
                              value={pkg.badge || ""}
                              onChange={(e) => {
                                const newMap = { ...formData.pricingPackages };
                                newMap[catName][pIdx].badge = e.target.value;
                                updateField("pricingPackages", newMap);
                              }}
                              placeholder="e.g. Most Popular"
                              className="w-full bg-white border border-gray-300 rounded p-1.5 text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-gray-500 font-bold text-xs mb-1">
                              Features (one per line)
                            </label>
                            <textarea
                              rows={4}
                              value={pkg.features.join("\n")}
                              onChange={(e) => {
                                const newMap = { ...formData.pricingPackages };
                                newMap[catName][pIdx].features = e.target.value.split("\n").filter(Boolean);
                                updateField("pricingPackages", newMap);
                              }}
                              className="w-full bg-white border border-gray-300 rounded p-2 text-xs font-mono"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ================= TAB: TESTIMONIALS MANAGER (Full Admin Only) ================= */}
          {activeTab === "testimonials" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Author Testimonials &amp; Reviews</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Add, edit, or remove author reviews displayed across the website and /testimonials page.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleOpenNewTestimonial}
                    className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Testimonial</span>
                  </button>
                  <button
                    onClick={() => handleSaveAll()}
                    className="bg-gold hover:bg-yellow-400 text-navy text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {editingTestimonial ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4 max-w-2xl">
                  <h3 className="font-serif font-bold text-navy text-lg border-b border-gray-200 pb-2">
                    {isCreatingTestimonial ? "Add New Testimonial" : `Edit: ${editingTestimonial.name}`}
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Author Name</label>
                      <input
                        type="text"
                        value={editingTestimonial.name}
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, name: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-navy font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Book Title / Author Role</label>
                      <input
                        type="text"
                        value={editingTestimonial.title}
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, title: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Avatar Image URL (400 x 400 px)</label>
                      <input
                        type="text"
                        value={editingTestimonial.avatar}
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, avatar: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Review Quote</label>
                      <textarea
                        rows={4}
                        value={editingTestimonial.quote}
                        onChange={(e) => setEditingTestimonial({ ...editingTestimonial, quote: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-sm text-gray-700 outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSaveTestimonial}
                      className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
                    >
                      {isCreatingTestimonial ? "Add Review" : "Update Review"}
                    </button>
                    <button
                      onClick={() => setEditingTestimonial(null)}
                      className="bg-gray-100 text-gray-700 text-xs font-bold px-4 py-2 rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(formData.testimonials || []).map((t, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-gray-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={t.avatar}
                            alt={t.name}
                            className="w-12 h-12 rounded-full object-cover border border-gold"
                          />
                          <div>
                            <h4 className="font-serif font-bold text-navy text-sm">{t.name}</h4>
                            <p className="text-[11px] text-gray-400 font-semibold">{t.title}</p>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 italic leading-relaxed">
                          &ldquo;{t.quote}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                        <button
                          onClick={() => {
                            setEditingTestimonial({ ...t });
                            setIsCreatingTestimonial(false);
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-[#2271b1] hover:bg-[#2271b1] hover:text-white rounded border border-[#2271b1]/30 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTestimonial(idx)}
                          className="p-1 text-gray-400 hover:text-red-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: PORTFOLIO BOOKS ================= */}
          {activeTab === "portfolio" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Curated Books Portfolio</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Manage published books and cover artwork on the /portfolio gallery.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleOpenNewBook}
                    className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Book</span>
                  </button>
                  <button
                    onClick={() => handleSaveAll()}
                    className="bg-gold hover:bg-yellow-400 text-navy text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {editingBook ? (
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4 max-w-2xl">
                  <h3 className="font-serif font-bold text-navy text-lg border-b border-gray-200 pb-2">
                    {isCreatingBook ? "Add Portfolio Book" : `Edit: ${editingBook.title}`}
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Book Title</label>
                      <input
                        type="text"
                        value={editingBook.title}
                        onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 text-navy font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Author Name</label>
                      <input
                        type="text"
                        value={editingBook.author}
                        onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Genre / Category</label>
                      <input
                        type="text"
                        value={editingBook.genre}
                        onChange={(e) => setEditingBook({ ...editingBook, genre: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Cover Artwork URL (600 x 900 px)</label>
                      <input
                        type="text"
                        value={editingBook.img}
                        onChange={(e) => setEditingBook({ ...editingBook, img: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-mono outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSaveBook}
                      className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded cursor-pointer"
                    >
                      {isCreatingBook ? "Add Book" : "Update Book"}
                    </button>
                    <button
                      onClick={() => setEditingBook(null)}
                      className="bg-gray-100 text-gray-700 text-xs font-bold px-4 py-2 rounded cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                  {(formData.portfolioBooks || []).map((book, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-gray-200 shadow-xs p-3 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="aspect-[2/3] rounded-lg overflow-hidden bg-navy relative border border-gray-200 shadow-xs">
                          <img src={book.img} alt={book.title} className="w-full h-full object-cover" />
                        </div>
                        <h4 className="font-serif font-bold text-navy text-xs leading-snug line-clamp-2">{book.title}</h4>
                        <p className="text-[11px] text-gray-500 font-semibold">{book.author}</p>
                        <span className="text-[10px] bg-gold/15 text-navy font-bold px-2 py-0.5 rounded inline-block">
                          {book.genre}
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => {
                            setEditingBook({ ...book });
                            setIsCreatingBook(false);
                          }}
                          className="px-2 py-0.5 text-[11px] font-bold text-[#2271b1] hover:bg-[#2271b1] hover:text-white rounded border border-[#2271b1]/30 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteBook(idx)}
                          className="p-1 text-gray-400 hover:text-red-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: COMPLETE SEO OPTIONS SUITE ================= */}
          {activeTab === "seo" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Complete SEO &amp; Meta Suite (Custom Dashboard)</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Manage meta titles, descriptions, focus keywords, image alt tags, canonical tags, and schema for every single page, service, and blog post.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveAll()}
                  className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save All SEO Settings</span>
                </button>
              </div>

              {/* ================= 1. CENTRALIZED SITE-WIDE NO-INDEX CONTROL ================= */}
              <div className={`rounded-xl border p-5 shadow-xs transition-all ${
                formData.global_noindex !== false
                  ? "bg-gradient-to-r from-red-950/20 via-rose-900/15 to-amber-950/20 border-red-300/80 bg-red-50/50"
                  : "bg-gradient-to-r from-emerald-950/15 via-teal-900/10 to-blue-950/15 border-emerald-300/80 bg-emerald-50/40"
              }`}>
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                      formData.global_noindex !== false
                        ? "bg-red-600 text-white"
                        : "bg-emerald-600 text-white"
                    }`}>
                      {formData.global_noindex !== false ? (
                        <ShieldAlert className="w-6 h-6 animate-pulse" />
                      ) : (
                        <ShieldCheck className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-serif font-black text-navy">
                          {formData.global_noindex !== false
                            ? "Site-Wide NO-INDEX Active (Search Engines Blocked)"
                            : "Search Engine Indexing Allowed (Public Mode)"}
                        </h2>
                        <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full ${
                          formData.global_noindex !== false
                            ? "bg-red-100 text-red-800 border border-red-300"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        }`}>
                          {formData.global_noindex !== false ? "Under Construction / Staging" : "Public Production"}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 max-w-2xl leading-relaxed">
                        {formData.global_noindex !== false
                          ? "Puri website ko no-index kiya gaya hai. Every single core page, service, blog post, and custom page automatically emits <meta name=\"robots\" content=\"noindex, nofollow\" />. Web crawlers (Googlebot, Bing) are blocked until your content changes are 100% complete."
                          : "Your website is publicly crawlable. Search engines are instructed to index and follow links according to individual page rules."}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-[11px] font-mono text-gray-500">
                        <span className="flex items-center gap-1">
                          <strong className="text-navy">Robots Tag:</strong>{" "}
                          <code>{formData.global_noindex !== false ? "noindex, nofollow" : "index, follow (per-page)"}</code>
                        </span>
                        <span className="flex items-center gap-1">
                          <strong className="text-navy">Robots.txt:</strong>{" "}
                          <code>{formData.global_noindex !== false ? "Disallow: /" : "Allow: /"}</code>
                        </span>
                        <span className="flex items-center gap-1">
                          <strong className="text-navy">Pages Covered:</strong>{" "}
                          <span>{allWebsitePagesList.length} Total Pages</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleGlobalNoIndex(formData.global_noindex === false)}
                      className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all ${
                        formData.global_noindex !== false
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-red-600 hover:bg-red-700 text-white"
                      }`}
                    >
                      {formData.global_noindex !== false ? (
                        <>
                          <ToggleRight className="w-4 h-4" />
                          <span>Switch to Allow Indexing</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-4 h-4" />
                          <span>No-Index Whole Website</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveAll()}
                      className="bg-navy hover:bg-[#12163b] text-white text-xs font-bold px-3 py-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 text-gold" />
                      <span>Save Status</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ================= 2. GLOBAL METADATA DEFAULTS & PROPAGATION ================= */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-gold" />
                      <span>Global Meta-Data Defaults &amp; Automatic Propagation</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Configure default meta attributes that automatically propagate across all pages, services, and posts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePropagateMetaDefaults}
                    className="bg-navy hover:bg-gold hover:text-navy text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-gold" />
                    <span>Propagate Defaults to All Pages</span>
                  </button>
                </div>

                {propagationFeedback && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{propagationFeedback}</span>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Global Title Suffix (Appended to All Page Titles)
                    </label>
                    <input
                      type="text"
                      value={formData.global_meta_defaults?.title_suffix || " | Beyond Book Publishing"}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          global_meta_defaults: {
                            ...(prev.global_meta_defaults || {}),
                            title_suffix: e.target.value,
                          },
                        }))
                      }
                      placeholder="e.g.  | Beyond Book Publishing"
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs font-semibold text-navy outline-none focus:border-[#2271b1]"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Automatically appends to pages if missing (e.g. "Services | Beyond Book Publishing").
                    </p>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Global Fallback Social Card Image (og:image / twitter:image)
                    </label>
                    <input
                      type="text"
                      value={formData.global_meta_defaults?.default_og_image || formData.og_image_url || ""}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          og_image_url: e.target.value,
                          global_meta_defaults: {
                            ...(prev.global_meta_defaults || {}),
                            default_og_image: e.target.value,
                          },
                        }))
                      }
                      placeholder="https://..."
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs text-navy outline-none focus:border-[#2271b1]"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Used when any page link is shared on social media, WhatsApp, or iMessage.
                    </p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-bold text-gray-700 mb-1">
                      Global Fallback Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={
                        formData.global_meta_defaults?.default_meta_desc ||
                        "Beyond Book Publishing (BeyondBookpublishing.com) provides premier book publishing, ghostwriting, editorial, design, and marketing services. Retain 100% royalties."
                      }
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          global_meta_defaults: {
                            ...(prev.global_meta_defaults || {}),
                            default_meta_desc: e.target.value,
                          },
                        }))
                      }
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs text-gray-700 outline-none focus:border-[#2271b1]"
                    />
                    <p className="text-[11px] text-gray-400 mt-1">
                      Propagates automatically whenever a sub-page, service, or article does not have its own meta description.
                    </p>
                  </div>
                </div>
              </div>

              {/* ================= 3. CENTRALIZED PAGE-LEVEL INDEXATION DIRECTORY ================= */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-navy text-base flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[#2271b1]" />
                      <span>Page-Level Indexation Directory ({allWebsitePagesList.length} Total Pages)</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Toggle noindex status on specific individual pages or inspect their live crawl directive.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Filter buttons */}
                    <div className="flex items-center bg-gray-100 p-0.5 rounded-lg text-xs">
                      {(["all", "core", "service", "blog", "custom"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setIndexationTypeFilter(t)}
                          className={`px-2.5 py-1 rounded capitalize font-semibold transition-all cursor-pointer ${
                            indexationTypeFilter === t
                              ? "bg-white text-navy font-bold shadow-xs"
                              : "text-gray-600 hover:text-navy"
                          }`}
                        >
                          {t === "all" ? "All Pages" : t}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-48">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={indexationDirectoryFilter}
                        onChange={(e) => setIndexationDirectoryFilter(e.target.value)}
                        placeholder="Search page..."
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-2.5 py-1 text-xs text-navy outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Directory Table */}
                <div className="overflow-x-auto max-h-72 border border-gray-200 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-100/90 text-navy uppercase tracking-wider text-[10px] font-bold sticky top-0 z-10 border-b border-gray-200">
                      <tr>
                        <th className="p-2.5">Page / Document</th>
                        <th className="p-2.5">URL Path</th>
                        <th className="p-2.5">Type</th>
                        <th className="p-2.5">Effective Directive</th>
                        <th className="p-2.5 text-right">Individual No-Index</th>
                        <th className="p-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {allWebsitePagesList
                        .filter((p) => {
                          if (indexationTypeFilter !== "all" && p.type !== indexationTypeFilter) return false;
                          if (
                            indexationDirectoryFilter &&
                            !p.label.toLowerCase().includes(indexationDirectoryFilter.toLowerCase()) &&
                            !p.slug.toLowerCase().includes(indexationDirectoryFilter.toLowerCase())
                          ) {
                            return false;
                          }
                          return true;
                        })
                        .map((p) => {
                          const directlyNoIndexed = isPageDirectlyNoIndexed(p.type, p.rawSlug, (p as any).item);
                          const isSiteWideActive = formData.global_noindex !== false;
                          const effectiveStatus = isSiteWideActive || directlyNoIndexed;

                          return (
                            <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                              <td className="p-2.5 font-bold text-navy">
                                <span className="line-clamp-1">{p.label}</span>
                              </td>
                              <td className="p-2.5 font-mono text-gray-500 text-[11px]">
                                {p.slug}
                              </td>
                              <td className="p-2.5">
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                                  p.type === "core"
                                    ? "bg-blue-100 text-blue-800"
                                    : p.type === "service"
                                    ? "bg-amber-100 text-amber-800"
                                    : p.type === "blog"
                                    ? "bg-purple-100 text-purple-800"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}>
                                  {p.type}
                                </span>
                              </td>
                              <td className="p-2.5">
                                {effectiveStatus ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                                    <EyeOff className="w-3 h-3 text-red-500" />
                                    <span>noindex, nofollow</span>
                                    {isSiteWideActive && !directlyNoIndexed && (
                                      <span className="text-[9px] text-red-500">(site-wide)</span>
                                    )}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                                    <Eye className="w-3 h-3 text-emerald-600" />
                                    <span>index, follow</span>
                                  </span>
                                )}
                              </td>
                              <td className="p-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePageNoIndex(p.type, p.rawSlug, !directlyNoIndexed)}
                                  className={`px-2 py-1 text-[11px] rounded font-bold cursor-pointer transition-all ${
                                    directlyNoIndexed
                                      ? "bg-red-600 text-white shadow-xs"
                                      : "bg-gray-150 text-gray-700 hover:bg-gray-200"
                                  }`}
                                  title={directlyNoIndexed ? "Click to allow indexing" : "Click to noindex this page"}
                                >
                                  {directlyNoIndexed ? "No-Indexed" : "Indexed"}
                                </button>
                              </td>
                              <td className="p-2.5 text-right space-x-1 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSeoActivePage(p.id);
                                    const editorElement = document.getElementById("seo-page-editor-section");
                                    if (editorElement) editorElement.scrollIntoView({ behavior: "smooth" });
                                  }}
                                  className="text-[11px] text-[#2271b1] hover:underline font-bold cursor-pointer"
                                >
                                  Configure SEO
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Page, Service & Blog Selector */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-xs font-bold text-navy uppercase tracking-wider">
                      Select Page To Configure SEO &amp; Schema ({8 + allServicesList.length + allBlogsList.length} Total Pages)
                    </span>
                    <p className="text-[11px] text-gray-400">
                      Currently editing: <strong className="text-navy">{currentSeoPageData.pageLabel}</strong>
                    </p>
                  </div>
                  <div className="relative sm:w-64">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={seoSearchFilter}
                      onChange={(e) => setSeoSearchFilter(e.target.value)}
                      placeholder="Filter pages, services, blogs..."
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-navy outline-none focus:border-[#2271b1]"
                    />
                  </div>
                </div>

                {/* 1. Core Pages */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    1. Core Website Pages:
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "home", label: "Homepage", slug: "/" },
                      { id: "about", label: "About Us", slug: "/about" },
                      { id: "services", label: "Services Hub", slug: "/services" },
                      { id: "portfolio", label: "Portfolio", slug: "/portfolio" },
                      { id: "pricing", label: "Pricing", slug: "/pricing" },
                      ...(allBlogsList.length > 0 ? [{ id: "blog", label: "Blog Catalog", slug: "/blog" }] : []),
                      { id: "faq", label: "FAQ & Portfolio", slug: "/faq" },
                      { id: "contact", label: "Contact", slug: "/contact" },
                    ]
                      .filter((p) => !seoSearchFilter || p.label.toLowerCase().includes(seoSearchFilter.toLowerCase()))
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSeoActivePage(p.id)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                            seoActivePage === p.id
                              ? "bg-[#2271b1] text-white shadow-xs"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                  </div>
                </div>

                {/* 2. All 15 Service Pages */}
                <div className="pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      2. All Specific Service Detail Pages ({allServicesList.length} Services):
                    </label>
                    <span className="text-[10px] text-gray-500 font-medium">
                      Select any service to customize Google Title, Meta Description, Keywords &amp; Schema
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-1.5 bg-gray-50 rounded-lg border border-gray-200">
                    {allServicesList
                      .filter(
                        (s) =>
                          !seoSearchFilter ||
                          s.title.toLowerCase().includes(seoSearchFilter.toLowerCase()) ||
                          s.slug.toLowerCase().includes(seoSearchFilter.toLowerCase())
                      )
                      .map((s) => {
                        const isSel = seoActivePage === `service:${s.slug}`;
                        return (
                          <button
                            key={s.slug}
                            type="button"
                            onClick={() => setSeoActivePage(`service:${s.slug}`)}
                            className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                              isSel
                                ? "bg-navy text-gold font-bold shadow-xs border border-gold"
                                : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
                            }`}
                          >
                            <span>{s.title}</span>
                            {s.schemaMarkup && (
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500" title="Has custom schema" />
                            )}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* 3. All Blog Post Pages */}
                <div className="pt-2 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      3. All Blog Posts &amp; Guides ({allBlogsList.length} Articles):
                    </label>
                    <span className="text-[10px] text-gray-500 font-medium">
                      Customize SEO metadata and Article Schema for individual guides
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-1.5 bg-gray-50 rounded-lg border border-gray-200">
                    {allBlogsList
                      .filter(
                        (b) =>
                          !seoSearchFilter ||
                          b.title.toLowerCase().includes(seoSearchFilter.toLowerCase()) ||
                          b.slug.toLowerCase().includes(seoSearchFilter.toLowerCase())
                      )
                      .map((b) => {
                        const isSel = seoActivePage === `blog:${b.slug}`;
                        return (
                          <button
                            key={b.slug}
                            type="button"
                            onClick={() => setSeoActivePage(`blog:${b.slug}`)}
                            className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                              isSel
                                ? "bg-[#2271b1] text-white font-bold shadow-xs"
                                : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
                            }`}
                          >
                            <span className="truncate max-w-[200px]">{b.title}</span>
                            {b.schemaMarkup && (
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500" title="Has custom schema" />
                            )}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* 4. Custom Website Pages */}
                {(formData.custom_pages || []).length > 0 && (
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-navy uppercase tracking-wider">
                        4. Custom Website Pages ({(formData.custom_pages || []).length} Pages):
                      </label>
                      <span className="text-[10px] text-gray-500 font-medium">
                        Custom created pages with individual URL slugs, meta tags &amp; schema
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-gray-50 rounded-lg border border-gray-200">
                      {(formData.custom_pages || [])
                        .filter(
                          (p) =>
                            !seoSearchFilter ||
                            p.title.toLowerCase().includes(seoSearchFilter.toLowerCase()) ||
                            p.slug.toLowerCase().includes(seoSearchFilter.toLowerCase())
                        )
                        .map((p) => {
                          const isSel = seoActivePage === `custom:${p.slug}`;
                          return (
                            <button
                              key={p.slug}
                              type="button"
                              onClick={() => setSeoActivePage(`custom:${p.slug}`)}
                              className={`px-2.5 py-1 text-xs rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                                isSel
                                  ? "bg-navy text-white font-bold shadow-xs border border-gold"
                                  : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-200"
                              }`}
                            >
                              <FileText className="w-3.5 h-3.5 text-gold" />
                              <span className="truncate max-w-[200px]">{p.title}</span>
                              {p.schemaMarkup && (
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" title="Has custom schema" />
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              {/* Live Google Search SERP Snippet Preview */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[#2271b1]" />
                    <span className="text-xs font-bold text-navy uppercase tracking-wider">
                      Google SERP Snippet Preview: {currentSeoPageData.pageLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setSerpDevice("desktop")}
                      className={`px-2 py-1 rounded flex items-center gap-1 cursor-pointer ${
                        serpDevice === "desktop" ? "bg-white text-navy font-bold shadow-xs" : "text-gray-500"
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSerpDevice("mobile")}
                      className={`px-2 py-1 rounded flex items-center gap-1 cursor-pointer ${
                        serpDevice === "mobile" ? "bg-white text-navy font-bold shadow-xs" : "text-gray-500"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile</span>
                    </button>
                  </div>
                </div>

                <div
                  className={`bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-1 ${
                    serpDevice === "mobile" ? "max-w-md border-gray-300" : "max-w-2xl"
                  }`}
                >
                  <div className="text-[12px] text-[#202124] flex items-center gap-1 font-mono">
                    <Globe className="w-3 h-3 text-gray-400" />
                    <span>https://beyondbookpublishing.com{currentSeoPageData.slug === "/" ? "" : currentSeoPageData.slug}</span>
                  </div>
                  <div className="text-[18px] text-[#1a0dab] font-medium leading-snug hover:underline cursor-pointer">
                    {currentSeoPageData.title || "Page Title Here"}
                  </div>
                  <div className="text-[13px] text-[#4d5156] leading-relaxed">
                    {currentSeoPageData.desc || "Meta description here describing your services..."}
                  </div>
                </div>
              </div>

              {/* Selected Page / Service / Blog SEO Fields */}
              <div id="seo-page-editor-section" className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-5">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-navy text-lg">
                      SEO &amp; Meta Details: {currentSeoPageData.pageLabel}
                    </h3>
                    <p className="text-xs text-gray-400">
                      Canonical path: {currentSeoPageData.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentSeoPageData.isService && (
                      <span className="text-xs bg-gold/20 text-navy font-bold px-2.5 py-1 rounded-full">
                        Service Specific SEO
                      </span>
                    )}
                    {currentSeoPageData.isBlog && (
                      <span className="text-xs bg-blue-100 text-[#2271b1] font-bold px-2.5 py-1 rounded-full">
                        Blog Post SEO
                      </span>
                    )}
                    <Link
                      href={currentSeoPageData.slug}
                      target="_blank"
                      className="text-xs text-navy font-bold bg-gray-100 hover:bg-gray-200 px-2.5 py-1 rounded flex items-center gap-1"
                    >
                      <span>View Live</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Page Indexation Directive (Robots Meta Tag) */}
                <div className={`p-4 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  formData.global_noindex !== false ||
                  (currentSeoPageData.isService && currentSeoPageData.service?.noindex) ||
                  (currentSeoPageData.isBlog && currentSeoPageData.blog?.noindex) ||
                  (currentSeoPageData.isCustomPage && currentSeoPageData.customPage?.noindex) ||
                  (!currentSeoPageData.isService && !currentSeoPageData.isBlog && !currentSeoPageData.isCustomPage && formData.page_noindex?.[currentSeoPageData.slug])
                    ? "bg-red-50/70 border-red-200"
                    : "bg-emerald-50/60 border-emerald-200"
                }`}>
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">
                      {formData.global_noindex !== false ||
                      (currentSeoPageData.isService && currentSeoPageData.service?.noindex) ||
                      (currentSeoPageData.isBlog && currentSeoPageData.blog?.noindex) ||
                      (currentSeoPageData.isCustomPage && currentSeoPageData.customPage?.noindex) ||
                      (!currentSeoPageData.isService && !currentSeoPageData.isBlog && !currentSeoPageData.isCustomPage && formData.page_noindex?.[currentSeoPageData.slug]) ? (
                        <EyeOff className="w-4 h-4 text-red-600" />
                      ) : (
                        <Eye className="w-4 h-4 text-emerald-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-navy flex items-center gap-1.5">
                        <span>Search Indexing Directive for this Page:</span>
                        <code className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-white border border-gray-200">
                          {formData.global_noindex !== false
                            ? "noindex, nofollow (Site-Wide Active)"
                            : (currentSeoPageData.isService && currentSeoPageData.service?.noindex) ||
                              (currentSeoPageData.isBlog && currentSeoPageData.blog?.noindex) ||
                              (currentSeoPageData.isCustomPage && currentSeoPageData.customPage?.noindex) ||
                              (!currentSeoPageData.isService && !currentSeoPageData.isBlog && !currentSeoPageData.isCustomPage && formData.page_noindex?.[currentSeoPageData.slug])
                            ? "noindex, nofollow (Individual Override)"
                            : "index, follow (Searchable)"}
                        </code>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {formData.global_noindex !== false
                          ? "⚠️ Site-Wide No-Index is active. Search engines will not index this page while site is under construction."
                          : "Configure whether search engines should index and rank this specific page."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (currentSeoPageData.isService && currentSeoPageData.serviceSlug) {
                        updateServiceField(
                          currentSeoPageData.serviceSlug,
                          "noindex",
                          !currentSeoPageData.service?.noindex
                        );
                      } else if (currentSeoPageData.isBlog && currentSeoPageData.blogSlug) {
                        updateBlogField(
                          currentSeoPageData.blogSlug,
                          "noindex",
                          !currentSeoPageData.blog?.noindex
                        );
                      } else if (currentSeoPageData.isCustomPage && currentSeoPageData.customPageSlug) {
                        updateCustomPageField(
                          currentSeoPageData.customPageSlug,
                          "noindex",
                          !currentSeoPageData.customPage?.noindex
                        );
                      } else {
                        const currentVal = Boolean(formData.page_noindex?.[currentSeoPageData.slug]);
                        setFormData((prev) => ({
                          ...prev,
                          page_noindex: {
                            ...(prev.page_noindex || {}),
                            [currentSeoPageData.slug]: !currentVal,
                          },
                        }));
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all ${
                      (currentSeoPageData.isService && currentSeoPageData.service?.noindex) ||
                      (currentSeoPageData.isBlog && currentSeoPageData.blog?.noindex) ||
                      (currentSeoPageData.isCustomPage && currentSeoPageData.customPage?.noindex) ||
                      (!currentSeoPageData.isService && !currentSeoPageData.isBlog && !currentSeoPageData.isCustomPage && formData.page_noindex?.[currentSeoPageData.slug])
                        ? "bg-red-600 hover:bg-red-700 text-white shadow-xs"
                        : "bg-gray-200 hover:bg-gray-300 text-navy"
                    }`}
                  >
                    {(currentSeoPageData.isService && currentSeoPageData.service?.noindex) ||
                    (currentSeoPageData.isBlog && currentSeoPageData.blog?.noindex) ||
                    (currentSeoPageData.isCustomPage && currentSeoPageData.customPage?.noindex) ||
                    (!currentSeoPageData.isService && !currentSeoPageData.isBlog && !currentSeoPageData.isCustomPage && formData.page_noindex?.[currentSeoPageData.slug]) ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Individual No-Index (Active)</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Mark as No-Index</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold text-gray-700">SEO Title Tag (&lt;title&gt;)</label>
                    <span className={`px-2 py-0.5 rounded text-[11px] ${getLengthBadge((currentSeoPageData.title || "").length, 30, 60).color}`}>
                      {getLengthBadge((currentSeoPageData.title || "").length, 30, 60).text}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={currentSeoPageData.title || ""}
                    onChange={(e) => {
                      if (currentSeoPageData.isService && currentSeoPageData.serviceSlug) {
                        updateServiceField(currentSeoPageData.serviceSlug, "metaTitle", e.target.value);
                      } else if (currentSeoPageData.isBlog && currentSeoPageData.blogSlug) {
                        updateBlogField(currentSeoPageData.blogSlug, "metaTitle", e.target.value);
                      } else if (currentSeoPageData.isCustomPage && currentSeoPageData.customPageSlug) {
                        updateCustomPageField(currentSeoPageData.customPageSlug, "metaTitle", e.target.value);
                      } else {
                        updateField(currentSeoPageData.titleKey, e.target.value);
                      }
                    }}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs font-semibold text-navy outline-none focus:border-[#2271b1]"
                  />
                  <p className="text-[11px] text-gray-400">
                    Recommended length: 50 - 60 characters. Clickable headline on Google results.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold text-gray-700">Meta Description</label>
                    <span className={`px-2 py-0.5 rounded text-[11px] ${getLengthBadge((currentSeoPageData.desc || "").length, 80, 160).color}`}>
                      {getLengthBadge((currentSeoPageData.desc || "").length, 80, 160).text}
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={currentSeoPageData.desc || ""}
                    onChange={(e) => {
                      if (currentSeoPageData.isService && currentSeoPageData.serviceSlug) {
                        updateServiceField(currentSeoPageData.serviceSlug, "metaDesc", e.target.value);
                      } else if (currentSeoPageData.isBlog && currentSeoPageData.blogSlug) {
                        updateBlogField(currentSeoPageData.blogSlug, "metaDesc", e.target.value);
                      } else if (currentSeoPageData.isCustomPage && currentSeoPageData.customPageSlug) {
                        updateCustomPageField(currentSeoPageData.customPageSlug, "metaDesc", e.target.value);
                      } else {
                        updateField(currentSeoPageData.descKey, e.target.value);
                      }
                    }}
                    className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs text-gray-700 outline-none focus:border-[#2271b1]"
                  />
                  <p className="text-[11px] text-gray-400">
                    Recommended length: 140 - 160 characters. Appears as search summary snippet.
                  </p>
                </div>

                {/* If Service: Offer focus keywords, image alt, and custom schema */}
                {currentSeoPageData.isService && currentSeoPageData.serviceSlug && (
                  <div className="space-y-4 pt-3 border-t border-gray-150">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Focus Keywords (e.g. ghostwriting, manuscript editing)
                        </label>
                        <input
                          type="text"
                          value={currentSeoPageData.keywords || ""}
                          onChange={(e) =>
                            updateServiceField(currentSeoPageData.serviceSlug!, "focusKeywords", e.target.value)
                          }
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Service Featured Image Alt Tag
                        </label>
                        <input
                          type="text"
                          value={currentSeoPageData.imgAlt || ""}
                          onChange={(e) =>
                            updateServiceField(currentSeoPageData.serviceSlug!, "imgAlt", e.target.value)
                          }
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-gray-700">
                          Specific Schema.org JSON-LD Structured Data
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const svc = currentSeoPageData.service;
                            const defaultSchema = JSON.stringify({
                              "@context": "https://schema.org",
                              "@type": "Service",
                              "name": `${svc?.title || "Book Service"} - Beyond Book Publishing`,
                              "serviceType": svc?.title,
                              "provider": {
                                "@type": "Organization",
                                "name": "Beyond Book Publishing",
                                "url": "https://beyondbookpublishing.com"
                              },
                              "description": svc?.description || svc?.tagline,
                              "areaServed": "Global",
                              "offers": {
                                "@type": "Offer",
                                "price": "0",
                                "priceCurrency": "USD",
                                "description": "Free publishing proposal and consultation"
                              }
                            }, null, 2);
                            updateServiceField(currentSeoPageData.serviceSlug!, "schemaMarkup", defaultSchema);
                          }}
                          className="text-[11px] text-[#2271b1] font-bold hover:underline cursor-pointer"
                        >
                          Generate Service Schema Template
                        </button>
                      </div>
                      <textarea
                        rows={6}
                        value={currentSeoPageData.schema || ""}
                        onChange={(e) =>
                          updateServiceField(currentSeoPageData.serviceSlug!, "schemaMarkup", e.target.value)
                        }
                        placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "Service", ...\n}`}
                        className="w-full bg-gray-900 text-green-400 font-mono text-[11px] rounded-lg p-3 outline-none"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Injected as &lt;script type=&quot;application/ld+json&quot;&gt; specifically on this service page.
                      </p>
                    </div>
                  </div>
                )}

                {/* If Blog Post: Offer focus keywords, image alt, and custom article schema */}
                {currentSeoPageData.isBlog && currentSeoPageData.blogSlug && (
                  <div className="space-y-4 pt-3 border-t border-gray-150">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Article Focus Keywords (e.g. self-publishing guide, royalties)
                        </label>
                        <input
                          type="text"
                          value={currentSeoPageData.keywords || ""}
                          onChange={(e) =>
                            updateBlogField(currentSeoPageData.blogSlug!, "focusKeywords", e.target.value)
                          }
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1">
                          Featured Post Image Alt Tag
                        </label>
                        <input
                          type="text"
                          value={currentSeoPageData.imgAlt || ""}
                          onChange={(e) =>
                            updateBlogField(currentSeoPageData.blogSlug!, "imgAlt", e.target.value)
                          }
                          className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-gray-700">
                          Article Schema.org JSON-LD Structured Data
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const b = currentSeoPageData.blog;
                            const defaultBlogSchema = JSON.stringify({
                              "@context": "https://schema.org",
                              "@type": "BlogPosting",
                              "headline": b?.title || "Publishing Article",
                              "description": b?.excerpt,
                              "image": b?.img || "https://beyondbookpublishing.com/hero.jpg",
                              "datePublished": b?.date,
                              "author": {
                                "@type": "Person",
                                "name": b?.author || "Editorial Guild",
                                "jobTitle": b?.authorRole || "Senior Publishing Editor"
                              },
                              "publisher": {
                                "@type": "Organization",
                                "name": "Beyond Book Publishing",
                                "url": "https://beyondbookpublishing.com",
                                "logo": "https://beyondbookpublishing.com/favicon.ico"
                              },
                              "mainEntityOfPage": `https://beyondbookpublishing.com/blog/${b?.slug}`
                            }, null, 2);
                            updateBlogField(currentSeoPageData.blogSlug!, "schemaMarkup", defaultBlogSchema);
                          }}
                          className="text-[11px] text-[#2271b1] font-bold hover:underline cursor-pointer"
                        >
                          Generate BlogPosting Schema Template
                        </button>
                      </div>
                      <textarea
                        rows={6}
                        value={currentSeoPageData.schema || ""}
                        onChange={(e) =>
                          updateBlogField(currentSeoPageData.blogSlug!, "schemaMarkup", e.target.value)
                        }
                        placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "BlogPosting", ...\n}`}
                        className="w-full bg-gray-900 text-green-400 font-mono text-[11px] rounded-lg p-3 outline-none"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Injected as &lt;script type=&quot;application/ld+json&quot;&gt; specifically on this article.
                      </p>
                    </div>
                  </div>
                )}

                {/* If Custom Page: Offer focus keywords and custom WebPage schema */}
                {currentSeoPageData.isCustomPage && currentSeoPageData.customPageSlug && (
                  <div className="space-y-4 pt-3 border-t border-gray-150">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Page Focus Keywords
                      </label>
                      <input
                        type="text"
                        value={currentSeoPageData.keywords || ""}
                        onChange={(e) =>
                          updateCustomPageField(currentSeoPageData.customPageSlug!, "focusKeywords", e.target.value)
                        }
                        placeholder="e.g. author grants, publishing fellowships"
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 text-xs outline-none"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-gray-700">
                          Custom Page Schema.org JSON-LD
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const cp = currentSeoPageData.customPage;
                            const defaultSchema = JSON.stringify({
                              "@context": "https://schema.org",
                              "@type": "WebPage",
                              "name": cp?.title || "Custom Page",
                              "description": cp?.metaDesc || cp?.excerpt || cp?.title,
                              "url": `https://beyondbookpublishing.com/${cp?.slug}`,
                              "publisher": {
                                "@type": "Organization",
                                "name": "Beyond Book Publishing",
                                "url": "https://beyondbookpublishing.com"
                              }
                            }, null, 2);
                            updateCustomPageField(currentSeoPageData.customPageSlug!, "schemaMarkup", defaultSchema);
                          }}
                          className="text-[11px] text-[#2271b1] font-bold hover:underline cursor-pointer"
                        >
                          Generate WebPage Schema Template
                        </button>
                      </div>
                      <textarea
                        rows={6}
                        value={currentSeoPageData.schema || ""}
                        onChange={(e) =>
                          updateCustomPageField(currentSeoPageData.customPageSlug!, "schemaMarkup", e.target.value)
                        }
                        placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "WebPage", ...\n}`}
                        className="w-full bg-gray-900 text-green-400 font-mono text-[11px] rounded-lg p-3 outline-none"
                      />
                      <p className="text-[11px] text-gray-400 mt-1">
                        Injected as &lt;script type=&quot;application/ld+json&quot;&gt; specifically on this custom page.
                      </p>
                    </div>
                  </div>
                )}

                {/* If Core Page: Primary H1 tag */}
                {!currentSeoPageData.isService && !currentSeoPageData.isBlog && !currentSeoPageData.isCustomPage && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-gray-700">Primary Page H1 Tag</label>
                    <input
                      type="text"
                      value={currentSeoPageData.h1 || ""}
                      onChange={(e) => updateField(currentSeoPageData.h1Key, e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-xs font-serif font-bold text-navy outline-none"
                    />
                  </div>
                )}
              </div>

              {/* ================= GOOGLE SEARCH CONSOLE & ANALYTICS INTEGRATION ================= */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Google Search Console Connect */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                        GSC
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-navy text-sm">
                          Google Search Console (GSC) Connect
                        </h3>
                        <p className="text-[11px] text-gray-400">Domain verification &amp; sitemap submission</p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        formData.gsc_verification_id
                          ? "bg-green-100 text-green-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {formData.gsc_verification_id ? "✓ Tag Connected" : "Not Verified"}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <label className="block font-bold text-gray-700">
                      HTML Verification Code / Tag
                    </label>
                    <input
                      type="text"
                      value={formData.gsc_verification_id || ""}
                      onChange={(e) => updateField("gsc_verification_id", e.target.value)}
                      placeholder="e.g. google-site-verification=abc123xyz OR verification token"
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-mono text-xs outline-none focus:border-[#2271b1]"
                    />
                    <p className="text-[11px] text-gray-500 leading-relaxed">
                      In Search Console, choose <strong>HTML tag</strong> method. Paste your meta tag code or verification token here. Beyond Book Publishing will automatically inject &lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt; across all site pages.
                    </p>
                  </div>

                  <div className="pt-2 flex items-center gap-3 text-xs">
                    <a
                      href="https://search.google.com/search-console"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-navy hover:bg-gold hover:text-navy text-white font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <span>Open Search Console</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      className="text-[#2271b1] hover:underline font-bold flex items-center gap-1"
                    >
                      <span>Submit /sitemap.xml</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Google Analytics & GTM Code */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                        GA4
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-navy text-sm">
                          Google Analytics &amp; Tracking Codes
                        </h3>
                        <p className="text-[11px] text-gray-400">GA4, Tag Manager &amp; header scripts</p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        formData.google_analytics_id
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {formData.google_analytics_id ? "GA4 Active" : "No GA4"}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">
                        Google Analytics 4 (GA4) Measurement ID
                      </label>
                      <input
                        type="text"
                        value={formData.google_analytics_id || ""}
                        onChange={(e) => updateField("google_analytics_id", e.target.value)}
                        placeholder="G-XXXXXXXXXX"
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono text-xs outline-none focus:border-[#2271b1]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">
                        Google Tag Manager (GTM) Container ID
                      </label>
                      <input
                        type="text"
                        value={formData.gtm_container_id || ""}
                        onChange={(e) => updateField("gtm_container_id", e.target.value)}
                        placeholder="GTM-XXXXXXX"
                        className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2 font-mono text-xs outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ================= XML SITEMAP MANAGER & UPLOAD ================= */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-navy text-lg flex items-center gap-2">
                      <FileText className="w-5 h-5 text-gold" />
                      <span>XML Sitemap &amp; Robots.txt Manager</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      View, generate, upload, and customize your search crawler sitemap and robots directives.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Live /sitemap.xml</span>
                    </a>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View /robots.txt</span>
                    </a>
                  </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-6 text-xs">
                  {/* Sitemap Controls */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="font-bold text-navy uppercase tracking-wider">
                        Custom XML Sitemap
                      </label>

                      <div className="flex items-center gap-2">
                        {/* Upload XML file button */}
                        <label className="bg-[#2271b1] hover:bg-[#135e96] text-white text-[11px] font-bold px-2.5 py-1 rounded cursor-pointer flex items-center gap-1 shadow-xs">
                          <Upload className="w-3 h-3" />
                          <span>Upload .xml</span>
                          <input
                            type="file"
                            accept=".xml,text/xml"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const xmlContent = event.target?.result as string;
                                if (xmlContent) {
                                  updateField("custom_sitemap_xml", xmlContent);
                                  setSitemapUploadFeedback(`Uploaded ${file.name} successfully! Click 'Save All SEO Settings' to persist.`);
                                }
                              };
                              reader.readAsText(file);
                            }}
                          />
                        </label>

                        {/* Generate Dynamic Sitemap */}
                        <button
                          type="button"
                          onClick={() => {
                            const today = new Date().toISOString().split("T")[0];
                            const redirectedFroms = new Set(
                              (formData.redirects || [])
                                .filter((r) => r.enabled !== false && r.from)
                                .map((r) => r.from.trim().toLowerCase().replace(/\/+$/, "") || "/")
                            );
                            const noindexMap = formData.page_noindex || {};
                            const isSkipped = (pathStr: string, flag?: boolean) => {
                              const norm = pathStr.trim().toLowerCase().replace(/\/+$/, "") || "/";
                              return Boolean(flag || noindexMap[pathStr] || noindexMap[norm] || redirectedFroms.has(norm));
                            };

                            const corePages = [
                              { path: "/", prio: "1.0", freq: "weekly" },
                              { path: "/about", prio: "0.9", freq: "monthly" },
                              { path: "/services", prio: "0.9", freq: "weekly" },
                              { path: "/portfolio", prio: "0.85", freq: "weekly" },
                              { path: "/pricing", prio: "0.85", freq: "monthly" },
                              { path: "/pricing/writing", prio: "0.75", freq: "monthly" },
                              { path: "/pricing/publishing", prio: "0.75", freq: "monthly" },
                              { path: "/faq", prio: "0.8", freq: "monthly" },
                              { path: "/contact", prio: "0.85", freq: "monthly" },
                              { path: "/privacy-policy", prio: "0.3", freq: "yearly" },
                              { path: "/terms-of-service", prio: "0.3", freq: "yearly" },
                            ]
                              .filter((p) => !isSkipped(p.path))
                              .map((p) => ({
                                loc: p.path === "/" ? "https://beyondbookpublishing.com/" : `https://beyondbookpublishing.com${p.path}`,
                                prio: p.prio,
                                freq: p.freq,
                              }));

                            const servicePages = allServicesList
                              .filter((s) => !isSkipped(`/services/${s.slug}`, s.noindex))
                              .map((s) => ({
                                loc: `https://beyondbookpublishing.com/services/${s.slug}`,
                                prio: "0.85",
                                freq: "monthly",
                              }));

                            const activeBlogs = Array.isArray(formData.blogs) ? formData.blogs : [];
                            const blogHub =
                              activeBlogs.length > 0 && !isSkipped("/blog")
                                ? [{ loc: "https://beyondbookpublishing.com/blog", prio: "0.85", freq: "daily" }]
                                : [];
                            const blogPages = activeBlogs
                              .filter((b) => !isSkipped(`/blog/${b.slug}`, b.noindex))
                              .map((b) => ({
                                loc: `https://beyondbookpublishing.com/blog/${b.slug}`,
                                prio: "0.8",
                                freq: "monthly",
                              }));

                            const customPageUrls = (formData.custom_pages || [])
                              .filter((cp) => cp.status === "published" && cp.slug && !isSkipped(`/${cp.slug}`, cp.noindex))
                              .map((cp) => ({
                                loc: `https://beyondbookpublishing.com/${cp.slug}`,
                                prio: "0.75",
                                freq: "monthly",
                              }));

                            const allUrls = [...corePages, ...servicePages, ...blogHub, ...blogPages, ...customPageUrls];
                            const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls
                              .map(
                                (u) =>
                                  `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.prio}</priority>\n  </url>`
                              )
                              .join("\n")}\n</urlset>`;
                            updateField("custom_sitemap_xml", xml);
                            setSitemapUploadFeedback(`Generated clean XML sitemap with ${allUrls.length} indexable URLs (excluding noindex & redirected URLs)!`);
                          }}
                          className="bg-gray-100 hover:bg-gray-200 text-navy text-[11px] font-bold px-2.5 py-1 rounded cursor-pointer"
                        >
                          Generate Fresh XML
                        </button>
                      </div>
                    </div>

                    {sitemapUploadFeedback && (
                      <div className="p-2 bg-green-50 border border-green-200 text-green-800 text-[11px] rounded font-medium">
                        {sitemapUploadFeedback}
                      </div>
                    )}

                    <textarea
                      rows={8}
                      value={formData.custom_sitemap_xml || ""}
                      onChange={(e) => updateField("custom_sitemap_xml", e.target.value)}
                      placeholder="Upload an XML sitemap or click 'Generate Fresh XML' to build one automatically..."
                      className="w-full bg-gray-900 text-blue-300 font-mono text-[11px] rounded-lg p-3 outline-none"
                    />

                    <div className="flex items-center justify-between text-[11px] text-gray-500">
                      <span>Served live at /sitemap.xml for Google, Bing &amp; Yahoo bots</span>
                      {formData.custom_sitemap_xml && (
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([formData.custom_sitemap_xml || ""], { type: "application/xml" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = "sitemap.xml";
                            a.click();
                          }}
                          className="text-[#2271b1] font-bold hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download sitemap.xml</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Robots.txt Editor */}
                  <div className="space-y-3">
                    <label className="block font-bold text-navy uppercase tracking-wider">
                      Robots.txt Crawl Directives
                    </label>

                    <textarea
                      rows={8}
                      value={formData.custom_robots_txt || "User-agent: *\nAllow: /\nSitemap: https://beyondbookpublishing.com/sitemap.xml"}
                      onChange={(e) => updateField("custom_robots_txt", e.target.value)}
                      className="w-full bg-gray-900 text-gray-200 font-mono text-[11px] rounded-lg p-3 outline-none"
                    />

                    <p className="text-[11px] text-gray-500">
                      Configures crawler permissions. Served live at <code>/robots.txt</code>.
                    </p>
                  </div>
                </div>
              </div>

              {/* ================= STRUCTURED DATA SCHEMA.ORG JSON-LD ================= */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <div>
                    <h3 className="font-serif font-bold text-navy text-lg flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-gold" />
                      <span>Global Schema.org JSON-LD Structured Data</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Enables Google Knowledge Graph cards, Rich Results, and organization badges.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          JSON.parse(formData.custom_schema_json || "{}");
                          setSchemaValidationStatus("valid");
                        } catch (err) {
                          setSchemaValidationStatus("invalid");
                        }
                      }}
                      className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      Validate JSON Syntax
                    </button>

                    {schemaValidationStatus === "valid" && (
                      <span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Valid JSON-LD</span>
                      </span>
                    )}

                    {schemaValidationStatus === "invalid" && (
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Invalid JSON Syntax</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 text-[11px]">Global Organization &amp; WebSite Structured Data:</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const org = JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "Organization",
                            "name": "Beyond Book Publishing",
                            "alternateName": "BeyondBookPublishing",
                            "url": "https://beyondbookpublishing.com",
                            "logo": "https://beyondbookpublishing.com/favicon.ico",
                            "description": "Author-first publishing house offering ghostwriting, editing, and distribution with 100% royalty retention.",
                            "contactPoint": {
                              "@type": "ContactPoint",
                              "telephone": "+1-800-555-0199",
                              "contactType": "customer service",
                              "areaServed": "US",
                              "availableLanguage": "en"
                            }
                          }, null, 2);
                          updateField("custom_schema_json", org);
                          setSchemaValidationStatus("valid");
                        }}
                        className="text-[11px] text-[#2271b1] hover:underline font-bold cursor-pointer"
                      >
                        Reset to Organization Schema
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={10}
                    value={formData.custom_schema_json || ""}
                    onChange={(e) => {
                      updateField("custom_schema_json", e.target.value);
                      setSchemaValidationStatus("idle");
                    }}
                    className="w-full bg-gray-900 text-gold font-mono text-[11px] rounded-lg p-3 outline-none"
                  />
                  <p className="text-[11px] text-gray-400">
                    Injected dynamically into document &lt;head&gt; across the website as &lt;script type=&quot;application/ld+json&quot;&gt;.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: CONTACT COORDINATES (Full Admin Only) ================= */}
          {activeTab === "contact" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Contact Information</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Update phone numbers, contact email, physical office address, and working hours.
                  </p>
                </div>
                <button
                  onClick={() => handleSaveAll()}
                  className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Contact Details</span>
                </button>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-6">
                <div className="grid md:grid-cols-2 gap-6 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={formData.phone_number}
                      onChange={(e) => updateField("phone_number", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={formData.contact_email}
                      onChange={(e) => updateField("contact_email", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 font-bold text-navy outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-bold text-gray-700 mb-1">Office Address</label>
                    <input
                      type="text"
                      value={formData.office_address}
                      onChange={(e) => updateField("office_address", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-gray-800 outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block font-bold text-gray-700 mb-1">Working Hours</label>
                    <input
                      type="text"
                      value={formData.working_hours}
                      onChange={(e) => updateField("working_hours", e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-lg p-2.5 text-gray-800 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: LEADS / INQUIRIES (Full Admin Only) ================= */}
          {activeTab === "leads" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <h1 className="text-2xl font-serif font-black text-navy">Customer Inquiries &amp; Leads</h1>
                  <p className="text-gray-500 text-xs mt-1">
                    Incoming author signups from every form — saved here and forwarded to <span className="font-bold text-navy">inquiry@beyondbookpublishing.com</span>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={fetchLeads}
                    className="bg-gray-100 hover:bg-gray-200 text-navy text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  <span className="text-xs font-bold text-navy">
                    {leads.length} Total Inquiries Captured
                  </span>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                      placeholder="Search inquiries..."
                      className="bg-gray-50 border border-gray-300 rounded-lg pl-8 pr-3 py-1 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200 uppercase tracking-wider">
                        <th className="p-3.5">Name</th>
                        <th className="p-3.5">Contact</th>
                        <th className="p-3.5">Source</th>
                        <th className="p-3.5">Message / Details</th>
                        <th className="p-3.5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {leads.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-gray-400">
                            No inquiries recorded yet. Test submissions from the contact form or quote modal will appear here.
                          </td>
                        </tr>
                      ) : (
                        leads
                          .filter((l) =>
                            !leadSearch ||
                            l.name?.toLowerCase().includes(leadSearch.toLowerCase()) ||
                            l.email?.toLowerCase().includes(leadSearch.toLowerCase()) ||
                            l.phone?.includes(leadSearch)
                          )
                          .map((lead, idx) => (
                            <tr key={lead.id || idx} className="hover:bg-gray-50/80">
                              <td className="p-3.5 font-bold text-navy">{lead.name || "Anonymous"}</td>
                              <td className="p-3.5 space-y-0.5">
                                <div className="font-semibold text-gray-700">{lead.email}</div>
                                <div className="text-gray-400 font-mono text-[11px]">{lead.phone}</div>
                              </td>
                              <td className="p-3.5">
                                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-mono">
                                  {lead.source || "web"}
                                </span>
                              </td>
                              <td className="p-3.5 max-w-xs text-gray-600 truncate">{lead.message || "-"}</td>
                              <td className="p-3.5 text-gray-400 whitespace-nowrap text-[11px]">
                                {new Date(lead.timestamp).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: HOSTING & SERVER INFRASTRUCTURE (Full Admin Only) ================= */}
          {activeTab === "hosting" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              {/* Header Title & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-serif font-black text-navy">Hosting &amp; Server Infrastructure</h1>
                    <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      Active &bull; 1-Year Term
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">
                    Live server telemetry, 100 GB cloud storage allocation, unmetered bandwidth, and annual hosting expiration details.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={fetchHostingStats}
                    disabled={hostingLoading}
                    className="p-2 bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                    title="Refresh live server stats"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${hostingLoading ? "animate-spin text-gold" : ""}`} />
                    <span>Refresh Stats</span>
                  </button>

                  <button
                    onClick={() => handleSaveAll()}
                    disabled={saveStatus === "saving"}
                    className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saveStatus === "saving" ? "Saving..." : "Save Settings"}</span>
                  </button>
                </div>
              </div>

              {/* Prominent Client Expiry & Renewal Notice Banner */}
              <div className="bg-gradient-to-r from-navy via-[#0d1440] to-navy text-white rounded-xl p-6 shadow-md border border-white/10 relative overflow-hidden">
                <div className="absolute right-0 top-0 bottom-0 w-80 opacity-10 bg-[radial-gradient(#f5c518_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none" />
                
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-gold text-navy text-[10px] font-black uppercase px-2.5 py-0.5 rounded-sm shadow-xs">
                        Hosting Expiration Notice
                      </span>
                      <span className="text-xs text-gray-300 font-semibold">
                        Domain: <strong className="text-white">beyondbookpublishing.com</strong>
                      </span>
                    </div>

                    <h2 className="text-xl md:text-2xl font-serif font-bold text-white leading-tight">
                      Hosting Active: <span className="text-gold">364 Days Remaining</span> (Expires Oct 12, 2027)
                    </h2>

                    <p className="text-gray-300 text-xs md:text-sm leading-relaxed">
                      Your 1-year managed enterprise hosting began yesterday, <strong>October 12, 2026</strong>, and is fully paid through <strong>October 12, 2027</strong>. All website assets, databases, global edge routing, and automated SSL renewals are completely secured.
                    </p>
                  </div>

                  {/* Countdown Badge */}
                  <div className="flex-shrink-0 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 text-center min-w-[200px]">
                    <span className="text-[10px] uppercase font-bold text-gold tracking-widest block mb-1">
                      Time Until Renewal
                    </span>
                    <div className="text-3xl font-serif font-black text-white">
                      {hostingStats?.daysRemaining ?? 364} <span className="text-sm font-sans font-normal text-gray-300">Days</span>
                    </div>
                    <span className="text-[11px] text-green-400 font-semibold flex items-center justify-center gap-1 mt-1">
                      <CheckCircle className="w-3 h-3" /> Auto-Renew Active
                    </span>
                  </div>
                </div>

                {/* Visual Timeline Bar */}
                <div className="mt-6 pt-4 border-t border-white/10">
                  <div className="flex justify-between text-[11px] text-gray-300 font-semibold mb-1.5">
                    <span>Started: Oct 12, 2026</span>
                    <span className="text-gold font-bold">Today: Oct 13, 2026</span>
                    <span>Expires: Oct 12, 2027</span>
                  </div>
                  <div className="w-full bg-white/15 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gold h-full rounded-full transition-all duration-500" 
                      style={{ width: "0.27%" }} 
                      title="1 day elapsed of 365 days"
                    />
                  </div>
                </div>
              </div>

              {/* 4 Core Metric Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Expiration & Term */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Expiration Date</span>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-serif font-black text-navy">
                      {formData.hosting_settings?.expiryDate || "Oct 12, 2027"}
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      1-Year Term &bull; Started {formData.hosting_settings?.startDate || "Oct 12, 2026"}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                    <span className="text-green-700 font-bold bg-green-50 px-2 py-0.5 rounded-sm">
                      {hostingStats?.daysRemaining ?? 364} Days Left
                    </span>
                    <span className="text-gray-400">Annual Cycle</span>
                  </div>
                </div>

                {/* 2. Disk Storage & File Size */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Disk Storage Quota</span>
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <HardDrive className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-serif font-black text-navy flex items-baseline gap-1.5">
                      <span>{hostingStats?.usedStorageMb ?? 594} MB</span>
                      <span className="text-xs font-sans text-gray-400 font-normal">/ 100 GB</span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {(hostingStats?.usedPercentage ?? 0.59).toFixed(2)}% used &bull; {hostingStats?.freeStorageGb ?? 99.41} GB free
                    </p>
                  </div>
                  {/* Storage Progress Bar */}
                  <div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-1">
                      <div 
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${Math.max(1, hostingStats?.usedPercentage ?? 1)}%` }} 
                      />
                    </div>
                    <span className="text-[10px] text-indigo-700 font-bold">100 GB Ultra NVMe SSD</span>
                  </div>
                </div>

                {/* 3. Bandwidth */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Bandwidth</span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Wifi className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-serif font-black text-emerald-700">
                      Unlimited
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Unmetered Bandwidth &bull; 1 Gbps Port
                    </p>
                  </div>
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-sm">
                      14.8 GB Used
                    </span>
                    <span className="text-gray-400">Zero Overages</span>
                  </div>
                </div>

                {/* 4. Server Health & SSL */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Server &amp; SSL</span>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl font-serif font-black text-navy flex items-center gap-1.5">
                      <span>99.99%</span>
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      TLS 1.3 Active &bull; SSL Secured
                    </p>
                  </div>
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                    <span className="text-navy font-bold">US-East Edge CDN</span>
                    <span className="text-green-600 font-semibold">Online</span>
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown: Storage & Server Specs */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Left Card: Storage Breakdown */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4 text-gold" />
                      <h3 className="font-serif font-bold text-navy text-sm">Storage &amp; File Size Allocation</h3>
                    </div>
                    <span className="text-xs font-bold text-navy bg-cream px-2.5 py-1 rounded-sm border border-gray-200">
                      Total Quota: 100 GB
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    High-speed NVMe storage hosting all published book covers, ghostwriting portfolios, images, and CMS databases:
                  </p>

                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between text-gray-700 font-semibold mb-1">
                        <span>Application Core &amp; Bundle Files</span>
                        <span className="font-bold text-navy">~54 MB</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: "0.05%" }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-gray-700 font-semibold mb-1">
                        <span>Media Library, Book Covers &amp; WebP Images</span>
                        <span className="font-bold text-navy">~53 MB</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-gold h-full rounded-full" style={{ width: "0.05%" }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-gray-700 font-semibold mb-1">
                        <span>Database Documents, Blogs &amp; Customer Inquiries</span>
                        <span className="font-bold text-navy">~12 MB</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-green-600 h-full rounded-full" style={{ width: "0.01%" }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-gray-700 font-semibold mb-1">
                        <span>System Build Buffers &amp; Cache</span>
                        <span className="font-bold text-navy">~475 MB</span>
                      </div>
                      <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-purple-600 h-full rounded-full" style={{ width: "0.47%" }} />
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-200 flex justify-between font-bold text-xs">
                      <span className="text-navy">Total Current Used Space:</span>
                      <span className="text-navy">{hostingStats?.usedStorageMb ?? 594} MB (0.59 GB)</span>
                    </div>
                    <div className="flex justify-between font-bold text-xs text-green-700">
                      <span>Available Free Space:</span>
                      <span>{hostingStats?.freeStorageGb ?? 99.41} GB (99.41% Free)</span>
                    </div>
                  </div>
                </div>

                {/* Right Card: Technical Server Environment Specs */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                    <div className="flex items-center gap-2">
                      <Server className="w-4 h-4 text-gold" />
                      <h3 className="font-serif font-bold text-navy text-sm">Server Telemetry &amp; Network Specs</h3>
                    </div>
                    <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-sm border border-green-200">
                      Uptime: 99.99%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Primary Domain</span>
                      <span className="font-bold text-navy text-xs">beyondbookpublishing.com</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Server IP Address</span>
                      <span className="font-bold text-navy text-xs">{formData.hosting_settings?.serverIp || "172.67.182.94"}</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Data Center Location</span>
                      <span className="font-bold text-navy text-xs">US-East (Virginia, USA)</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">SSL Certificate</span>
                      <span className="font-bold text-green-700 text-xs flex items-center gap-1">
                        <Check className="w-3 h-3 text-green-600" /> Active (TLS 1.3 256-bit)
                      </span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Bandwidth Limit</span>
                      <span className="font-bold text-emerald-700 text-xs">Unlimited / Unmetered</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Network Port</span>
                      <span className="font-bold text-navy text-xs">1 Gbps Cloud Uplink</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Database Storage</span>
                      <span className="font-bold text-navy text-xs">Cloud Firestore + Live Cache</span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-150">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Automated Backups</span>
                      <span className="font-bold text-navy text-xs">Daily Snapshots (30 Days)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Editable Hosting Configuration Form */}
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-6">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-gold" />
                    <h3 className="font-serif font-bold text-navy text-sm">Configure Hosting Expiry &amp; Storage Settings</h3>
                  </div>
                  <span className="text-xs text-gray-500">Edit fields to update client-facing hosting info</span>
                </div>

                <div className="grid md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Hosting Plan Name</label>
                    <input
                      type="text"
                      value={formData.hosting_settings?.planName || "Enterprise NVMe SSD Cloud Hosting"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hosting_settings: {
                            ...(formData.hosting_settings || {
                              planName: "",
                              startDate: "2026-10-12",
                              expiryDate: "2027-10-12",
                              totalStorageGb: 100,
                              bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
                            }),
                            planName: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Start Date (kal se)</label>
                    <input
                      type="date"
                      value={formData.hosting_settings?.startDate || "2026-10-12"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hosting_settings: {
                            ...(formData.hosting_settings || {
                              planName: "Enterprise NVMe SSD Cloud Hosting",
                              startDate: "",
                              expiryDate: "2027-10-12",
                              totalStorageGb: 100,
                              bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
                            }),
                            startDate: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Expiration Date (1 Year)</label>
                    <input
                      type="date"
                      value={formData.hosting_settings?.expiryDate || "2027-10-12"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hosting_settings: {
                            ...(formData.hosting_settings || {
                              planName: "Enterprise NVMe SSD Cloud Hosting",
                              startDate: "2026-10-12",
                              expiryDate: "",
                              totalStorageGb: 100,
                              bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
                            }),
                            expiryDate: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Total Storage Quota (GB)</label>
                    <input
                      type="number"
                      value={formData.hosting_settings?.totalStorageGb || 100}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hosting_settings: {
                            ...(formData.hosting_settings || {
                              planName: "Enterprise NVMe SSD Cloud Hosting",
                              startDate: "2026-10-12",
                              expiryDate: "2027-10-12",
                              totalStorageGb: 100,
                              bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
                            }),
                            totalStorageGb: Number(e.target.value) || 100,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Bandwidth Allocation</label>
                    <input
                      type="text"
                      value={formData.hosting_settings?.bandwidth || "Unlimited (Unmetered 1Gbps Uplink)"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hosting_settings: {
                            ...(formData.hosting_settings || {
                              planName: "Enterprise NVMe SSD Cloud Hosting",
                              startDate: "2026-10-12",
                              expiryDate: "2027-10-12",
                              totalStorageGb: 100,
                              bandwidth: "",
                            }),
                            bandwidth: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">SSL Certificate Status</label>
                    <input
                      type="text"
                      value={formData.hosting_settings?.sslStatus || "Active & Secured (TLS 1.3 Auto-Renewing SSL)"}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          hosting_settings: {
                            ...(formData.hosting_settings || {
                              planName: "Enterprise NVMe SSD Cloud Hosting",
                              startDate: "2026-10-12",
                              expiryDate: "2027-10-12",
                              totalStorageGb: 100,
                              bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
                            }),
                            sslStatus: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label className="block font-bold text-gray-700 mb-1">Client Renewal Notes &amp; Instructions</label>
                  <textarea
                    rows={3}
                    value={
                      formData.hosting_settings?.clientNotes ||
                      "Your 1-year managed enterprise hosting package is active from October 12, 2026 to October 12, 2027. All website files, databases, and SSL certificates are covered under this term."
                    }
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        hosting_settings: {
                          ...(formData.hosting_settings || {
                            planName: "Enterprise NVMe SSD Cloud Hosting",
                            startDate: "2026-10-12",
                            expiryDate: "2027-10-12",
                            totalStorageGb: 100,
                            bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
                          }),
                          clientNotes: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-navy focus:outline-none"
                  />
                  <p className="text-[11px] text-gray-500 mt-1">
                    This note will be visible to client administrators so they understand the hosting duration and coverage.
                  </p>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleSaveAll()}
                    disabled={saveStatus === "saving"}
                    className="bg-navy hover:bg-gold text-white hover:text-navy text-xs font-extrabold px-6 py-2.5 rounded-lg transition-all cursor-pointer shadow-md flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saveStatus === "saving" ? "Saving Changes..." : "Save Hosting Configuration"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: SECURITY & TOOLS (Full Admin Only) ================= */}
          {activeTab === "tools" && adminRole === "full" && (
            <div className="space-y-6 animate-fade-in">
              <div className="pb-4 border-b border-gray-200">
                <h1 className="text-2xl font-serif font-black text-navy">Admin Security &amp; Tools</h1>
                <p className="text-gray-500 text-xs mt-1">
                  Manage Full Admin and SEO Limited Access credentials, download backups, or restore defaults.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Full Admin Password Change Card */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4 text-xs">
                  <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
                    <Lock className="w-4 h-4 text-gold" />
                    <h3 className="font-serif font-bold text-navy text-sm">Full Admin Username &amp; Password</h3>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Full Admin Username</label>
                      <input
                        type="text"
                        value={formData.admin_username || "admin"}
                        onChange={(e) => updateField("admin_username", e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-bold text-navy outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">New Full Admin Password</label>
                      <input
                        type="password"
                        value={newAdminPassword}
                        placeholder="Leave blank to keep current password"
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-mono outline-none text-navy"
                      />
                    </div>

                    <button
                      onClick={() => {
                        const updated = {
                          ...formData,
                          ...(newAdminPassword.trim() ? { admin_password: newAdminPassword.trim() } : {}),
                        };
                        if (!newAdminPassword.trim()) {
                          delete (updated as any).admin_password;
                        }
                        handleSaveAll(updated);
                        setNewAdminPassword("");
                      }}
                      className="bg-[#2271b1] hover:bg-[#135e96] text-white font-bold px-4 py-2 rounded text-xs transition-colors cursor-pointer"
                    >
                      Save Full Admin Credentials
                    </button>
                  </div>
                </div>

                {/* SEO Limited Account Management Card */}
                <div className="bg-white p-6 rounded-xl border border-sky-200 shadow-xs space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-sky-600" />
                      <h3 className="font-serif font-bold text-navy text-sm">SEO Limited Access (No Chat / No Leads)</h3>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      seoConfigured ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}>
                      {seoConfigured ? "Active" : "Not Set"}
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    Create or update the separate login ID and password for your SEO team. When signed in with this account, <strong>Form Inquiries (Leads)</strong>, <strong>Live Messenger (Chat)</strong>, <strong>Hosting</strong>, and <strong>Security &amp; Tools</strong> remain completely hidden and blocked.
                  </p>

                  {seoCredMessage && (
                    <div className={`p-2.5 rounded border text-[11px] ${
                      seoCredStatus === "error"
                        ? "bg-red-50 border-red-200 text-red-700"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}>
                      {seoCredMessage}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">SEO Login ID / Username</label>
                      <input
                        type="text"
                        value={seoCredUsername}
                        onChange={(e) => setSeoCredUsername(e.target.value)}
                        placeholder="e.g. seo"
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-bold text-navy outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-gray-700 mb-1">
                        {seoConfigured ? "New SEO Password (leave blank to keep current)" : "SEO Password (min 8 characters)"}
                      </label>
                      <input
                        type="password"
                        value={seoCredPassword}
                        onChange={(e) => setSeoCredPassword(e.target.value)}
                        placeholder={seoConfigured ? "Enter new password to reset" : "Set SEO password (min 8 chars)"}
                        className="w-full bg-gray-50 border border-gray-300 rounded p-2 font-mono outline-none text-navy"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveSeoCredentials}
                      disabled={seoCredStatus === "saving"}
                      className="bg-navy hover:bg-gold text-white hover:text-navy font-bold px-4 py-2 rounded text-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {seoCredStatus === "saving" ? "Saving SEO Access..." : "Save SEO ID & Password"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Backup & Tools Grid */}
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-3">
                  <Download className="w-6 h-6 text-gold" />
                  <h3 className="font-bold text-navy text-sm">Export Full Backup</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Download a single JSON file containing all 15 services, blogs, pricing, SEO, and images.
                  </p>
                  <button
                    onClick={handleExportData}
                    className="bg-navy hover:bg-gold text-white hover:text-navy text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer w-full"
                  >
                    Download JSON Backup
                  </button>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-3">
                  <Upload className="w-6 h-6 text-blue-600" />
                  <h3 className="font-bold text-navy text-sm">Import JSON Backup</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Upload a previously exported backup file to restore website content instantly.
                  </p>
                  <label className="bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer w-full text-center block">
                    Choose Backup File
                    <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
                  </label>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-3">
                  <RefreshCw className="w-6 h-6 text-red-600" />
                  <h3 className="font-bold text-navy text-sm">Factory Reset</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Reset all blogs, copy, and images back to original Beyond Book Publishing defaults.
                  </p>
                  <button
                    onClick={async () => {
                      if (window.confirm("Are you sure you want to reset everything back to default factory settings?")) {
                        isDirtyRef.current = false;
                        await resetToDefaults(authToken);
                        alert("Reset complete!");
                      }
                    }}
                    className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer w-full border border-red-200"
                  >
                    Reset to Factory Defaults
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
