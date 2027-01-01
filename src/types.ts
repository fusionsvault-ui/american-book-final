// Shared TypeScript Types for Beyond Book Publishing (BeyondBookpublishing.com)

export interface ServiceProcessStep {
  step: string;
  desc: string;
}

export interface ServiceExample {
  title: string;
  desc: string;
}

export interface CustomFieldPair {
  key: string;
  value: string;
}

export interface MediaItem {
  id: string;
  url: string;
  title: string;
  alt: string;
  caption?: string;
  uploadedAt?: string;
}

export interface ServiceItem {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  img: string;
  imgAlt?: string;
  metaTitle?: string;
  metaDesc?: string;
  focusKeywords?: string;
  schemaType?: string;
  schemaMarkup?: string;
  noindex?: boolean;
  tags?: string[];
  customFields?: CustomFieldPair[];
  gallery: string[];
  description: string;
  benefits: string[];
  process: ServiceProcessStep[];
  examples: ServiceExample[];
  results: string[];
  faq: Array<{ q: string; a: string }>;
  relatedServices: string[];
}

export interface TestimonialItem {
  quote: string;
  name: string;
  title: string;
  avatar: string;
}

export interface AuthorItem {
  name: string;
  genre: string;
  img: string;
}

export interface TeamMemberItem {
  name: string;
  role: string;
  img: string;
  bio: string;
}

export interface PortfolioBookItem {
  img: string;
  title: string;
  author: string;
  genre: string;
  rating: string;
  year: string;
}

export interface PricingPackageItem {
  name: string;
  price: string;
  period: string;
  badge?: string;
  features: string[];
  cta: string;
}

export interface BlogPostItem {
  id?: string;
  slug: string;
  title: string;
  status?: "published" | "draft";
  category: string;
  excerpt: string;
  content: string;
  author: string;
  authorRole: string;
  date: string;
  readTime: string;
  img: string;
  imgAlt?: string;
  metaTitle?: string;
  metaDesc?: string;
  focusKeywords?: string;
  schemaType?: string;
  schemaMarkup?: string;
  noindex?: boolean;
  tags?: string[];
  customFields?: CustomFieldPair[];
}

export interface CustomPageItem {
  id: string;
  slug: string;
  title: string;
  status: "published" | "draft";
  heroHeadline?: string;
  heroSubheadline?: string;
  content: string;
  excerpt?: string;
  featuredImg?: string;
  featuredImgAlt?: string;
  metaTitle?: string;
  metaDesc?: string;
  focusKeywords?: string;
  schemaType?: string;
  schemaMarkup?: string;
  noindex?: boolean;
  tags?: string[];
  customFields?: CustomFieldPair[];
  showInHeaderNav?: boolean;
  showInFooter?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HostingSettings {
  planName: string;
  startDate: string;
  expiryDate: string;
  totalStorageGb: number;
  bandwidth: string;
  serverIp?: string;
  serverLocation?: string;
  sslStatus?: string;
  autoRenew?: boolean;
  providerName?: string;
  clientNotes?: string;
}

export interface RedirectRule {
  id: string;
  from: string;
  to: string;
  type: 301 | 302;
  enabled?: boolean;
  note?: string;
  hits?: number;
  createdAt?: string;
}

export interface AgentProfileSettings {
  name: string;
  role: string;
  avatar: string;
  welcomeMessage?: string;
  department?: string;
  statusText?: string;
}


