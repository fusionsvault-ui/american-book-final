// Website Data Configurations for Beyond Book Publishing (BeyondBookpublishing.com)
import {
  TestimonialItem,
  AuthorItem,
  TeamMemberItem,
  PortfolioBookItem,
  PricingPackageItem,
  BlogPostItem
} from "../types";

export type { TestimonialItem, AuthorItem, TeamMemberItem, PortfolioBookItem, PricingPackageItem, BlogPostItem };

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote: "Working with Beyond Book Publishing was a transformative experience. They brought my story to life with an elegance and precision I couldn't have achieved on my own. Retaining 100% of my royalties made all the difference.",
    name: "Sarah Johnson",
    title: "Bestselling Memoir Author",
    avatar: "/author-2.webp"
  },
  {
    quote: "The ghostwriting team at Beyond Book Publishing was extraordinarily professional and captured my authentic leadership voice. My business strategy book hit the Amazon Top 10 Bestseller list within three weeks of launch.",
    name: "Michael Rodriguez",
    title: "CEO & Bestselling Author",
    avatar: "/author-1.webp"
  },
  {
    quote: "From initial concept outline to global distribution across IngramSpark and Amazon KDP, every phase was transparent and stress-free. Beyond Book Publishing is the benchmark for modern author-first publishing.",
    name: "Jennifer Lee",
    title: "Fiction & Sci-Fi Novelist",
    avatar: "/author-6.webp"
  }
];

export const FEATURED_AUTHORS: AuthorItem[] = [
  { name: "James Carter", genre: "Thriller & Suspense", img: "/author-1.webp" },
  { name: "Amara Williams", genre: "Contemporary Romance", img: "/author-2.webp" },
  { name: "David Chen", genre: "Hard Sci-Fi & Speculative", img: "/author-3.webp" },
  { name: "Linda Foster", genre: "Memoir & Biography", img: "/author-4.webp" },
  { name: "Carlos Rivera", genre: "Business & Leadership", img: "/author-5.webp" },
  { name: "Yuki Tanaka", genre: "Literary Fiction", img: "/author-6.webp" }
];

export const TEAM_MEMBERS: TeamMemberItem[] = [
  {
    name: "Jonathan M. Blake",
    role: "Founder & Executive Director",
    img: "/author-1.webp",
    bio: "20+ years steering publishing operations across Manhattan houses and modern author-first imprints. Champion of 100% author royalties."
  },
  {
    name: "Sarah E. Collins",
    role: "Head of Ghostwriting Guild",
    img: "/author-2.webp",
    bio: "NYT bestselling ghostwriter with 80+ commercially published fiction and non-fiction titles under NDA."
  },
  {
    name: "Marcus D. Wright",
    role: "Senior Editorial Director",
    img: "/author-3.webp",
    bio: "Former senior acquisitions editor guiding manuscripts from developmental structuring to pristine line precision."
  },
  {
    name: "Amanda R. Foster",
    role: "Global Distribution Strategist",
    img: "/author-4.webp",
    bio: "Architect of worldwide print, digital, and library catalogue distribution networks spanning 40,000+ retail outlets."
  },
  {
    name: "Daniel H. Torres",
    role: "Creative Director & Cover Lead",
    img: "/author-5.webp",
    bio: "Award-winning book cover art director featured in Publishers Weekly, Shelf Awareness, and Book Riot."
  },
  {
    name: "Lisa C. Nguyen",
    role: "Author Success Manager",
    img: "/author-6.webp",
    bio: "Dedicated concierge ensuring seamless chapter delivery milestones, transparent revisions, and stress-free launch execution."
  }
];

