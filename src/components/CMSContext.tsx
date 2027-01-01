import React, { createContext, useContext, useState, useEffect } from "react";
import { BlogPostItem, PortfolioBookItem, PricingPackageItem, TestimonialItem, CustomPageItem, HostingSettings, AgentProfileSettings, RedirectRule, CustomFieldPair, MediaItem } from "../types";
import { PORTFOLIO_BOOKS, PRICING_PACKAGES, TESTIMONIALS } from "../data/websiteData";
import { SERVICES, ServiceItem } from "../data/servicesData";

export interface CMSData {
  content_version?: string;
  // General SEO Settings
  seo_home_title: string;
  seo_home_desc: string;
  seo_home_h1: string;

  seo_about_title: string;
  seo_about_desc: string;
  seo_about_h1: string;

  seo_services_title: string;
  seo_services_desc: string;
  seo_services_h1: string;

  seo_portfolio_title: string;
  seo_portfolio_desc: string;
  seo_portfolio_h1: string;

  seo_pricing_title: string;
  seo_pricing_desc: string;
  seo_pricing_h1: string;

  seo_testimonials_title: string;
  seo_testimonials_desc: string;
  seo_testimonials_h1: string;

  seo_blog_title: string;
  seo_blog_desc: string;
  seo_blog_h1: string;

  seo_contact_title: string;
  seo_contact_desc: string;
  seo_contact_h1: string;

  site_keywords: string;
  canonical_url: string;
  og_image_url: string;
  google_analytics_id: string;
  gsc_verification_id?: string;
  gtm_container_id?: string;
  custom_head_scripts?: string;
  custom_body_scripts?: string;
  custom_schema_json?: string;
  custom_sitemap_xml?: string;
  custom_robots_txt?: string;

  // Centralized Global SEO & Indexation Control
  global_noindex: boolean;
  global_nofollow?: boolean;
  page_noindex?: Record<string, boolean>;
  global_meta_defaults?: {
    title_suffix?: string;
    default_meta_desc?: string;
    default_og_image?: string;
    default_author?: string;
    default_keywords?: string;
  };

  // Contact Info & Socials
  phone_number: string;
  contact_email: string;
  office_address: string;
  working_hours: string;
  facebook_url: string;
  twitter_url: string;
  instagram_url: string;
  linkedin_url: string;

  // Homepage Hero & Sections
  hero_eyebrow: string;
  hero_headline: string;
  hero_subtext: string;
  hero_phone: string;
  hero_ratingText: string;
  hero_ratingCount: string;
  hero_image_url: string;
  hero_image_alt: string;
  hero_bg_image: string;

  about_intro_img: string;
  about_intro_img_alt: string;
  about_headline: string;
  about_description: string;
  about_story_p1: string;
  about_story_p2: string;
  about_page_content?: {
    hero_eyebrow: string;
    hero_h1: string;
    hero_subtext: string;
    overview_heading: string;
    overview_paragraphs: string[];
    assist_heading: string;
    assist_paragraphs: string[];
    onestop_heading: string;
    onestop_paragraphs: string[];
    transparency_heading: string;
    transparency_paragraphs: string[];
  };

  contact_sidebar_img: string;
  contact_sidebar_img_alt: string;
  logo_img_alt: string;
  og_image_alt: string;
  footer_desc: string;

  // Header, Favicon & Branding
  favicon_url: string;
  logo_image_url: string;
  logo_text: string;
  logo_subtext: string;
  logo_domain_text: string;
  header_phone: string;
  header_show_phone?: boolean;
  header_cta_text: string;
  nav_links: Array<{ label: string; href: string }>;

  // Admin Security Credentials
  admin_username: string;
  admin_password: string;

  // Dynamic Collections managed by Client in Admin CMS:
  blogs: BlogPostItem[];
  services: ServiceItem[];
  pricingPackages: Record<string, PricingPackageItem[]>;
  testimonials: TestimonialItem[];
  portfolioBooks: PortfolioBookItem[];
  custom_pages?: CustomPageItem[];
  redirects?: RedirectRule[];
  page_extra_sections?: Record<string, string>;
  page_custom_fields?: Record<string, CustomFieldPair[]>;
  page_tags?: Record<string, string[]>;
  page_focus_keywords?: Record<string, string>;
  page_schema_map?: Record<string, string>;
  page_schema_type?: Record<string, string>;
  page_featured_images?: Record<string, { url: string; alt: string }>;
  media_library?: MediaItem[];
  hosting_settings?: HostingSettings;
  agent_profile?: AgentProfileSettings;
}

export const CONTENT_VERSION = "2026-12-31-wp-seo-v5";

export const LEGACY_DELETED_BLOG_SLUGS = new Set([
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

export const LEGACY_BLOG_REDIRECTS: RedirectRule[] = [
  {
    id: "redir-blog-index",
    from: "/blog",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog index -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-1",
    from: "/blog/ultimate-blueprint-self-publishing-2026",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-2",
    from: "/blog/how-to-hire-elite-ghostwriter-framework",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-3",
    from: "/blog/anatomy-of-a-bestselling-book-cover",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-4",
    from: "/blog/developmental-editing-vs-copy-editing-proofreading",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-5",
    from: "/blog/amazon-kdp-vs-ingramspark-hybrid-guide",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-6",
    from: "/blog/writing-a-captivating-memoir-guide",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-7",
    from: "/blog/book-marketing-that-generates-real-royalties",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-8",
    from: "/blog/the-authority-author-business-book-strategy",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-9",
    from: "/blog/audiobook-production-acx-findaway-guide",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-blog-10",
    from: "/blog/childrens-book-publishing-playbook",
    to: "/",
    type: 301,
    enabled: true,
    note: "Deleted legacy blog post -> Home",
    createdAt: "2026-12-31",
  },
  {
    id: "redir-testimonials",
    from: "/testimonials",
    to: "/faq",
    type: 301,
    enabled: true,
    note: "Consolidated Testimonials -> FAQ & Portfolio",
    createdAt: "2026-12-31",
  },
];

export const fallbackCMSData: CMSData = {
  content_version: CONTENT_VERSION,
  seo_home_title: "Beyond Book Publishing | Professional Ghostwriting, Editing & Book Publishing",
  seo_home_desc: "Beyond Book Publishing (BeyondBookpublishing.com) is your author-first publishing partner. Professional ghostwriting, editing, and distribution. Keep 100% royalties.",
  seo_home_h1: "Control Your Work, Share Your Voice, And Keep 100% Of Your Royalties",
  seo_about_title: "About Beyond Book Publishing | Our Story & Publishing Mission",
  seo_about_desc: "Discover how Beyond Book Publishing became the most trusted author-first publishing house. 100% royalties, master ghostwriters, and over 3,400 published books.",
  seo_about_h1: "Behind Our Dedicated Craftsmen & Publishing Guild",
  seo_services_title: "Professional Book Publishing & Ghostwriting Services",
  seo_services_desc: "Comprehensive publishing suite at Beyond Book Publishing. Ghost writing, book editing and proofreading, cover design, book marketing, and audiobook publishing.",
  seo_services_h1: "Our Comprehensive Publishing Suite",
  seo_portfolio_title: "Curated Publishing Portfolio | Beyond Book Publishing",
  seo_portfolio_desc: "Explore our award-winning library of ghostwritten, designed, and published books across multiple genres by Beyond Book Publishing.",
  seo_portfolio_h1: "Curated Publishing Portfolio",
  seo_pricing_title: "Transparent Publishing Investment & Packages",
  seo_pricing_desc: "Compare our budget-friendly writing, editing, marketing, and elite combo packages with absolute clarity at Beyond Book Publishing.",
  seo_pricing_h1: "Transparent Publishing Investment",
  seo_testimonials_title: "Publishing FAQ & Book Portfolio | Beyond Book Publishing",
  seo_testimonials_desc: "Answers to frequently asked publishing questions and our full portfolio of published books across every genre at Beyond Book Publishing.",
  seo_testimonials_h1: "Frequently Asked Questions & Published Book Portfolio",
  seo_blog_title: "Author Resource Center & Publishing Roadmaps | Beyond Book Publishing",
  seo_blog_desc: "Master guides on ghostwriting, manuscript editing, book cover design, Amazon KDP, ISBNs, and book marketing by Beyond Book Publishing.",
  seo_blog_h1: "Expert Publishing Insights & Author Guides",
  seo_contact_title: "Request Free Publishing Consultation | Beyond Book Publishing",
  seo_contact_desc: "Get in touch with Beyond Book Publishing today for a custom proposal, pricing estimates, and manuscript timelines.",
  seo_contact_h1: "Begin Your Bestseller Journey",

  site_keywords: "Beyond Book Publishing, BeyondBookpublishing.com, book publishing, ghostwriting services, self publishing, book editing, copy editing, proofreading, book cover design, book marketing, Amazon KDP, IngramSpark",
  canonical_url: "https://beyondbookpublishing.com",
  og_image_url: "/images/svc-ghostwriting.webp",
  google_analytics_id: "",
  gsc_verification_id: "",
  gtm_container_id: "",
  custom_head_scripts: "",
  custom_body_scripts: "",
  custom_sitemap_xml: "",
  custom_robots_txt: "User-agent: *\nDisallow: /\nSitemap: https://beyondbookpublishing.com/sitemap.xml",

  // Centralized Global SEO Defaults (Site-Wide NOINDEX Active as Requested)
  global_noindex: true,
  global_nofollow: true,
  page_noindex: {},
  global_meta_defaults: {
    title_suffix: " | Beyond Book Publishing",
    default_meta_desc: "Beyond Book Publishing (BeyondBookpublishing.com) provides premier book publishing, ghostwriting, editorial, design, and marketing services. Retain 100% royalties.",
    default_og_image: "/images/svc-ghostwriting.webp",
    default_author: "Beyond Book Publishing",
    default_keywords: "Beyond Book Publishing, BeyondBookpublishing.com, book publishing, ghostwriting services, self publishing, book editing, copy editing, proofreading, book cover design, book marketing, Amazon KDP, IngramSpark",
  },

  phone_number: "+1 (800) 555-0199",
  contact_email: "info@beyondbookpublishing.com",
  office_address: "Beyond Book Publishing Suite, Manhattan, New York, NY, USA",
  working_hours: "Monday - Friday: 9:00 AM - 6:00 PM EST",
  facebook_url: "",
  twitter_url: "",
  instagram_url: "",
  linkedin_url: "",

  hero_eyebrow: "Become A Self-Published Author:",
  hero_headline: "Control Your Work, Share Your Voice, And Keep 100% Of Your Royalties",
  hero_subtext: "Beyond Book Publishing (BeyondBookpublishing.com) pairs authors with a master guild of bestselling ghostwriters, veteran editors, and global distribution specialists. Keep 100% of your earnings, copyright, and creative freedom.",
  hero_phone: "+1 (800) 555-0199",
  hero_ratingText: "Rated 9.1 out of 10",
  hero_ratingCount: "3,428",
  hero_image_url: "/assets/writing-desk-CeaHrFGY.webp",
  hero_image_alt: "Beyond Book Publishing Editorial Desk",
  hero_bg_image: "/bg-hero.webp",

  about_intro_img: "/images/svc-ghostwriting.webp",
  about_intro_img_alt: "Beyond Book Publishing Manhattan editorial studio desk",
  about_headline: "About us — Beyond book publishing",
  about_description: "Beyond book publishing is intended to transform your book ideas into a completed drafts and then into published books. We have been working in this industry for more than a decade now.",
  about_story_p1: "Beyond book publishing is intended to transform your book ideas into a completed drafts and then into published books. We have been working in this industry for more than a decade now. We have team of selected professional editors, writers, marketers and publicists for you who can refine your book sentences for clarity and flow, designers will be doing cover designers develop the artwork for you.",
  about_story_p2: "Our publicist will help you to publish it on a variety of the platforms of publishing. Our services is based on the self publishing model and this is why you will be having all the royalties and copy rights of your book.",
  about_page_content: {
    hero_eyebrow: "Beyond Book Publishing",
    hero_h1: "About us",
    hero_subtext: "Beyond book publishing is intended to transform your book ideas into a completed drafts and then into published books. We have been working in this industry for more than a decade now.",
    overview_heading: "Transforming Your Book Ideas Into Published Books",
    overview_paragraphs: [
      "Beyond book publishing is intended to transform your book ideas into a completed drafts and then into published books. We have been working in this industry for more than a decade now. We have team of selected professional editors, writers, marketers and publicists for you who can refine your book sentences for clarity and flow, designers will be doing cover designers develop the artwork for you.",
      "Our publicist will help you to publish it on a variety of the platforms of publishing. Our services is based on the self publishing model and this is why you will be having all the royalties and  copy rights of your book. We make sure royalties are yours and we don’t keep any kind of book royalties.  Our consultants discuss all your project requirements first, because we want to discuss it in depth with you first. Once we are on  the same page and you want to sign up with us, we share and sign the contract. We make sure that the agreed service is in a documented form and we will be working according to it. The experts we got will be preparing your manuscript for print, e-readers, and audio-book applications. We got the publicists for you will be doing all the documents in submission and distribution to a variety of the publishing platforms with their set of requirements."
    ],
    assist_heading: "How We Assit Our Authors Publish With Confidence",
    assist_paragraphs: [
      "We believe in an in-house team and we do not outsource any project outside our company. Each and every member we have for you are super-friendly. Our team is a one stop-solution for your book writing, publishing, marketing, and distribution needs. We will be assisting you throughout your entire publishing journey. When you land upon the website for the very first time, our friendly consultants will be discussing on the chat support or the call and then you can share your thoughts with them. We ask you regarding your written outline/manuscript before we move on to the project contracts because a professional service of publishing must begin  curiosity regarding your characters, your argument, and the scope of the project for writing this specific book."
    ],
    onestop_heading: "One-Stop Solution For Your Publishing Help Under One Roof",
    onestop_paragraphs: [
      "Our professional team of experts for each role works in-house and under one roof. This business model makes any service dependable and eliminates the need to chase different service providers for the different technical services. We know how to execute your requests in the most accurate way while you always will be retaining the book royalties.",
      "Due to the integrated approach, you will not to consult multiple experts at our service and the dedicated account manger will be taking care of all the services you are looking for. So it does not matter what kind of service you are looking for, because the dedicated account manager will be the person who can work in all the genres and services like publishing , marketing, promotion, distribution, author website and audio book.  This is a common observation that new authors initially attempt to hire separate providers for different things like editing and proofreading, cover design, reformatting, and book distribution. This path will bring in the significant administrative burdens, because all the vendor operate within their own systems, time duration and pricing models. You may finish managing multiple relationships and dealings instead of focusing on the most important phase i.e your writing. We solve this issue by offering you different aspects of the book industry under one roof, thereby letting you to dedicate your focus to your book manuscript."
    ],
    transparency_heading: "Meeting Dealines and Hidden charges",
    transparency_paragraphs: [
      "We don’t believe in the hidden charges for your book project. There are no concealed charges or fees that will come following the signing-up process . The best part is all the features have been mentioned before in the contract and we will be accountable of meeting everything mentioned there. The process is very transparent that protects the integrity of the project with hundred percent privacy and ownership rights. We respect our clients who choose us among hundred and thousands of other services who offer the same kind of service and we have simplified the publishing process. Following the completion, we provide the source files of your custom cover design and the manuscript in different file formats for your record. This transparency will always be protecting your project, time and investment throughout the publishing course."
    ]
  },

  contact_sidebar_img: "/images/svc-author-website.webp",
  contact_sidebar_img_alt: "Beyond Book Publishing author consultation workspace",
  logo_img_alt: "Beyond Book Publishing Premium Logo",
  og_image_alt: "Beyond Book Publishing Author-First Services Share Card",
  footer_desc: "Beyond Book Publishing (BeyondBookpublishing.com) is an author-first publishing house. Providing professional ghostwriting, editing, cover design, and global distribution. Retain 100% of your royalties and copyright.",

  favicon_url: "/favicon.svg",
  logo_image_url: "",
  logo_text: "Beyond Book",
  logo_subtext: "Publishing",
  logo_domain_text: "BeyondBookpublishing.com",
  header_phone: "+1 (800) 555-0199",
  header_show_phone: true,
  header_cta_text: "Contact With Our Expert",
  nav_links: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Pricing", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],

  admin_username: "admin",
  admin_password: "RRAdmin786110@seo",

  blogs: [],
  services: SERVICES,
  pricingPackages: PRICING_PACKAGES,
  testimonials: TESTIMONIALS,
  portfolioBooks: PORTFOLIO_BOOKS,
  custom_pages: [],
  redirects: LEGACY_BLOG_REDIRECTS,
  page_extra_sections: {},
  page_custom_fields: {},
  page_tags: {},
  page_focus_keywords: {},
  page_schema_map: {},
  page_schema_type: {},
  page_featured_images: {},
  media_library: [],
  hosting_settings: {
    planName: "Enterprise NVMe SSD Cloud Hosting",
    startDate: "2026-10-12",
    expiryDate: "2027-10-12",
    totalStorageGb: 100,
    bandwidth: "Unlimited (Unmetered 1Gbps Uplink)",
    serverIp: "172.67.182.94",
    serverLocation: "US-East (Virginia, USA) / Global Edge CDN",
    sslStatus: "Active & Secured (TLS 1.3 Auto-Renewing SSL)",
    autoRenew: true,
    providerName: "Beyond Cloud Hosting Infrastructure",
    clientNotes: "1-Year Dedicated Managed Hosting Package. Daily automated backups and DDoS protection active.",
  },
  agent_profile: {
    name: "Sarah Jenkins",
    role: "Senior Publishing Consultant",
    department: "Author Advisory Guild",
    avatar: "/author-2.webp",
    welcomeMessage: "Hello! Welcome to Beyond Book Publishing. I'm your dedicated publishing consultant. Tell me about your book idea or manuscript!",
    statusText: "Online & ready to assist",
  },
};

export interface CMSContextType {
  data: CMSData;
  loading: boolean;
  dbConnected: boolean;
  syncStatus: "synced" | "saving" | "offline" | "connecting";
  saveData: (newData: CMSData, authToken?: string) => Promise<boolean>;
  refresh: () => Promise<void>;
  clearCache: (authToken?: string) => Promise<boolean>;
  updateBlog: (blog: BlogPostItem) => Promise<boolean>;
  deleteBlog: (slug: string) => Promise<boolean>;
  addBlog: (blog: BlogPostItem) => Promise<boolean>;
  resetToDefaults: (authToken?: string) => Promise<boolean>;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

const CMS_CACHE_KEY = "bbp_cms_cache_v10";

const DELETED_SERVICE_SLUGS = new Set([
  "book-trailer",
  "print-on-demand",
  "copy-editing",
  "proofreading",
]);

const RENAMED_SERVICE_SLUGS: Record<string, string> = {
  "social-media-marketing": "book-marketing",
  "audiobook-production": "audiobook-publishing",
  "biography-writing": "autobiography-publishing",
};

const LEGACY_SERVICE_IMGS = new Set([
  "/service-ghostwriting.webp",
  "/svc-book-writing.webp",
  "/gal-bookwrite-2.webp",
  "/gal-social-2.webp",
  "/service-publishing.webp",
  "/children-cover-1.webp",
  "/service-editing.webp",
  "/service-cover-design.webp",
  "/service-audiobook.webp",
  "/svc-author-website.webp",
  "/service-marketing.webp",
]);

const fixWebpStatic = (url?: string): string => {
  if (!url) return "";
  if (url.includes("writing-desk-CeaHrFGY.png")) return url.replace(".png", ".webp");
  if (url.includes("hero-1-BCRMWL0r.png")) return url.replace(".png", ".webp");
  if (url.includes("hero-2-CMx4LXdS.png")) return url.replace(".png", ".webp");
  if (url.includes("bg-hero.png")) return url.replace(".png", ".webp");
  if (url.includes("bg-cta.png")) return url.replace(".png", ".webp");
  return url;
};

const mergeCMSDataStatic = (remote: Partial<CMSData>, base: CMSData = fallbackCMSData): CMSData => {
  const isVerbatimUpgrade = !remote.content_version || remote.content_version < "2026-12-09";

  // 1. Clean deleted services, migrate renamed slugs, and guarantee latest verbatim editorialContent
  let mergedServices: ServiceItem[] = base.services;
  if (remote.services && remote.services.length > 0) {
    const bySlug = new Map<string, ServiceItem>();

    for (const rawSvc of remote.services) {
      if (DELETED_SERVICE_SLUGS.has(rawSvc.slug)) continue;
      const canonicalSlug = RENAMED_SERVICE_SLUGS[rawSvc.slug] || rawSvc.slug;
      const baseSvc = base.services.find((s) => s.slug === canonicalSlug);

      const resolvedImg =
        baseSvc && (isVerbatimUpgrade || !rawSvc.img || LEGACY_SERVICE_IMGS.has(rawSvc.img) || rawSvc.img.includes("unsplash.com"))
          ? baseSvc.img
          : rawSvc.img;

      if (baseSvc) {
        const forceVerbatim = isVerbatimUpgrade || Boolean(baseSvc.editorialContent && !rawSvc.editorialContent);
        const wasRenamed = canonicalSlug !== rawSvc.slug;
        bySlug.set(canonicalSlug, {
          ...rawSvc,
          slug: canonicalSlug,
          title: wasRenamed || forceVerbatim ? baseSvc.title : rawSvc.title,
          category: baseSvc.category,
          img: resolvedImg,
          tagline: forceVerbatim ? baseSvc.tagline : rawSvc.tagline,
          description: forceVerbatim ? baseSvc.description : rawSvc.description,
          metaTitle: baseSvc.metaTitle || rawSvc.metaTitle,
          metaDesc: baseSvc.metaDesc || rawSvc.metaDesc,
          benefits: forceVerbatim ? baseSvc.benefits : rawSvc.benefits,
          whyChoose: forceVerbatim ? baseSvc.whyChoose : rawSvc.whyChoose,
          gallery: forceVerbatim || canonicalSlug === "childrens-book-writing" ? baseSvc.gallery : rawSvc.gallery,
          relatedServices: baseSvc.relatedServices,
          editorialContent: forceVerbatim ? baseSvc.editorialContent : (rawSvc.editorialContent || baseSvc.editorialContent),
        });
      } else {
        bySlug.set(canonicalSlug, { ...rawSvc, slug: canonicalSlug, img: resolvedImg });
      }
    }

    // Ensure all canonical base services exist (including newly added book-publishing & autobiography-publishing) in base order
    const ordered: ServiceItem[] = [];
    for (const baseSvc of base.services) {
      ordered.push(bySlug.get(baseSvc.slug) || baseSvc);
      bySlug.delete(baseSvc.slug);
    }
    for (const extra of bySlug.values()) {
      ordered.push(extra);
    }
    mergedServices = ordered;
  }

  // 2. Legacy blog cleanup: strip deleted legacy default posts when upgrading or keep exact saved CMS blogs (never resurrect deleted blogs)
  const isBlogCleanupUpgrade = !remote.content_version || remote.content_version < "2026-12-31-wp-seo-v5";
  const rawRemoteBlogs: BlogPostItem[] = Array.isArray(remote.blogs) ? remote.blogs : [];
  const filteredRemoteBlogs = isBlogCleanupUpgrade
    ? rawRemoteBlogs.filter((b) => !LEGACY_DELETED_BLOG_SLUGS.has((b.slug || "").trim()))
    : rawRemoteBlogs;

  const mergedBlogs: BlogPostItem[] = filteredRemoteBlogs.map((remoteBlog) => {
    const fixedContent = remoteBlog.content
      ? remoteBlog.content
          .replace(/\/services\/biography-writing/g, "/services/autobiography-publishing")
          .replace(/\/services\/ebook-publishing-publishing/g, "/services/ebook-publishing")
          .replace(/\/services\/social-media-marketing/g, "/services/book-marketing")
          .replace(/\/services\/audiobook-production/g, "/services/audiobook-publishing")
          .replace(/\/services\/(copy-editing|proofreading)\b/g, "/services/book-editing-and-proofreading")
          .replace(/\/services\/print-on-demand\b/g, "/services/book-publishing")
          .replace(/\/services\/book-trailer\b/g, "/services/book-marketing")
      : "";
    return { ...remoteBlog, content: fixedContent };
  });

  // 2b. Merge redirects cleanly (seed deleted legacy blog redirects once on upgrade, preserve any user edits/deletions afterward)
  const normalizeRedirectPath = (p: string) => {
    const trimmed = (p || "").trim();
    if (!trimmed) return "/";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return withLeading.length > 1 ? withLeading.replace(/\/+$/, "") : "/";
  };

  let mergedRedirects: RedirectRule[] = Array.isArray(remote.redirects)
    ? remote.redirects
    : LEGACY_BLOG_REDIRECTS;
  if (isBlogCleanupUpgrade) {
    const existingFroms = new Set(
      (Array.isArray(remote.redirects) ? remote.redirects : []).map((r) =>
        normalizeRedirectPath(r.from).toLowerCase()
      )
    );
    const missingLegacy = LEGACY_BLOG_REDIRECTS.filter(
      (lr) => !existingFroms.has(normalizeRedirectPath(lr.from).toLowerCase())
    );
    mergedRedirects = [
      ...(Array.isArray(remote.redirects) ? remote.redirects : []),
      ...missingLegacy,
    ];
  }

  // Clear stale custom_sitemap_xml referencing deleted legacy blog posts or /testimonials
  const resolvedCustomSitemap =
    remote.custom_sitemap_xml &&
    (remote.custom_sitemap_xml.includes("ultimate-blueprint-self-publishing-2026") ||
      remote.custom_sitemap_xml.includes("/testimonials"))
      ? ""
      : remote.custom_sitemap_xml || "";

  // 3. Upgrade legacy Unsplash testimonial avatars to crisp local avatars
  const mergedTestimonials: TestimonialItem[] =
    remote.testimonials && remote.testimonials.length > 0
      ? remote.testimonials.map((t, idx) => {
          const baseT = base.testimonials[idx % base.testimonials.length];
          const resolvedAvatar =
            !t.avatar || t.avatar.includes("images.unsplash.com") ? baseT.avatar : t.avatar;
          return { ...t, avatar: resolvedAvatar };
        })
      : base.testimonials;

  // 4. Upgrade portfolioBooks if stale content_version or missing newly added covers
  const hasLatestCovers =
    !isVerbatimUpgrade &&
    Array.isArray(remote.portfolioBooks) &&
    remote.portfolioBooks.some((b) => b.img === "/books/kids-book-7.webp");
  const mergedPortfolio: PortfolioBookItem[] =
    remote.portfolioBooks && remote.portfolioBooks.length > 0 && hasLatestCovers
      ? remote.portfolioBooks
      : base.portfolioBooks;

  // 5. Upgrade stale nav_links so Testimonials becomes FAQ (/faq) and Blog is removed
  const mergedNavLinks =
    remote.nav_links && remote.nav_links.length > 0
      ? remote.nav_links
          .filter(
            (item) =>
              item.label.trim().toLowerCase() !== "blog" &&
              item.href.trim().toLowerCase() !== "/blog"
          )
          .map((item) =>
            item.label.trim().toLowerCase() === "testimonials" || item.href.trim().toLowerCase() === "/testimonials"
              ? { label: "FAQ", href: "/faq" }
              : item
          )
      : base.nav_links;

  // 5b. Restrict pricingPackages strictly to Publishing & Writing
  const rawPricing = !isVerbatimUpgrade && remote.pricingPackages ? remote.pricingPackages : base.pricingPackages;
  const mergedPricingPackages: Record<string, PricingPackageItem[]> = {
    Publishing: rawPricing.Publishing || base.pricingPackages.Publishing,
    Writing: rawPricing.Writing || base.pricingPackages.Writing,
  };

  // 6. Upgrade legacy stale About Us strings automatically when outdated content_version
  const hasLegacyAbout =
    isVerbatimUpgrade ||
    !remote.about_page_content ||
    (typeof remote.about_story_p1 === "string" &&
      remote.about_story_p1.includes("born out of frustration"));

  const resolvedAboutContent = isVerbatimUpgrade
    ? base.about_page_content
    : remote.about_page_content
    ? { ...base.about_page_content!, ...remote.about_page_content }
    : base.about_page_content;

  const resolvedAboutImg =
    !remote.about_intro_img || remote.about_intro_img.includes("images.unsplash.com")
      ? base.about_intro_img
      : fixWebpStatic(remote.about_intro_img);

  const resolvedAgentProfile = remote.agent_profile
    ? {
        ...base.agent_profile!,
        ...remote.agent_profile,
        avatar:
          !remote.agent_profile.avatar || remote.agent_profile.avatar.includes("images.unsplash.com")
            ? base.agent_profile!.avatar
            : remote.agent_profile.avatar,
      }
    : base.agent_profile;

  return {
    ...base,
    ...remote,
    content_version: CONTENT_VERSION,
    nav_links: mergedNavLinks,
    about_headline: hasLegacyAbout
      ? base.about_headline
      : remote.about_headline || base.about_headline,
    about_description: hasLegacyAbout
      ? base.about_description
      : remote.about_description || base.about_description,
    about_story_p1: hasLegacyAbout
      ? base.about_story_p1
      : remote.about_story_p1 || base.about_story_p1,
    about_story_p2: hasLegacyAbout
      ? base.about_story_p2
      : remote.about_story_p2 || base.about_story_p2,
    about_page_content: resolvedAboutContent,
    hero_image_url: fixWebpStatic(remote.hero_image_url) || base.hero_image_url,
    hero_bg_image: fixWebpStatic(remote.hero_bg_image) || base.hero_bg_image,
    about_intro_img: resolvedAboutImg,
    blogs: mergedBlogs,
    services: mergedServices,
    redirects: mergedRedirects,
    custom_sitemap_xml: resolvedCustomSitemap,
    page_extra_sections:
      remote.page_extra_sections && typeof remote.page_extra_sections === "object"
        ? remote.page_extra_sections
        : base.page_extra_sections || {},
    page_custom_fields:
      remote.page_custom_fields && typeof remote.page_custom_fields === "object"
        ? remote.page_custom_fields
        : base.page_custom_fields || {},
    page_tags:
      remote.page_tags && typeof remote.page_tags === "object"
        ? remote.page_tags
        : base.page_tags || {},
    page_focus_keywords:
      remote.page_focus_keywords && typeof remote.page_focus_keywords === "object"
        ? remote.page_focus_keywords
        : base.page_focus_keywords || {},
    page_schema_map:
      remote.page_schema_map && typeof remote.page_schema_map === "object"
        ? remote.page_schema_map
        : base.page_schema_map || {},
    page_schema_type:
      remote.page_schema_type && typeof remote.page_schema_type === "object"
        ? remote.page_schema_type
        : base.page_schema_type || {},
    page_featured_images:
      remote.page_featured_images && typeof remote.page_featured_images === "object"
        ? remote.page_featured_images
        : base.page_featured_images || {},
    media_library: Array.isArray(remote.media_library) ? remote.media_library : (base.media_library || []),
    favicon_url:
      !remote.favicon_url || remote.favicon_url === "/favicon.ico"
        ? base.favicon_url
        : remote.favicon_url,
    seo_portfolio_title:
      remote.seo_portfolio_title && !remote.seo_portfolio_title.includes("Bestselling") && !remote.seo_portfolio_title.includes("Bestsellers")
        ? remote.seo_portfolio_title
        : base.seo_portfolio_title,
    pricingPackages: mergedPricingPackages,
    testimonials: mergedTestimonials,
    portfolioBooks: mergedPortfolio,
    custom_pages: Array.isArray(remote.custom_pages) ? remote.custom_pages : (base.custom_pages || []),
    header_show_phone: remote.header_show_phone !== undefined ? remote.header_show_phone : true,
    hosting_settings: remote.hosting_settings ? { ...base.hosting_settings, ...remote.hosting_settings } : base.hosting_settings,
    agent_profile: resolvedAgentProfile,
  };
};

const readCachedCMS = (): CMSData => {
  if (typeof window === "undefined") return fallbackCMSData;
  try {
    const raw = localStorage.getItem(CMS_CACHE_KEY);
    if (raw) {
      return mergeCMSDataStatic(JSON.parse(raw));
    }
  } catch {
    // ignore corrupted cache
  }
  return fallbackCMSData;
};

const writeCachedCMS = (cmsData: CMSData) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(cmsData));
  } catch {
    // ignore storage quota errors
  }
};

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<CMSData>(readCachedCMS);
  const [loading, setLoading] = useState(false);
  const [dbConnected, setDbConnected] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"synced" | "saving" | "offline" | "connecting">("connecting");

  const refreshFromAPI = async (): Promise<CMSData | null> => {
    try {
      const res = await fetch(`/api/admin/content?_t=${Date.now()}`, {
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache",
        },
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("Could not load dynamic CMS values from server API:", err);
    }
    return null;
  };

  const mergeCMSData = mergeCMSDataStatic;

  const refresh = async () => {
    try {
      const { db } = await import("../lib/firebase");
      const { doc, getDoc } = await import("firebase/firestore");
      const cmsDocRef = doc(db, "cms", "website_content");
      const snap = await getDoc(cmsDocRef);
      if (snap.exists()) {
        const firestoreData = snap.data() as Partial<CMSData>;
        const merged = mergeCMSData(firestoreData);
        setData(merged);
        writeCachedCMS(merged);
        setDbConnected(true);
        setSyncStatus("synced");
      } else {
        const serverJson = await refreshFromAPI();
        if (serverJson) {
          const merged = mergeCMSData(serverJson);
          setData(merged);
          writeCachedCMS(merged);
        }
      }
    } catch (err) {
      console.warn("Could not load from Firestore, falling back to server:", err);
      const serverJson = await refreshFromAPI();
      if (serverJson) {
        const merged = mergeCMSData(serverJson);
        setData(merged);
        writeCachedCMS(merged);
      }
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (newData: CMSData, authToken?: string): Promise<boolean> => {
    setSyncStatus("saving");
    let firestoreSuccess = false;
    let apiSuccess = false;

    // Strip all `undefined` keys recursively — Firestore rejects undefined field values!
    const sanitizedPayload = JSON.parse(
      JSON.stringify({
        ...newData,
        content_version: CONTENT_VERSION,
        updatedAt: new Date().toISOString(),
      })
    );
    delete sanitizedPayload.admin_password;

    // Apply optimistic state & local cache immediately so platform updates feel instant
    const optimisticMerged = mergeCMSData(sanitizedPayload);
    setData(optimisticMerged);
    writeCachedCMS(optimisticMerged);

    // 1. Permanently Save to Firebase Firestore + Synchronize Server API in parallel
    const firestoreTask = (async () => {
      try {
        const { db } = await import("../lib/firebase");
        const { doc, setDoc } = await import("firebase/firestore");
        const cmsDocRef = doc(db, "cms", "website_content");
        await setDoc(cmsDocRef, sanitizedPayload, { merge: true });
        firestoreSuccess = true;
        setDbConnected(true);
        setSyncStatus("synced");
      } catch (err) {
        console.error("Failed to save CMS data to Firestore:", err);
      }
    })();

    const apiTask = (async () => {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (authToken) headers.Authorization = `Bearer ${authToken}`;
        const res = await fetch("/api/admin/content", {
          method: "POST",
          headers,
          signal: AbortSignal.timeout(4500),
          body: JSON.stringify(newData.admin_password ? { ...sanitizedPayload, admin_password: newData.admin_password } : sanitizedPayload),
        });
        if (res.ok) apiSuccess = true;
      } catch (err) {
        console.warn("Server backup sync warning:", err);
      }
    })();

    await Promise.allSettled([firestoreTask, apiTask]);

    if (firestoreSuccess || apiSuccess) {
      setSyncStatus("synced");
      return true;
    }
    setSyncStatus("offline");
    return false;
  };

  const updateBlog = async (updatedBlog: BlogPostItem): Promise<boolean> => {
    const newBlogs = data.blogs.map((b) =>
      b.slug === updatedBlog.slug ? updatedBlog : b
    );
    const updated = { ...data, blogs: newBlogs };
    return await saveData(updated);
  };

  const deleteBlog = async (slugToDelete: string): Promise<boolean> => {
    const newBlogs = data.blogs.filter((b) => b.slug !== slugToDelete);
    const updated = { ...data, blogs: newBlogs };
    return await saveData(updated);
  };

  const addBlog = async (newBlog: BlogPostItem): Promise<boolean> => {
    const newBlogs = [newBlog, ...data.blogs];
    const updated = { ...data, blogs: newBlogs };
    return await saveData(updated);
  };

  const resetToDefaults = async (authToken?: string): Promise<boolean> => {
    return await saveData(fallbackCMSData, authToken);
  };

  const clearCache = async (authToken?: string): Promise<boolean> => {
    setSyncStatus("saving");
    try {
      // 1. Clear client caches
      if (typeof window !== "undefined") {
        try {
          sessionStorage.removeItem("bbp_visitor_geo");
          sessionStorage.removeItem("bbp_chat_session_id");
          sessionStorage.removeItem("chat-seen");
          localStorage.removeItem("bbp_cached_cms");
          localStorage.removeItem(CMS_CACHE_KEY);
        } catch (e) {}
      }

      // 2. Call server endpoint to purge memory cache
      try {
        const headers: Record<string, string> = {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          "Pragma": "no-cache",
        };
        if (authToken) headers.Authorization = `Bearer ${authToken}`;
        await fetch("/api/admin/clear-cache", {
          method: "POST",
          headers,
        });
      } catch (e) {}

      // 3. Force re-fetch newest document from Firestore
      await refresh();
      setSyncStatus("synced");
      return true;
    } catch (err) {
      console.error("Error clearing cache:", err);
      setSyncStatus("offline");
      return false;
    }
  };

  // Real-time Firestore sync listener (immediate on /admin; deferred to idle on public pages for fast mobile LCP)
  useEffect(() => {
    let unsub: (() => void) | undefined;
    let isCancelled = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;

    const initFirestoreSync = async () => {
      try {
        const { db } = await import("../lib/firebase");
        const { doc, onSnapshot, setDoc } = await import("firebase/firestore");
        if (isCancelled) return;
        const cmsDocRef = doc(db, "cms", "website_content");

        unsub = onSnapshot(
          cmsDocRef,
          (snapshot) => {
            if (isCancelled) return;
            if (snapshot.exists()) {
              const firestoreData = snapshot.data() as Partial<CMSData>;
              const merged = mergeCMSData(firestoreData);
              setData(merged);
              writeCachedCMS(merged);
              setDbConnected(true);
              setSyncStatus("synced");
            } else {
              refreshFromAPI().then((localContent) => {
                if (isCancelled) return;
                const initialContent = localContent || fallbackCMSData;
                setDoc(cmsDocRef, {
                  ...initialContent,
                  updatedAt: new Date().toISOString(),
                })
                  .then(() => {
                    const merged = mergeCMSData(initialContent);
                    setData(merged);
                    writeCachedCMS(merged);
                    setDbConnected(true);
                    setSyncStatus("synced");
                  })
                  .catch(() => {});
              });
            }
          },
          (error) => {
            console.warn("Firestore snapshot error, utilizing fallback API:", error);
            setDbConnected(false);
            setSyncStatus("offline");
            refreshFromAPI().then((json) => {
              if (json && !isCancelled) {
                const merged = mergeCMSData(json);
                setData(merged);
                writeCachedCMS(merged);
              }
            });
          }
        );
      } catch (err) {
        console.warn("Error setting up Firestore listener:", err);
      }
    };

    initFirestoreSync();

    return () => {
      isCancelled = true;
      if (idleTimer) clearTimeout(idleTimer);
      if (unsub) unsub();
    };
  }, []);

  return (
    <CMSContext.Provider
      value={{
        data,
        loading,
        dbConnected,
        syncStatus,
        saveData,
        refresh,
        clearCache,
        updateBlog,
        deleteBlog,
        addBlog,
        resetToDefaults,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error("useCMS must be used within a CMSProvider");
  }
  return context;
};