export const PORTFOLIO_BOOKS: PortfolioBookItem[] = [
  // Children's Books (14 Unique Covers — Picture Books, Personalized Adventures & Early Readers)
  { img: "/books/kids-book-7.webp", title: "The Brave Little Explorer", author: "Hannah Brooks", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/kids-book-8.webp", title: "Benny's Big Ocean Voyage", author: "Oliver Bennett", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/new-book-9.webp", title: "Captain Green and the Plastic Scene", author: "Evelyn Doodles & Danny Deeptown", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/new-book-11.webp", title: "The Night Visitor: Animals Found in My Yard", author: "Susan Martin", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/kids-book-1.webp", title: "Goodnight Little Star", author: "Clara Holloway", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/kids-book-2.webp", title: "Mia the Forest Explorer", author: "Hannah Brooks", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/kids-book-3.webp", title: "Barnaby Blast Off!", author: "Sara Lee & Leo Lynx", genre: "Children's Books", rating: "4.8", year: "2026" },
  { img: "/books/kids-book-4.webp", title: "Coral Reef Wonders", author: "Maya Lin", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/kids-book-5.webp", title: "The Secret Oak Treehouse", author: "Oliver Bennett", genre: "Children's Books", rating: "4.9", year: "2026" },
  { img: "/books/kids-book-6.webp", title: "My First Animal Adventure", author: "Emily Parker", genre: "Children's Books", rating: "4.8", year: "2026" },
  { img: "/children-cover-1.webp", title: "The Little Star Catcher", author: "Nora Evans", genre: "Children's Books", rating: "4.9", year: "2025" },
  { img: "/children-cover-2.webp", title: "Adventures in Whisper Woods", author: "Lucas Gray", genre: "Children's Books", rating: "4.8", year: "2025" },
  { img: "/children-cover-3.webp", title: "Professor Paws' Big Day", author: "Chloe Adams", genre: "Children's Books", rating: "4.8", year: "2025" },
  { img: "/children-cover-4.webp", title: "The Rainbow Balloon", author: "Sophia Carter", genre: "Children's Books", rating: "4.9", year: "2025" },

  // Memoir & Biography (5 Unique Covers)
  { img: "/books/new-book-3.webp", title: "Coming to Africa: Historical Figures in the Founding of Liberia", author: "Gbitee Doryen Gbitee", genre: "Memoir & Biography", rating: "4.9", year: "2026" },
  { img: "/book-cover-6.webp", title: "Rise Above Wilderness", author: "Kenneth Smith", genre: "Memoir & Biography", rating: "4.9", year: "2025" },
  { img: "/assets/literary-BrcDpQdZ.webp", title: "The Quiet Keeper", author: "Elara Vance", genre: "Memoir & Biography", rating: "4.9", year: "2025" },
  { img: "/genre-memoir-1.webp", title: "Sunrise Over America", author: "Linda Foster", genre: "Memoir & Biography", rating: "4.9", year: "2025" },
  { img: "/genre-memoir.webp", title: "Footsteps Home", author: "Arthur Mercer", genre: "Memoir & Biography", rating: "4.8", year: "2025" },

  // Romance (5 Unique Covers)
  { img: "/books/romance-book-1.webp", title: "Autumn Letters in Paris", author: "Clara Bell", genre: "Romance", rating: "4.9", year: "2026" },
  { img: "/books/new-book-4.webp", title: "Tomorrow Never Comes (Vol. 1 & 2)", author: "Larry Bynum", genre: "Romance", rating: "4.9", year: "2026" },
  { img: "/assets/hero-3-DOROJ8Qu.webp", title: "Golden Hour", author: "Amelia Rose", genre: "Romance", rating: "4.8", year: "2025" },
  { img: "/genre-romance-1.webp", title: "Midnight in Manhattan", author: "Clara Bell", genre: "Romance", rating: "4.8", year: "2025" },
  { img: "/genre-romance.webp", title: "Letters Across Autumn", author: "Julianne Hart", genre: "Romance", rating: "4.8", year: "2025" },

  // Fantasy (6 Unique Covers)
  { img: "/assets/hero-2-CMx4LXdS.webp", title: "The Dragon's Blade", author: "Elara Vance", genre: "Fantasy", rating: "4.9", year: "2025" },
  { img: "/book-cover-1.webp", title: "The Way of the Nameless", author: "Graham Douglass", genre: "Fantasy", rating: "4.9", year: "2025" },
  { img: "/book-cover-2.webp", title: "The Lord of the Lost", author: "Susan Dawson", genre: "Fantasy", rating: "4.9", year: "2025" },
  { img: "/genre-fantasy-1.webp", title: "Crown of Embers", author: "M.K. Davis", genre: "Fantasy", rating: "4.9", year: "2025" },
  { img: "/genre-fantasy-2.webp", title: "Storm Caller", author: "Yuki Tanaka", genre: "Fantasy", rating: "4.8", year: "2025" },
  { img: "/genre-western-1.webp", title: "The Sundown Trail", author: "J.M. Cooper", genre: "Fantasy", rating: "4.8", year: "2025" },

  // Sci-Fi (4 Unique Covers)
  { img: "/books/new-book-5.webp", title: "Colonizing a New World (Vol. 3)", author: "Edyth Conrad", genre: "Sci-Fi", rating: "4.9", year: "2026" },
  { img: "/assets/beasts-DBDRH50F.webp", title: "The Sundered Dawn: No Escape", author: "Ava Reid", genre: "Sci-Fi", rating: "4.9", year: "2025" },
  { img: "/genre-scifi-1.webp", title: "Beyond the Rings", author: "Alan Turing", genre: "Sci-Fi", rating: "4.8", year: "2025" },
  { img: "/assets/scifi-u55kilzw.webp", title: "Orbital Horizon", author: "David Chen", genre: "Sci-Fi", rating: "4.8", year: "2025" },

  // Non-Fiction (5 Unique Covers)
  { img: "/books/new-book-6.webp", title: "The Moral Superiority of Liberty", author: "Jim Cardoza", genre: "Non-Fiction", rating: "4.9", year: "2026" },
  { img: "/books/new-book-7.webp", title: "Knowledge to Power: Overcoming Addiction", author: "Kal Rissman", genre: "Non-Fiction", rating: "4.9", year: "2026" },
  { img: "/book-cover-8.webp", title: "The Power of Now", author: "William Lakes", genre: "Non-Fiction", rating: "4.8", year: "2025" },
  { img: "/genre-hr.webp", title: "People First Culture", author: "Rachel Adams", genre: "Non-Fiction", rating: "4.8", year: "2025" },
  { img: "/genre-real-estate.webp", title: "Smart Property Blueprint", author: "Marcus Vance", genre: "Non-Fiction", rating: "4.8", year: "2025" },

  // Biblical (3 Unique Covers)
  { img: "/books/new-book-8.webp", title: "Finding Hope and Purpose in All Circumstances", author: "Christopher D. Lewis", genre: "Biblical", rating: "4.9", year: "2026" },
  { img: "/book-cover-4.webp", title: "A Stairway to Heaven", author: "Ken Adams", genre: "Biblical", rating: "4.9", year: "2025" },
  { img: "/genre-biblical.webp", title: "Grace Through the Valley", author: "Daniel Cole", genre: "Biblical", rating: "4.9", year: "2025" },

  // Illustration (5 Unique Covers)
  { img: "/books/new-book-1.webp", title: "Skybound Adventures", author: "Beyond Book Studio", genre: "Illustration", rating: "4.9", year: "2026" },
  { img: "/books/new-book-2.webp", title: "Lucy's Moonlit Lantern", author: "Beyond Book Studio", genre: "Illustration", rating: "4.9", year: "2026" },
  { img: "/books/new-book-12.webp", title: "The Magical Unicorn Kingdom", author: "Beyond Book Studio", genre: "Illustration", rating: "4.9", year: "2026" },
  { img: "/children-cover-5.webp", title: "Moonbeam Meadow", author: "Lily Harper", genre: "Illustration", rating: "4.8", year: "2025" },
  { img: "/children-cover-6.webp", title: "The Curious Cloud", author: "Max Sterling", genre: "Illustration", rating: "4.8", year: "2025" },

  // True Crime & Thrillers (9 Unique Covers)
  { img: "/assets/hero-1-BCRMWL0r.webp", title: "The Silent Witness", author: "Eleanor Vance", genre: "True Crime", rating: "4.9", year: "2025" },
  { img: "/genre-truecrime-1.webp", title: "The Evidence Board", author: "Ava Reid", genre: "True Crime", rating: "4.8", year: "2025" },
  { img: "/genre-thriller-1.webp", title: "Capitol Secrets", author: "Alex Thorne", genre: "True Crime", rating: "4.9", year: "2025" },
  { img: "/book-cover-5.webp", title: "Deadly Warehouse", author: "Jamie Willson", genre: "True Crime", rating: "4.8", year: "2025" },
  { img: "/book-cover-3.webp", title: "Fear Forest", author: "Jimmy Green", genre: "True Crime", rating: "4.8", year: "2025" },
  { img: "/book-cover-7.webp", title: "The Last of Us", author: "Mara Franzis", genre: "True Crime", rating: "4.8", year: "2025" },
  { img: "/genre-horror-1.webp", title: "Echoes in the Mist", author: "Eleanor Vance", genre: "True Crime", rating: "4.9", year: "2025" },
  { img: "/genre-horror-2.webp", title: "Grave's Embrace", author: "Eleanor Vance", genre: "True Crime", rating: "4.8", year: "2025" },
  { img: "/genre-truecrime.webp", title: "Noir Confessions", author: "Carlos Rivera", genre: "True Crime", rating: "4.8", year: "2025" }
];

export const PORTFOLIO_FILTERS: string[] = [
  "All",
  "Children's Books",
  "Memoir & Biography",
  "Romance",
  "Fantasy",
  "Sci-Fi",
  "Non-Fiction",
  "Biblical",
  "Illustration",
  "True Crime"
];

export interface FAQItem {
  category: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    category: "Royalties & Ownership",
    question: "Do I keep 100% of my book royalties and copyright?",
    answer: "Yes, 100%. Beyond Book Publishing operates on an author-first self-publishing model. We never claim ownership of your manuscript, never take a cut of your sales, and set up every publishing account and ISBN directly in your name."
  },
  {
    category: "Royalties & Ownership",
    question: "Is my book idea and manuscript kept confidential?",
    answer: "Absolutely. Before any ghostwriting, editing, or consulting work begins, we execute a comprehensive service contract and a legally binding Non-Disclosure Agreement (NDA). Your personal details, ideas, and manuscripts remain strictly private."
  },
  {
    category: "Writing & Ghostwriting",
    question: "I only have a rough idea — can you still write my book?",
    answer: "Yes. Many of our authors come to us with only a core concept, voice notes, or a rough outline. Our genre-matched writers conduct structured interviews, build a chapter-by-chapter roadmap, and draft your manuscript while keeping your authentic voice on every page."
  },
  {
    category: "Writing & Ghostwriting",
    question: "How do I stay involved during the writing process?",
    answer: "We assign a dedicated account manager and deliver chapters on a clear milestone schedule. You review every chapter, provide feedback, and request revisions before we move forward so the finished book sounds unmistakably like you."
  },
  {
    category: "Editing & Proofreading",
    question: "Will your editors change my personal tone or writing style?",
    answer: "Never. Our Book Editing and Proofreading service strengthens grammar, structure, clarity, and readability while preserving your signature voice and rhythm. Every suggestion is shared transparently via Track Changes so you remain in full creative control."
  },
  {
    category: "Editing & Proofreading",
    question: "What does Book Editing and Proofreading include?",
    answer: "Our unified service covers structural review, sentence-level clarity and flow, grammar, spelling, punctuation, spacing consistency, and pre-submission quality checks so your book meets Amazon KDP and global retail approval standards."
  },
  {
    category: "Publishing & Distribution",
    question: "Which platforms will my book be published on?",
    answer: "We publish across Amazon KDP (Kindle, Paperback, and Hardcover), Barnes & Noble, IngramSpark (reaching 40,000+ bookstores and libraries worldwide), Apple Books, Kobo, Google Play Books, and Lulu — plus Audible, ACX, and Spotify for audiobooks."
  },
  {
    category: "Publishing & Distribution",
    question: "How long does it take to publish my book?",
    answer: "Once your edited manuscript and cover are finalized, digital and print setup typically goes live within 1 to 2 weeks, and once submitted to platforms, live listings usually appear within 48 to 72 hours. Full ghostwriting projects vary by length and follow an agreed upfront timeline."
  },
  {
    category: "Children's Books & Covers",
    question: "Do you provide custom illustrations for children's books?",
    answer: "Yes! Our children's book team handles both age-appropriate writing and full-color custom illustrations—including character design, double-page spreads, and print-ready hardcover, paperback, and eBook layouts."
  },
  {
    category: "Children's Books & Covers",
    question: "Do I receive the source files for my cover design and manuscript?",
    answer: "Yes. Upon completion, we deliver your print-ready PDFs, ePub files, high-resolution covers, and source files for your permanent records."
  },
  {
    category: "Marketing & Pricing",
    question: "Are there any hidden charges after signing up?",
    answer: "No. Every deliverable, timeline, and investment is documented clearly in your upfront service agreement with zero concealed charges or surprise post-signup fees."
  },
  {
    category: "Marketing & Pricing",
    question: "Can you help market my book after it goes live?",
    answer: "Yes. Our Book Marketing team creates tailored launch plans covering Amazon keyword and category optimization, social media and Instagram promotion, press releases, email sequences, author websites, and targeted visibility campaigns."
  }
];

export const PRICING_PACKAGES: Record<string, PricingPackageItem[]> = {
  Writing: [
    { name: "Starter", price: "$999", period: "one-time", features: ["Up to 5,000 words", "1 professional ghostwriter", "2 revision rounds", "Proofreading included", "Manuscript in Word format", "100% copyright ownership"], cta: "Get Started" },
    { name: "Professional", price: "$2,499", period: "one-time", badge: "Most Popular", features: ["Up to 20,000 words", "Dedicated senior ghostwriter", "Unlimited revisions", "Proofreading + line editing", "Chapter-by-chapter delivery", "Bi-weekly consultation calls", "100% royalty rights"], cta: "Get Started" },
    { name: "Premium", price: "$5,999", period: "one-time", features: ["Full-length book (up to 80,000 words)", "Elite bestselling ghostwriter", "Unlimited revisions", "Complete developmental package", "Dedicated project manager", "Publishing strategy included", "Author rights preserved"], cta: "Get Started" }
  ],
  Editing: [
    { name: "Proofreading", price: "$299", period: "one-time", features: ["Grammar & spelling corrections", "Punctuation & typo fixes", "Consistency & syntax check", "3-5 business day turnaround", "Track Changes delivery"], cta: "Get Started" },
    { name: "Copy Editing", price: "$599", period: "one-time", badge: "Most Popular", features: ["Everything in Proofreading", "Sentence clarity & tone polish", "Chicago Manual style compliance", "Author feedback reconciliation", "7-day turnaround"], cta: "Get Started" },
    { name: "Developmental", price: "$1,299", period: "one-time", features: ["Comprehensive structural analysis", "Plot, pacing & tension evaluation", "Character arc development", "Multi-page editorial diagnostic memo", "60-min strategy consultation call", "Follow-up revision check"], cta: "Get Started" }
  ],
  Publishing: [
    { name: "Basic", price: "$499", period: "one-time", features: ["Amazon KDP setup & formatting", "eBook formatting (Mobi & ePub)", "Custom ISBN registration", "Keyword & category research", "Author Central verification"], cta: "Get Started" },
    { name: "Standard", price: "$999", period: "one-time", badge: "Most Popular", features: ["Everything in Basic", "Paperback & Hardcover print setup", "IngramSpark global distribution", "Barnes & Noble catalogue listing", "A+ Enhanced Brand Content", "Barcode & copyright registration"], cta: "Get Started" },
    { name: "Complete", price: "$1,999", period: "one-time", features: ["Everything in Standard", "Distribution to 40,000+ bookstores & libraries", "Audiobook publishing on ACX", "Custom author website setup", "National press release distribution", "Dedicated publishing concierge"], cta: "Get Started" }
  ],
  Marketing: [
    { name: "Launch", price: "$799", period: "one-time", features: ["Social media media launch kit", "5 custom promotional book banners", "Amazon listing copy optimization", "Email announcement sequence", "Step-by-step launch roadmap"], cta: "Get Started" },
    { name: "Growth", price: "$1,799", period: "monthly", badge: "Most Popular", features: ["Everything in Launch", "30-day managed social campaign", "Amazon AMS advertising setup & management", "Goodreads author page optimization", "2 custom author articles monthly", "Monthly analytics & ROI reports"], cta: "Get Started" },
    { name: "Authority", price: "$3,499", period: "monthly", features: ["Everything in Growth", "Comprehensive public relations blitz", "Podcast booking outreach (10+ shows)", "Influencer reviewer distribution", "Cinematic book trailer production", "Dedicated senior marketing manager"], cta: "Get Started" }
  ],
  Combo: [
    { name: "Elite Author", price: "$4,999", period: "one-time", badge: "Greatest Value", features: ["Up to 40,000 words ghostwritten", "Full editorial suite (developmental + copy editing)", "Amazon Print & eBook publishing setup", "Custom premium cover design (print & digital)", "30-day growth marketing campaign", "100% royalty ownership guarantee"], cta: "Get Started" },
    { name: "Bestseller Combo", price: "$8,999", period: "one-time", badge: "Elite Choice", features: ["Full-length book (up to 80,000 words) ghostwritten", "Deluxe interior formatting & foil cover layout", "Global 40,000+ retailer distribution network", "Studio audiobook narration & release", "90-day comprehensive authority PR campaign", "Lifetime VIP priority publishing advisory"], cta: "Get Started" }
  ]
};

export const PRICING_CATEGORIES: string[] = ["Writing", "Editing", "Publishing", "Marketing", "Combo"];

// 10 UNIQUE, ORIGINAL, COMPREHENSIVE BLOG POSTS (NO PREVIOUS DUPLICATES, NO COPYRIGHT ISSUES)
export const BLOG_POSTS: BlogPostItem[] = [
  {
    id: "blog-1",
    slug: "ultimate-blueprint-self-publishing-2026",
    category: "Self-Publishing",
    title: "The Ultimate Blueprint to Self-Publishing in 2026: From Raw Manuscript to Global Bestseller",
    excerpt: "Master every critical stage of modern independent book publishing. Learn how author-first publishing lets you retain 100% royalties while outperforming traditional presses.",
    author: "Beyond Book Editorial Team",
    authorRole: "Senior Publishing Strategists",
    date: "February 12, 2026",
    readTime: "9 min read",
    img: "/service-publishing.webp",
    tags: ["Self-Publishing", "Amazon KDP", "Royalties", "IngramSpark"],
    content: `## The Modern Publishing Paradigm: You Own the Stage

In traditional publishing, authors surrendered up to 88% of their royalties and spent 18 to 36 months waiting for gatekeepers to greenlight their manuscripts. In 2026, the author-first model pioneered by [Beyond Book Publishing](/about) has completely overturned this archaic status quo. Today, self-published authors earn up to 70% royalties on digital sales and up to 55% on print distribution, all while maintaining absolute intellectual property ownership.

If you are beginning with a raw concept or need collaborative writing support, our [Professional Ghostwriting Services](/services/ghost-writing) can turn your rough notes into a completed manuscript ready for the market.

### Step 1: Manuscript Polishing & Structural Integrity
Before you invest in layout or marketing, your manuscript must achieve competitive commercial standards:
- **Structural Blueprinting:** Ensure narrative tension, logical chapter transitions, and compelling value delivery with our [Comprehensive Book Editing & Proofreading](/services/book-editing-and-proofreading).
- **Copy Editing:** Align spelling, syntax, and punctuation with the Chicago Manual of Style.
- **Format Verification:** Verify front matter (title page, copyright, dedication) and back matter (call to action, author bio, newsletter link).

> **Pro Author Tip:** Never publish a draft that hasn't undergone professional line editing. Compare the stages in our deep-dive guide: [Developmental Editing vs. Copy Editing](/blog/developmental-editing-vs-copy-editing-proofreading).

### Step 2: The Visual Anchor: Cover & Interior Typesetting
Readers process visual covers within 1.2 seconds. A successful self-published title requires:
- Thumbnail legibility optimized for mobile search results through [Custom Book Cover Design](/services/book-cover-design).
- Custom spine width calculation matching printer paper stock (white vs. cream).
- Flawless interior typography with proportional margins, running headers, and drop caps.
- See real examples of award-winning layouts in our [Published Titles Portfolio](/portfolio).

### Step 3: Strategic Dual-Channel Distribution
Do not restrict your book to a single retailer. At Beyond Book Publishing, we recommend pairing Amazon KDP for maximum digital visibility with IngramSpark for bookstore, library, and international academic catalogue penetration through our [Global Book Publishing Solutions](/services/book-publishing).

Learn the exact multi-platform setup in our companion guide: [Amazon KDP vs. IngramSpark Strategy](/blog/amazon-kdp-vs-ingramspark-hybrid-guide).

> **Key Publishing Takeaway:** Retaining 100% of your rights and royalties is not a luxury - it is the modern standard for forward-thinking authors. Explore our transparent [Publishing Packages & Pricing](/pricing) or [Schedule a Free Consultation](/contact) with a Senior Publishing Director today.`
  },
  {
    id: "blog-2",
    slug: "how-to-hire-elite-ghostwriter-framework",
    category: "Ghostwriting",
    title: "How to Hire an Elite Ghostwriter: The Non-Negotiable Vetting Framework for Authors",
    excerpt: "Avoid ghostwriting scams, uncredited copy-paste mills, and voice mismatches. Here is the exact 5-point evaluation framework used by high-profile leaders.",
    author: "Julian Vance",
    authorRole: "Head of Ghostwriting Guild",
    date: "February 4, 2026",
    readTime: "11 min read",
    img: "/images/svc-ghostwriting.webp",
    tags: ["Ghostwriting", "Author Strategy", "Voice Matching", "NDA"],
    content: `## Why Great Ideas Fail Without the Right Collaborative Partner

Every year, thousands of visionary executives, physicians, memoirs, and fiction creators seek ghostwriting assistance. Yet nearly 40% experience buyer remorse due to poor voice capture, missed deadlines, or undisclosed AI-generated content. At [Beyond Book Publishing](/about), our [Professional Ghostwriting Services](/services/ghost-writing) pair you exclusively with seasoned guild writers with verifiable bestselling credits.

For memoirs and personal journeys, our specialized [Biography & Memoir Writing](/services/autobiography-publishing) process captures sensitive life narratives with extraordinary emotional fidelity.

### 1. Evaluate Bestseller Credit History & Commercial Track Record
Never hire a ghostwriter who cannot provide verified references of books published through recognized imprints or Amazon bestsellers. Ask for:
- Detailed narrative samples spanning multiple tones and styles.
- Verifiable proof of end-to-end completion of 50,000+ word manuscripts.
- Clear references from past author clients.
- Review past titles in our [Published Titles Portfolio](/portfolio).

### 2. Insist on Real Voice-Matching Auditions
A genuine master ghostwriter does not write in their own voice; they become your literary chameleon. Before signing a full contract:
- Conduct a 45-minute recorded discovery interview.
- Request a 1,500-word paid sample chapter based on your interview notes.
- Evaluate whether the vocabulary, cadence, and storytelling rhythm mirror your authentic personality.

> **Pro Author Tip:** If you are crafting a life story, read our companion roadmap: [Writing a Captivating Memoir Without Compromise](/blog/writing-a-captivating-memoir-guide).

### 3. Absolute Copyright Ownership & Ironclad NDAs
Your ghostwriter must sign an all-inclusive Non-Disclosure Agreement (NDA) and Work-for-Hire agreement. At Beyond Book Publishing, all intellectual property, copyright filings, and future adaptation rights remain 100% in your name.

### 4. Milestone-Based Chapter Deliveries
Never agree to pay 100% upfront without milestones. A healthy publishing schedule releases funding in structured phases: outline approval, first three chapters, midpoint draft, and final revised manuscript with full [Book Editing & Proofreading](/services/book-editing-and-proofreading).

> **Key Publishing Takeaway:** Your book is an enduring legacy. Review our transparent [Ghostwriting Packages & Pricing](/pricing) or [Book a Confidential Discovery Interview](/contact) to find your ideal collaborative writer.`
  },
  {
    id: "blog-3",
    slug: "anatomy-of-a-bestselling-book-cover",
    category: "Cover Design",
    title: "The Anatomy of a Bestselling Book Cover: Visual Psychology & Conversion Secrets",
    excerpt: "Your cover has 1.2 seconds to capture browsing shoppers. Discover the typography rules, contrast ratios, and genre visual codes that drive real purchases.",
    author: "Daniel H. Torres",
    authorRole: "Creative Director",
    date: "January 28, 2026",
    readTime: "8 min read",
    img: "/images/svc-cover-design.webp",
    tags: ["Book Cover", "Design", "Typography", "Conversion"],
    content: `## The 1.2-Second Impulse Window

The adage "don't judge a book by its cover" is completely ignored by online book shoppers. On Amazon and Apple Books, your cover appears as a 120-pixel thumbnail alongside dozens of competitors. If your visual hierarchy fails, your manuscript will never be opened. Our team provides bespoke [Custom Book Cover Design](/services/book-cover-design) engineered specifically for commercial conversion.

Once your cover is perfected, ensure digital format compatibility with our [eBook Publishing](/services/ebook-publishing) and physical jacket wraps through [Self Publishing Solutions](/services/self-publishing).

### The Three Visual Pillars of Commercial Book Covers:
1. **The Single Focal Anchor:** Novice designers clutter the canvas with multiple elements. Bestselling covers select ONE dominant visual hero: a high-contrast figure, a bespoke emblem, or a bold typographic treatment.
2. **Genre Code Compliance:** Every genre has subconscious visual conventions. Thrillers utilize high-contrast blacks and neon reds; memoirs rely on intimate portraits with elegant serif titles; romance demands emotional palettes with dynamic script accents.
3. **Typography Legibility at 10% Scale:** Can a smartphone user instantly decipher the title while scrolling at full speed? If the subtitle blends into the background, conversion drops by over 30%.

> **Pro Author Tip:** Explore how visual branding integrates into global marketing in [Book Marketing That Generates Real Royalties](/blog/book-marketing-that-generates-real-royalties).

### Print Wrap Specifications Matter
Beyond Book Publishing ensures that your jacket wrap includes calculated spine widths based on page count, 0.125-inch printer bleed, and barcode placement that complies with global IngramSpark and Amazon KDP guidelines.

> **Key Publishing Takeaway:** Inspect our [Published Book Cover Gallery](/portfolio) and explore our affordable [Cover Design Pricing Packages](/pricing). Ready to build your cover? [Contact Our Creative Directors](/contact).`
  },
  {
    id: "blog-4",
    slug: "developmental-editing-vs-copy-editing-proofreading",
    category: "Book Editing",
    title: "Developmental Editing vs. Copy Editing vs. Proofreading: What Your Manuscript Truly Needs",
    excerpt: "Never pay for proofreading when your story foundation needs resuscitation. Clarify the 3 essential editing stages to protect both your book and your budget.",
    author: "Marcus D. Wright",
    authorRole: "Editorial Director",
    date: "January 20, 2026",
    readTime: "10 min read",
    img: "/images/svc-proofreading.webp",
    tags: ["Editing", "Developmental Editing", "Proofreading", "Manuscript"],
    content: `## Why Submitting an Unedited Manuscript Is Author Career Suicide

Editing is not a single generic broom that sweeps away typos. It is a three-tiered architectural renovation. Investing in the wrong stage out of sequence is the fastest way to waste thousands of dollars. At [Beyond Book Publishing](/about), our [Comprehensive Book Editing & Proofreading](/services/book-editing-and-proofreading) guarantees that each phase is executed by genre-specific editorial veterans.

If you find that structural holes require substantial rewriting, our [Professional Ghostwriting Services](/services/ghost-writing) can step in to co-craft the necessary narrative sequences.

### Tier 1: Developmental Editing (The Architectural Phase)
- **Focus:** Narrative architecture, pacing, character motivations, plot holes, and thematic clarity.
- **Deliverable:** A comprehensive multi-page editorial letter analyzing every chapter, accompanied by inline margin notes.
- **When You Need It:** When your draft is complete, but you are unsure if the story arc sustains reader fascination.

### Tier 2: Line & Copy Editing (The Craftsmanship Phase)
- **Focus:** Sentence rhythm, word choice, passive voice elimination, tonal consistency, and syntax.
- **Deliverable:** Track Changes with line-by-line recommendations and stylistic enhancements adhering to the Chicago Manual of Style.
- **When You Need It:** Once your storyline and chapter sequences are firmly locked in place.

### Tier 3: Proofreading (The Quality Assurance Phase)
- **Focus:** Catching stray typos, misplaced commas, formatting anomalies, widow/orphan lines, and hyphenation consistency.
- **When You Need It:** Immediately before final print file export for [Global Book Publishing](/services/book-publishing).

> **Pro Author Tip:** Discover how independent authors coordinate editing with pre-launch campaigns in [The Ultimate Blueprint to Self-Publishing in 2026](/blog/ultimate-blueprint-self-publishing-2026).

> **Key Publishing Takeaway:** Protect your author reputation with verified editing. Check our [Editing Pricing Tiers](/pricing) or [Submit Your Manuscript for a Free Sample Edit](/contact).`
  },
  {
    id: "blog-5",
    slug: "amazon-kdp-vs-ingramspark-hybrid-guide",
    category: "Distribution",
    title: "Amazon KDP vs. IngramSpark in 2026: The Strategic Hybrid Distribution Guide",
    excerpt: "Why choosing between KDP and IngramSpark is a false choice. Learn how Beyond Book Publishing coordinates simultaneous global print and digital rollout.",
    author: "Amanda R. Foster",
    authorRole: "Publishing Strategist",
    date: "January 14, 2026",
    readTime: "9 min read",
    img: "/svc-print-demand.webp",
    tags: ["Distribution", "Amazon KDP", "IngramSpark", "Bookstores"],
    content: `## The False Dilemma of Indie Distribution

Many independent authors mistakenly believe they must pledge exclusive allegiance to either Amazon KDP or IngramSpark. The most successful authors in 2026 employ the **Hybrid Distribution Strategy** powered by [Beyond Book Publishing's Global Distribution Network](/services/book-publishing).

This setup coordinates with our [Self Publishing & Global Distribution](/services/self-publishing) to ensure worldwide order fulfillment without warehousing fees.

### Amazon KDP Strengths:
- Direct access to 80%+ of the digital eBook market.
- Prime 2-day delivery printing for paperback orders on Amazon.
- Frictionless Amazon Advertising (AMS) integration managed through our [Book Marketing & Promotion](/services/book-marketing).

### IngramSpark Strengths:
- Ordering access for 40,000+ brick-and-mortar independent bookstores and national chains like Barnes & Noble.
- Distribution to municipal, university, and public library systems via the Baker & Taylor and Ingram catalogues.
- Superior hardcover printing with custom linen cases and embossed foil dust jackets designed by our [Cover Design Guild](/services/book-cover-design).

### The Winning Hybrid Setup:
1. Publish your eBook and Amazon paperback directly through KDP to maximize Amazon royalty payouts (avoiding wholesale intermediary fees).
2. Publish your hardcover and expanded international paperback through IngramSpark with "Expanded Distribution" enabled.
3. Don't overlook audio: pair this with [Audiobook Production on ACX & Findaway Voices](/blog/audiobook-production-acx-findaway-guide).

> **Key Publishing Takeaway:** Keep 100% of your net royalties across all platforms. View our [Publishing Distribution Packages](/pricing) or [Schedule a Free Distribution Consultation](/contact).`
  },
  {
    id: "blog-6",
    slug: "writing-a-captivating-memoir-guide",
    category: "Memoir Writing",
    title: "Writing a Captivating Memoir: How to Tell Your True Story Without Fear or Compromise",
    excerpt: "Transform personal memories into universal emotional journeys. Techniques for handling sensitive disclosures, narrative pacing, and authentic dialogue.",
    author: "Elena Rostova",
    authorRole: "Senior Memoir Consultant",
    date: "January 07, 2026",
    readTime: "12 min read",
    img: "/svc-memoir.webp",
    tags: ["Memoir", "Storytelling", "Writing Tips", "Biography"],
    content: `## The Difference Between an Autobiography and a Memoir

An autobiography documents a life chronicle from birth to present day. A **memoir**, by contrast, explores a specific thematic crucible: surviving an illness, launching an industry-defining venture, conquering personal trauma, or rediscovering faith. Our [Biography & Memoir Writing](/services/autobiography-publishing) specialists help authors structure these transformations into captivating commercial narratives.

If you prefer to collaborate closely with a master writer, our [Professional Ghostwriting Guild](/services/ghost-writing) conducts confidential interviews and drafts your book chapter by chapter.

### The 4 Pillars of Unputdownable Memoirs:
1. **The Thematic Premise:** Ask yourself: What is the emotional thesis of my story? If you cannot articulate your core transformation in one sentence, readers will feel untethered.
2. **Honesty Over Vanity:** Readers do not connect with flawless protagonists. They empathize with vulnerability, self-doubt, and hard-earned wisdom.
3. **Scene-Building vs. Exposition:** Show the reader the frozen steering wheel, the smell of hospital floor wax, or the tension in the boardroom. Don't merely report what occurred - recreate the sensorial landscape.
4. **Navigating Legal and Family Boundaries:** Balance emotional authenticity with defamation safeguards. When appropriate, use composite characters or alter identifying specifics without sacrificing emotional truth.

> **Pro Author Tip:** Before hiring an outside writer, review our framework: [How to Hire an Elite Ghostwriter for Your Book](/blog/how-to-hire-elite-ghostwriter-framework).

### Polishing Your Memoir Arc
Once written, every memoir requires rigorous [Developmental & Line Editing](/services/book-editing-and-proofreading) to ensure scenes flow without lagging.

> **Key Publishing Takeaway:** Your story can inspire thousands of readers. Check our [Memoir Ghostwriting & Publishing Packages](/pricing) or [Book a Private Consultation](/contact) with our Head Memoir Consultant.`
  },
  {
    id: "blog-7",
    slug: "book-marketing-that-generates-real-royalties",
    category: "Book Marketing",
    title: "Book Marketing That Actually Generates Royalties: Beyond the Free Social Media Myth",
    excerpt: "Tired of shouting into the social media void? Uncover algorithmic Amazon AMS ad strategies, newsletter swaps, and targeted media outreach that produce sustained ROI.",
    author: "Rachel Stern",
    authorRole: "Amazon Ads Specialist",
    date: "December 29, 2025",
    readTime: "10 min read",
    img: "/images/svc-book-marketing.webp",
    tags: ["Book Marketing", "Amazon Ads", "Newsletter Swaps", "Book Sales"],
    content: `## The Social Media Trap Most Indie Authors Fall Into

Posting daily excerpts on X or Instagram rarely moves the needle for book sales. Readers browse social platforms for short dopamine hits - not to purchase $18 paperbacks. Profitable book marketing requires building direct, predictable reader discovery funnels. Our [Strategic Book Marketing & Promotion](/services/book-marketing) team focuses on conversion-backed strategies.

To convert clicks into lifelong fans, every author also needs a dedicated hub via [Custom Author Website Design](/services/author-website) and standout [Book Cover Design](/services/book-cover-design).

### Funnel Component 1: Amazon Sponsored Product Ads (AMS)
Target your ads at specific comp titles and category keywords where buyers are already holding credit cards in hand:
- Target readers of similar bestselling authors in your subgenre.
- Optimize cost-per-click (CPC) bids based on book royalty profit margins.
- Continuously refine search term negative keywords to eliminate non-converting queries.

### Funnel Component 2: The Reader Magnet & Direct Email List
Your back matter must include a dedicated QR code or link offering an exclusive bonus chapter, workbook, or audiobook prologue in exchange for an email address:
- Build an audience you directly own, immune to social media algorithm changes.
- Launch your next book directly to hundreds of eagerly waiting superfans.

### Funnel Component 3: Editorial Reviews & Social Proof
Prior to public launch, distribute Advance Review Copies (ARCs) through vetted reviewer networks to secure 20+ verified customer reviews within the initial 48 hours of release.

> **Pro Author Tip:** Ensure your cover maximizes conversion before spending money on advertising: [The Anatomy of a Bestselling Book Cover](/blog/anatomy-of-a-bestselling-book-cover).

> **Key Publishing Takeaway:** Marketing without strategy is just noise. Review our managed [Book Marketing Packages](/pricing) or [Request a Free Marketing Audit](/contact) from our launch directors.`
  },
  {
    id: "blog-8",
    slug: "the-authority-author-business-book-strategy",
    category: "Author Branding",
    title: "The Authority Author: How Founders & Executives Scale Their Business With a Book",
    excerpt: "A published book is the ultimate high-ticket business card. Discover how CEOs, coaches, and consultants use non-fiction books to 10x speaking fees and close enterprise clients.",
    author: "Jonathan M. Blake",
    authorRole: "Executive Director",
    date: "December 20, 2025",
    readTime: "9 min read",
    img: "/images/svc-author-website.webp",
    tags: ["Business Books", "Thought Leadership", "Speaking Fees", "Consulting"],
    content: `## Why the Smartest Founders Never Rely on Business Cards

In the modern enterprise landscape, declaring yourself an "expert" on LinkedIn carries little weight. Authoring a definitive, beautifully produced hardcover book on your methodology instantly elevates you into the top 1% of your sector. Through [Beyond Book Publishing's Executive Ghostwriting Guild](/services/ghost-writing), business leaders create bestselling books without sacrificing hundreds of work hours.

Pair your executive title with a commanding web presence through our [Author Website Design](/services/author-website) and worldwide bookstore placement via [Global Book Publishing](/services/book-publishing).

### The Real ROI of an Executive Book:
- **10x Keynote Speaking Fees:** Conference organizers consistently choose published authors over non-published speakers.
- **High-Ticket Client Acquisition:** Mailing a personalized signed copy of your book to target Fortune 500 decision-makers bypasses gatekeepers and closes deals faster than any cold email sequence.
- **Media Inquiries:** Producers at Forbes, Bloomberg, and CNBC source commentary from published authors who have codified their frameworks into print.

### The Fast-Track Collaborative Solution
Most business leaders lack 500 hours of free time to sit at a keyboard. Through our streamlined process:
1. You participate in structured 60-minute weekly recorded interviews.
2. Our senior writers codify your philosophies into an authoritative manuscript.
3. Our editors refine the draft with complete [Book Editing & Proofreading](/services/book-editing-and-proofreading).
4. Our team handles complete distribution while you retain 100% royalties and rights.

> **Pro Author Tip:** Explore how business books fit into modern self-publishing: [The Ultimate Blueprint to Self-Publishing in 2026](/blog/ultimate-blueprint-self-publishing-2026).

> **Key Publishing Takeaway:** Elevate your market authority. Browse our [Executive Author Packages](/pricing) or [Schedule a Private Discovery Call](/contact) with our Executive Director.`
  },
  {
    id: "blog-9",
    slug: "audiobook-production-acx-findaway-guide",
    category: "Audiobooks",
    title: "Audiobook Production on ACX & Findaway Voices: Monetizing the Fastest-Growing Format",
    excerpt: "Audiobook consumption is expanding at over 20% year-over-year. Learn voice actor casting, studio mastering specifications, and global digital distribution secrets.",
    author: "David Miller",
    authorRole: "Audiobook Producer",
    date: "December 14, 2025",
    readTime: "8 min read",
    img: "/images/svc-audiobook.webp",
    tags: ["Audiobooks", "ACX", "Audible", "Findaway Voices"],
    content: `## The Boom in Commuter & Multitasking Listening

Audiobooks are no longer an afterthought; for millions of readers, they are the primary medium of literary consumption. If your catalog only exists in print and eBook formats, you are leaving up to 35% of potential royalties uncollected. Our dedicated [Studio Audiobook Production Services](/services/audiobook-publishing) handle casting, recording, and mastering from start to finish.

We also coordinate your simultaneous print and eBook distribution via [Global Book Publishing Solutions](/services/book-publishing).

### Step-by-Step Production Roadmap:
1. **Auditioning the Perfect Voice Talent:** Never narrate yourself unless your book is an intensely personal memoir and you have professional vocal coaching. Audition 5 to 10 SAG-AFTRA or professional narrators using a 3-minute manuscript excerpt.
2. **Audio Engineering Compliance:** ACX and Audible enforce strict technical audio benchmarks:
   - Consistent Room Tone (-60dB noise floor).
   - Peak levels not exceeding -3dB.
   - RMS energy maintained between -23dB and -18dB.
   - 192kbps CBR MP3 exports with standardized chapter headings.
3. **Distribution Decision: ACX Exclusive vs. Wide Distribution:**
   - **ACX Exclusive:** 40% royalty on Audible/Amazon/iTunes, but locked out of Spotify, Scribd, and public libraries.
   - **Wide Distribution via Findaway Voices:** 80% net royalty across 40+ platforms, including library systems like Hoopla and OverDrive.

> **Pro Author Tip:** Learn how audiobook releases amplify print sales in [Book Marketing That Actually Generates Royalties](/blog/book-marketing-that-generates-real-royalties).

> **Key Publishing Takeaway:** Expand your reach to millions of listeners. Check our [Audiobook Production Packages](/pricing) or [Audition Voice Talent with Our Sound Engineers](/contact).`
  },
  {
    id: "blog-10",
    slug: "childrens-book-publishing-playbook",
    category: "Children's Books",
    title: "The Children's Book Publishing Playbook: Bleed Margins, Illustrations & Age Tiers",
    excerpt: "A step-by-step masterclass on trim sizes, standard 32-page structures, vocabulary age tiers, and visual synergy for aspiring picture book creators.",
    author: "Sarah E. Collins",
    authorRole: "Head of Children's Imprint",
    date: "December 05, 2025",
    readTime: "11 min read",
    img: "/images/svc-childrens-book.webp",
    tags: ["Children's Books", "Illustrations", "Picture Books", "Publishing"],
    content: `## The Art of the 32-Page Children's Picture Book

Writing for children is not simply writing "shorter stories." It is an exacting craft where every word must carry rhythmic melody, emotional clarity, and visual resonance for the illustrator. At [Beyond Book Publishing](/about), our children's division pairs authors with master illustrators and handles [Children's Book Publishing & Global Distribution](/services/book-publishing).

We also provide custom layout engineering for print along with [Fixed-Layout eBook Conversion](/services/ebook-publishing) and [Custom Book Cover Design](/services/book-cover-design).

### Understanding Industry Age Tiers:
- **Board Books (Ages 0 - 3):** 50 - 100 words, durable cardboard stock, high-contrast primary colors.
- **Picture Books (Ages 4 - 8):** 500 - 800 words, standardized 32-page count, balance of whimsical text and captivating full-spread artwork.
- **Early Readers (Ages 6 - 9):** 1,000 - 2,500 words, segmented short chapters, repetitive vocabulary structures.
- **Middle Grade (Ages 8 - 12):** 20,000 - 45,000 words, rich narrative voice, illustrated spot headers.

### The 32-Page Layout Architecture
In picture book production, pages are bound in multiples of eight. A standard 32-page book allocates:
- Pages 1 - 4: Endpapers, Title Page, Copyright & Dedication.
- Pages 5 - 30: The core narrative delivered across 12 - 14 double-page spreads.
- Pages 31 - 32: Back matter, author notes, and back endpapers.

### Illustration Synchronization
At Beyond Book Publishing, our illustrators design with 0.125-inch full bleed margins, CMYK color gamut calibration, and careful text-safe zones so children and parents enjoy a seamless reading experience.

> **Pro Author Tip:** Explore how visual harmony converts casual shoppers into buyers in [The Anatomy of a Bestselling Book Cover](/blog/anatomy-of-a-bestselling-book-cover).

> **Key Publishing Takeaway:** Bring your children's book to life with full royalty ownership. Check our [Children's Book Packages & Pricing](/pricing) or [Schedule a Free Children's Book Consultation](/contact).`
  }
];

export const DEFAULT_HERO = {
  eyebrow: "Become A Self-Published Author:",
  headline: "Control Your Work, Share Your Voice, And Keep 100% Of Your Royalties",
  subText: 'Beyond Book Publishing (BeyondBookpublishing.com) pairs authors with a master guild of bestselling ghostwriters, veteran editors, and global distribution specialists. Keep 100% of your earnings, copyright, and creative freedom.',
  bullets: [
    "Ready to transform your vision into a commercially polished book?",
    "Frustrated with waiting 3 years for legacy publishing approvals?",
    "Want global bookstore distribution while keeping all your royalties?"
  ],
  phone: "+1 (800) 555-0199",
  ratingText: "Rated 9.1 out of 10",
  ratingCount: "3,428"
};

export const WHY_CHOOSE_US_STATS = [
  { title: "Author-First Philosophy", desc: "You keep 100% of your royalties and creative control - always." },
  { title: "Uncompromising Quality", desc: "Every manuscript is reviewed by senior editors and proofreaders before delivery." },
  { title: "Elite American Guild", desc: "All writers, editors, and designers are vetted literary professionals with bestselling credits." },
  { title: "Proven Track Record", desc: "3,400+ satisfied authors and hundreds of bestselling titles published worldwide." }
];

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Services",
    dropdown: [
      {
        heading: "Book Writing",
        items: [
          { label: "Ghost Writing", href: "/services/ghost-writing" },
          { label: "Book Writing", href: "/services/book-writing" },
          { label: "Memoir Writing", href: "/services/memoir-writing" },
          { label: "Autobiography Publishing", href: "/services/autobiography-publishing" },
          { label: "Children's Book Writing", href: "/services/childrens-book-writing" }
        ]
      },
      {
        heading: "Book Editing",
        items: [
          { label: "Book Editing and Proofreading", href: "/services/book-editing-and-proofreading" }
        ]
      },
      {
        heading: "Publishing",
        items: [
          { label: "Book Publishing", href: "/services/book-publishing" },
          { label: "Self Publishing", href: "/services/self-publishing" },
          { label: "eBook Publishing", href: "/services/ebook-publishing" },
          { label: "Audiobook Publishing", href: "/services/audiobook-publishing" }
        ]
      },
      {
        heading: "Book Marketing",
        items: [
          { label: "Book Marketing", href: "/services/book-marketing" },
          { label: "Book Cover Design", href: "/services/book-cover-design" },
          { label: "Author Website", href: "/services/author-website" }
        ]
      }
    ]
  },
  { label: "Portfolio", href: "/portfolio" },
  {
    label: "Pricing",
    dropdown: [
      {
        items: [
          { label: "All Pricing Plans", href: "/pricing" },
          { label: "Writing Packages", href: "/pricing/writing" },
          { label: "Editing Packages", href: "/pricing/editing" },
          { label: "Publishing Packages", href: "/pricing/publishing" },
          { label: "Marketing Packages", href: "/pricing/marketing" },
          { label: "Combo Packages", href: "/pricing/combo" }
        ]
      }
    ]
  },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" }
];
