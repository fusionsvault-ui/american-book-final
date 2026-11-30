// Services Catalog Data
export interface ServiceProcessStep {
  step: string;
  desc: string;
}

export interface ServiceExample {
  title: string;
  desc: string;
}

export interface ServiceEditorialSection {
  heading: string;
  headingLevel?: "h2" | "h3";
  paragraphs: string[];
  bulletIntro?: string;
  bullets?: string[];
}

export interface ServiceEditorialContent {
  eyebrow: string;
  h1: string;
  leadParagraphs: string[];
  sections: ServiceEditorialSection[];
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
  schemaMarkup?: string;
  noindex?: boolean;
  gallery: string[];
  description: string;
  benefits: string[];
  process: ServiceProcessStep[];
  examples: ServiceExample[];
  results: string[];
  faq: Array<{ q: string; a: string }>;
  relatedServices: string[];
  whyChoose?: string[];
  editorialContent?: ServiceEditorialContent;
}

export const SERVICES: ServiceItem[] = [
  {
    "slug": "ghost-writing",
    "title": "Ghost Writing",
    "tagline": "Your story, written by experts.",
    "category": "Book Writing",
    "img": "/service-ghostwriting.webp",
    "gallery": [
      "/service-ghostwriting.webp",
      "/gal-ghost-2.webp",
      "/gal-ghost-3.webp",
      "/svc-book-writing.webp"
    ],
    "description": "Our professional ghostwriters capture your voice and bring your ideas to life. From concept to final manuscript, we handle every aspect of the writing process while you retain full authorship and 100% of your royalties.",
    "benefits": [
      "100% confidential - you keep full credit",
      "Experienced writers across all genres",
      "Unlimited revisions until you're satisfied",
      "NDA signed before we begin",
      "Delivered chapter by chapter for your feedback"
    ],
    "process": [
      {
        "step": "Discovery Call",
        "desc": "We learn about your vision, voice, and goals."
      },
      {
        "step": "Outline & Structure",
        "desc": "A detailed chapter-by-chapter blueprint."
      },
      {
        "step": "First Draft",
        "desc": "Full manuscript written in your voice."
      },
      {
        "step": "Revisions",
        "desc": "Unlimited rounds of edits until perfect."
      },
      {
        "step": "Final Delivery",
        "desc": "Formatted manuscript ready for publishing."
      }
    ],
    "whyChoose": [
      "Our writers have published 500+ books across all genres",
      "We match you with a writer who specializes in your genre",
      "100% confidentiality with legally binding NDAs",
      "Unlimited revisions at no extra cost",
      "Chapter-by-chapter delivery so you stay in control"
    ],
    "examples": [
      {
        "title": "Business Memoir",
        "desc": "A CEO turned their 30-year career into a Wall Street Journal bestseller with our ghostwriters."
      },
      {
        "title": "Self-Help Book",
        "desc": "A wellness coach's ideas became a published book with 10,000+ copies sold in the first year."
      },
      {
        "title": "Historical Fiction",
        "desc": "A family history spanning three generations was crafted into a 400-page novel loved by readers."
      }
    ],
    "results": [
      "3,400+ books ghostwritten",
      "92% client satisfaction rate",
      "Average 6-month completion time",
      "100% client confidentiality maintained"
    ],
    "faq": [
      {
        "q": "Will anyone know I used a ghostwriter?",
        "a": "No. Our ghostwriting service is 100% confidential. We sign NDAs and you retain full authorship. No one will ever know."
      },
      {
        "q": "How long does it take?",
        "a": "Most manuscripts take 4-6 months. We deliver chapter-by-chapter so you can review and approve as we go."
      },
      {
        "q": "Do I keep the rights?",
        "a": "Yes - you retain 100% of the copyright, royalties, and authorship."
      }
    ],
    "relatedServices": [
      "book-writing",
      "memoir-writing",
      "biography-writing",
      "copy-editing"
    ]
  },
  {
    "slug": "book-writing",
    "title": "Book Writing",
    "tagline": "From blank page to published author.",
    "category": "Book Writing",
    "img": "/svc-book-writing.webp",
    "gallery": [
      "/svc-book-writing.webp",
      "/gal-bookwrite-2.webp",
      "/gal-bookwrite-3.webp",
      "/service-ghostwriting.webp"
    ],
    "description": "Whether you have a detailed outline or just a spark of an idea, our book writing service takes your concept and transforms it into a compelling, publish-ready manuscript that resonates with readers.",
    "benefits": [
      "Works for fiction and non-fiction",
      "Dedicated writer assigned to your project",
      "Regular milestone check-ins",
      "SEO-optimized content for online visibility",
      "Full rights transfer upon completion"
    ],
    "process": [
      {
        "step": "Consultation",
        "desc": "Deep dive into your book concept and audience."
      },
      {
        "step": "Research",
        "desc": "Thorough research to ensure accuracy and depth."
      },
      {
        "step": "Writing",
        "desc": "Chapter-by-chapter development with your input."
      },
      {
        "step": "Editing",
        "desc": "Internal review and polishing."
      },
      {
        "step": "Delivery",
        "desc": "Final manuscript in your preferred format."
      }
    ],
    "whyChoose": [
      "Genre-matched writers - fiction, non-fiction, memoir, academic",
      "Built-in research and fact-checking included",
      "Real-time collaboration via our author portal",
      "Chapter-by-chapter approval process",
      "Includes basic formatting and structure ready for publishing"
    ],
    "examples": [
      {
        "title": "Thriller Novel",
        "desc": "A 90,000-word thriller written from a 2-page outline. Now published on Amazon with 200+ reviews."
      },
      {
        "title": "Business Guide",
        "desc": "A founder's sales methodology turned into a step-by-step book that generated $50K in consulting leads."
      },
      {
        "title": "Cookbook",
        "desc": "A chef's family recipes transformed into a beautifully structured 200-page cookbook with photography notes."
      }
    ],
    "results": [
      "500+ books written to completion",
      "Average 4.8 star review rating",
      "85% of clients go on to publish",
      "6-month average completion time"
    ],
    "faq": [
      {
        "q": "What if I only have an idea?",
        "a": "That's exactly what we do. We take your idea and develop it into a full manuscript with your approval at every step."
      },
      {
        "q": "Can I review the work as it progresses?",
        "a": "Absolutely. We deliver chapter-by-chapter and you approve each before we move forward."
      },
      {
        "q": "What genres do you cover?",
        "a": "Fiction, non-fiction, memoir, business, self-help, romance, thriller, sci-fi, fantasy, children's, and more."
      }
    ],
    "relatedServices": [
      "ghost-writing",
      "memoir-writing",
      "copy-editing",
      "self-publishing"
    ]
  },
  {
    "slug": "memoir-writing",
    "title": "Memoir Writing",
    "tagline": "Preserve your legacy in print.",
    "category": "Book Writing",
    "img": "/svc-memoir.webp",
    "gallery": [
      "/svc-memoir.webp",
      "/gal-memoir-2.webp",
      "/gal-memoir-3.webp",
      "/service-ghostwriting.webp"
    ],
    "description": "Your life story deserves to be told with authenticity and emotion. Our memoir writers conduct in-depth interviews and weave your experiences into a compelling narrative that moves readers and preserves your legacy.",
    "benefits": [
      "In-depth interview process to capture your story",
      "Emotionally resonant narrative style",
      "Family history and personal archive research",
      "Perfect for personal and business memoirs",
      "Beautifully formatted for print and digital"
    ],
    "process": [
      {
        "step": "Interviews",
        "desc": "Multiple sessions to capture your full story."
      },
      {
        "step": "Timeline Building",
        "desc": "We map your life events into a narrative arc."
      },
      {
        "step": "Drafting",
        "desc": "Writing begins with your ongoing feedback."
      },
      {
        "step": "Refinement",
        "desc": "Polishing the voice and emotional depth."
      },
      {
        "step": "Publication Ready",
        "desc": "Formatted and ready to publish."
      }
    ],
    "whyChoose": [
      "Our interview process captures your voice authentically",
      "We research family history and timelines to add depth",
      "Emotional storytelling that moves readers",
      "Available for personal memoirs, family histories, and business memoirs",
      "Full formatting and publishing support included"
    ],
    "examples": [
      {
        "title": "Family Legacy Memoir",
        "desc": "A 50-year family history compiled into a 300-page memoir presented as a gift to 40 family members."
      },
      {
        "title": "Entrepreneur Journey",
        "desc": "A tech founder's journey from garage to IPO - written as an inspiring business memoir."
      },
      {
        "title": "War Veteran Story",
        "desc": "A decorated veteran's experiences captured and published, now in its second printing."
      }
    ],
    "results": [
      "200+ memoirs published",
      "100% interview completion rate",
      "Average 50+ interviews per memoir",
      "4.9 star average review rating"
    ],
    "faq": [
      {
        "q": "How do you capture my voice?",
        "a": "We conduct multiple recorded interviews and then review them to match your speaking style, vocabulary, and emotional tone."
      },
      {
        "q": "Can my family contribute?",
        "a": "Yes! We welcome input from family members and can conduct interviews with them as well."
      },
      {
        "q": "How long is a typical memoir?",
        "a": "Most memoirs are 50,000 - 80,000 words (200 - 300 pages). We can adjust based on your goals."
      }
    ],
    "relatedServices": [
      "biography-writing",
      "ghost-writing",
      "book-writing",
      "self-publishing"
    ]
  },
  {
    "slug": "biography-writing",
    "title": "Biography Writing",
    "tagline": "Tell the story of an extraordinary life.",
    "category": "Book Writing",
    "img": "/svc-biography.webp",
    "gallery": [
      "/svc-biography.webp",
      "/gal-bio-2.webp",
      "/gal-bio-3.webp",
      "/svc-memoir.webp"
    ],
    "description": "Our biography writers craft detailed, factual, and compelling accounts of real lives - from historical figures to business leaders and celebrities. We research deeply and write narratives that inspire and inform.",
    "benefits": [
      "Rigorous historical and archival research",
      "Authoritative yet engaging narrative tone",
      "Suitable for public figures and private individuals",
      "Fact-checked and source-verified",
      "Available in short-form and full-length formats"
    ],
    "process": [
      {
        "step": "Subject Research",
        "desc": "Deep archival and interview-based research."
      },
      {
        "step": "Chronology",
        "desc": "Building an accurate timeline of events."
      },
      {
        "step": "Narrative Craft",
        "desc": "Turning facts into a compelling story."
      },
      {
        "step": "Review",
        "desc": "Accuracy checks and editorial polish."
      },
      {
        "step": "Delivery",
        "desc": "Publish-ready biography manuscript."
      }
    ],
    "whyChoose": [
      "Our researchers access archives, interviews, and primary sources",
      "Fact-checking and source verification included",
      "Works for living and historical subjects",
      "Short-form and full-length options available",
      "Ready for academic or commercial publication"
    ],
    "examples": [
      {
        "title": "Business Leader Profile",
        "desc": "A Fortune 500 CEO's career story told through interviews, annual reports, and press archives."
      },
      {
        "title": "Historical Figure",
        "desc": "A civil rights activist's story reconstructed from newspaper archives and oral histories."
      },
      {
        "title": "Community Hero",
        "desc": "A local philanthropist's 40-year impact story documented and published for a charity fundraiser."
      }
    ],
    "results": [
      "150+ biographies published",
      "Archival research across 200+ libraries",
      "100% fact-checking accuracy rate",
      "Featured in 3 museum exhibitions"
    ],
    "faq": [
      {
        "q": "How do you handle subjects who are no longer living?",
        "a": "We work with family members, archives, libraries, and historical societies to reconstruct their story accurately."
      },
      {
        "q": "Can I write about someone who doesn't know me?",
        "a": "Yes, we can research and write about any public figure using available sources, with proper attribution."
      },
      {
        "q": "Is the biography authorized?",
        "a": "We can produce both authorized (with family/subject cooperation) and independent biographies."
      }
    ],
    "relatedServices": [
      "memoir-writing",
      "ghost-writing",
      "developmental-editing",
      "book-formatting"
    ]
  },
  {
    "slug": "childrens-book-writing",
    "title": "Children's Book Writing",
    "tagline": "Spark imagination in young readers.",
    "category": "Book Writing",
    "img": "/children-cover-1.webp",
    "gallery": [
      "/children-cover-1.webp",
      "/children-cover-2.webp",
      "/children-cover-3.webp",
      "/children-cover-4.webp",
      "/children-cover-5.webp",
      "/children-cover-6.webp"
    ],
    "description": "We create magical, age-appropriate children's books that educate and entertain. From picture books to middle-grade adventures, our writers know how to speak directly to young hearts and minds.",
    "benefits": [
      "Age-appropriate language and themes",
      "Engaging plots with strong moral lessons",
      "Compatible with custom illustration services",
      "Available in board book to YA format",
      "Proven track record with published titles"
    ],
    "process": [
      {
        "step": "Concept",
        "desc": "Developing the story idea and target age group."
      },
      {
        "step": "Characters",
        "desc": "Creating relatable, memorable characters."
      },
      {
        "step": "Story Writing",
        "desc": "Crafting the narrative with pacing for young readers."
      },
      {
        "step": "Illustration Notes",
        "desc": "Scene descriptions for illustrators."
      },
      {
        "step": "Final Manuscript",
        "desc": "Ready for publishing or illustration."
      }
    ],
    "whyChoose": [
      "Our writers specialize in age-appropriate language and storytelling",
      "We provide detailed illustration notes for artists",
      "Stories teach valuable lessons while entertaining",
      "Available as board books, picture books, early readers, chapter books, and middle grade",
      "75+ published children's books with happy authors"
    ],
    "examples": [
      {
        "title": "Picture Book Adventure",
        "desc": "A bedtime story about a brave little bear who faces his fears. 32 pages with illustration notes."
      },
      {
        "title": "Middle Grade Fantasy",
        "desc": "A 12-year-old discovers a secret portal in their backyard. 45,000 words with 15 chapters."
      },
      {
        "title": "Early Reader Series",
        "desc": "A 10-book series about a curious cat. 1,500 words per book with repetition for new readers."
      },
      {
        "title": "Educational STEM Book",
        "desc": "A fun introduction to space for 5-year-olds. Combines storytelling with simple science facts."
      }
    ],
    "results": [
      "75+ children's books published",
      "Ages 2-12 served across all formats",
      "12+ award-winning titles",
      "50+ books translated into other languages"
    ],
    "faq": [
      {
        "q": "What age groups do you write for?",
        "a": "We write for all ages: board books (0-3), picture books (3-7), early readers (5-7), chapter books (6-9), and middle grade (8-12)."
      },
      {
        "q": "Do you include illustration notes?",
        "a": "Yes - our manuscripts include detailed illustration notes to help artists understand the visual direction."
      },
      {
        "q": "How long is a children's book?",
        "a": "Picture books are typically 500-1,000 words. Chapter books are 5,000-15,000. Middle grade is 30,000-50,000 words."
      },
      {
        "q": "Can you help me find an illustrator?",
        "a": "Yes, we can recommend illustrators and coordinate the collaboration between writer and artist."
      }
    ],
    "relatedServices": [
      "book-writing",
      "book-cover-design",
      "book-formatting",
      "self-publishing"
    ]
  },
  {
    "slug": "proofreading",
    "title": "Proofreading",
    "tagline": "Catch every error before it reaches readers.",
    "category": "Book Editing",
    "img": "/service-editing.webp",
    "gallery": [
      "/service-editing.webp",
      "/gal-proof-2.webp",
      "/gal-proof-3.webp",
      "/gal-copyedit-2.webp"
    ],
    "description": "Our meticulous proofreaders catch spelling, grammar, punctuation, and formatting errors that slip past even experienced writers. Every manuscript deserves a final expert pass before publication.",
    "benefits": [
      "Line-by-line error detection",
      "Grammar, spelling, and punctuation fixes",
      "Consistency checks for names and terms",
      "Formatting and style guide compliance",
      "Fast 3 - 5 day turnaround available"
    ],
    "process": [
      {
        "step": "Submission",
        "desc": "Upload your manuscript in any format."
      },
      {
        "step": "Proofreader Assignment",
        "desc": "Matched to a specialist in your genre."
      },
      {
        "step": "Error Marking",
        "desc": "All errors flagged with comments."
      },
      {
        "step": "Report",
        "desc": "Summary of corrections made."
      },
      {
        "step": "Clean Manuscript",
        "desc": "Error-free file returned to you."
      }
    ],
    "whyChoose": [
      "Line-by-line error detection with trained eyes",
      "Genre-specialist proofreaders for accurate terminology",
      "Consistency checks for names, places, and dates",
      "Style guide compliance (APA, Chicago, MLA, or custom)",
      "3-5 day express turnaround available"
    ],
    "examples": [
      {
        "title": "Fantasy Novel",
        "desc": "A 90,000-word fantasy epic proofread with 400+ corrections found, including timeline and character name consistency."
      },
      {
        "title": "Academic Textbook",
        "desc": "A 300-page textbook proofread with 2,000+ corrections for APA style, grammar, and punctuation."
      },
      {
        "title": "Business Memoir",
        "desc": "A CEO's memoir proofread with focus on industry terminology and business name consistency."
      }
    ],
    "results": [
      "500,000+ pages proofread",
      "98.5% error detection rate",
      "3.5 day average turnaround",
      "5 style guides supported"
    ],
    "faq": [
      {
        "q": "What does proofreading include?",
        "a": "Proofreading catches spelling, grammar, punctuation, and formatting errors. It does NOT include rewrites or structural changes."
      },
      {
        "q": "How long will it take?",
        "a": "Standard turnaround is 5-7 days for a 50,000-word manuscript. Express 3-day service available."
      },
      {
        "q": "What's the difference between proofreading and editing?",
        "a": "Proofreading is the final check for errors. Editing (copy or developmental) involves improving content, structure, and flow."
      }
    ],
    "relatedServices": [
      "copy-editing",
      "developmental-editing",
      "book-formatting",
      "self-publishing"
    ]
  },
  {
    "slug": "copy-editing",
    "title": "Copy Editing",
    "tagline": "Sharpen your prose to perfection.",
    "category": "Book Editing",
    "img": "/service-editing.webp",
    "gallery": [
      "/service-editing.webp",
      "/gal-copyedit-2.webp",
      "/gal-copyedit-3.webp",
      "/gal-proof-2.webp"
    ],
    "description": "Beyond proofreading, copy editing refines sentence structure, improves clarity, and ensures your writing flows naturally. We preserve your voice while elevating the quality of every paragraph.",
    "benefits": [
      "Sentence-level clarity and flow improvements",
      "Style and consistency enforcement",
      "Fact-checking for non-fiction titles",
      "Track Changes so you approve every edit",
      "Works with your preferred style guide"
    ],
    "process": [
      {
        "step": "Manuscript Review",
        "desc": "Initial read-through to understand the work."
      },
      {
        "step": "Line Editing",
        "desc": "Sentence-by-sentence improvements."
      },
      {
        "step": "Consistency Pass",
        "desc": "Checking names, terms, and timeline."
      },
      {
        "step": "Author Review",
        "desc": "You approve changes via Track Changes."
      },
      {
        "step": "Final Copy",
        "desc": "Clean, polished manuscript returned."
      }
    ],
    "whyChoose": [
      "Sentence-level improvements for clarity and flow",
      "Style and voice consistency throughout",
      "Fact-checking for non-fiction accuracy",
      "Track Changes so you see every edit",
      "Works with any style guide you prefer"
    ],
    "examples": [
      {
        "title": "Sci-Fi Novel",
        "desc": "A 70,000-word sci-fi novel with improved sentence flow, consistent tech terminology, and enhanced pacing."
      },
      {
        "title": "Health & Wellness Book",
        "desc": "A 200-page health book with medical facts checked and complex concepts simplified for general readers."
      },
      {
        "title": "Travel Memoir",
        "desc": "A travel memoir with improved sensory details, consistent timeline, and engaging chapter transitions."
      }
    ],
    "results": [
      "400+ manuscripts copy edited",
      "Average readability improvement of 2 grade levels",
      "15+ style guides supported",
      "4.8 star client satisfaction"
    ],
    "faq": [
      {
        "q": "Will you change my voice?",
        "a": "Never. We improve clarity and flow while preserving your unique voice and style."
      },
      {
        "q": "How do I see what you changed?",
        "a": "We use Track Changes in Word so you can review every edit and accept or reject it."
      },
      {
        "q": "Do you fact-check?",
        "a": "For non-fiction, we perform basic fact-checking. For deep research, we recommend our research add-on."
      }
    ],
    "relatedServices": [
      "proofreading",
      "developmental-editing",
      "book-formatting",
      "self-publishing"
    ]
  },
  {
    "slug": "self-publishing",
    "title": "Self Publishing",
    "tagline": "Publish on your terms, keep your royalties.",
    "category": "Publishing",
    "img": "/service-publishing.webp",
    "gallery": [
      "/service-publishing.webp",
      "/gal-pub-2.webp",
      "/gal-pub-3.webp",
      "/svc-print-demand.webp"
    ],
    "description": "We guide you through every step of self-publishing - from ISBN registration to distribution on Amazon, Barnes & Noble, and beyond. Keep 100% of your royalties and creative control.",
    "benefits": [
      "Amazon KDP and IngramSpark setup",
      "ISBN and LCCN registration",
      "Global distribution setup",
      "Author account management",
      "100% royalties retained by you"
    ],
    "process": [
      {
        "step": "Platform Setup",
        "desc": "Create your KDP and IngramSpark accounts."
      },
      {
        "step": "ISBN Registration",
        "desc": "We register your ISBN and barcode."
      },
      {
        "step": "Upload & Publish",
        "desc": "Files uploaded and book published."
      },
      {
        "step": "Distribution",
        "desc": "Global retailer distribution activated."
      },
      {
        "step": "Sales Dashboard",
        "desc": "We show you how to track your royalties."
      }
    ],
    "whyChoose": [
      "Complete Amazon KDP and IngramSpark setup",
      "ISBN registration and barcode generation",
      "Global distribution to 40,000+ retailers",
      "100% royalty retention - you keep everything",
      "Author account management and training"
    ],
    "examples": [
      {
        "title": "First-Time Author",
        "desc": "A first-time novelist published on Amazon, IngramSpark, and Barnes & Noble. First month: 1,200+ sales."
      },
      {
        "title": "Business Book",
        "desc": "A business author published on Amazon with a print + ebook combo. Generated $8K in first quarter royalties."
      },
      {
        "title": "Children's Book",
        "desc": "A picture book published in print and hardcover. Now in 3 school libraries and selling on Amazon."
      }
    ],
    "results": [
      "400+ books self-published",
      "100% royalty retention for clients",
      "40,000+ retailers reached",
      "$2.5M+ in royalties generated for clients"
    ],
    "faq": [
      {
        "q": "Who owns my ISBN?",
        "a": "You do. We register the ISBN in your name, not ours. You own 100% of everything."
      },
      {
        "q": "How long does it take to publish?",
        "a": "Once your files are ready, publishing takes 1-3 days. Print proofs take 1-2 weeks."
      },
      {
        "q": "Can I publish a paperback and hardcover?",
        "a": "Yes, we set up both formats through Amazon KDP and IngramSpark."
      }
    ],
    "relatedServices": [
      "ebook-publishing",
      "print-on-demand",
      "isbn-copyright",
      "book-cover-design"
    ]
  },
  {
    "slug": "ebook-publishing",
    "title": "eBook Publishing",
    "tagline": "Reach millions of digital readers.",
    "category": "Publishing",
    "img": "/svc-ebook.webp",
    "gallery": [
      "/svc-ebook.webp",
      "/gal-ebook-2.webp",
      "/gal-ebook-3.webp",
      "/service-publishing.webp"
    ],
    "description": "We convert and publish your book across all major ebook platforms - Kindle, Apple Books, Kobo, Google Play, and more. Reach readers on every device with a perfectly formatted digital edition.",
    "benefits": [
      "Kindle, Apple Books, Kobo, Google Play",
      "Proper ePub and MOBI formatting",
      "Cover optimization for digital stores",
      "Category and keyword optimization",
      "Pricing strategy consultation"
    ],
    "process": [
      {
        "step": "Conversion",
        "desc": "Manuscript converted to ePub and MOBI."
      },
      {
        "step": "Platform Accounts",
        "desc": "Set up or use your existing accounts."
      },
      {
        "step": "Metadata",
        "desc": "Title, description, categories, keywords."
      },
      {
        "step": "Upload",
        "desc": "Published on all selected platforms."
      },
      {
        "step": "Verification",
        "desc": "Live link verification across all stores."
      }
    ],
    "whyChoose": [
      "Published on Kindle, Apple Books, Kobo, Google Play, and Nook",
      "Proper ePub and MOBI formatting for all devices",
      "Cover and thumbnail optimized for each store",
      "Category and keyword strategy for discoverability",
      "Pricing strategy consultation to maximize revenue"
    ],
    "examples": [
      {
        "title": "Romance Series",
        "desc": "A 5-book romance series published across all platforms. 50,000+ downloads in the first month."
      },
      {
        "title": "Self-Help eBook",
        "desc": "A self-help ebook published on Kindle and Apple Books. Reached #1 in its category within 2 weeks."
      },
      {
        "title": "Technical Guide",
        "desc": "A technical guide published across 6 platforms. Generated $12,000 in digital sales in 6 months."
      }
    ],
    "results": [
      "350+ ebooks published",
      "5 major platforms covered",
      "25,000+ downloads in first month (average)",
      "15 #1 category bestsellers"
    ],
    "faq": [
      {
        "q": "Which platforms do you publish on?",
        "a": "Amazon Kindle, Apple Books, Kobo, Google Play Books, Barnes & Noble Nook, and more."
      },
      {
        "q": "How do I get paid?",
        "a": "You receive royalties directly from each platform. We set up your accounts and show you how to track earnings."
      },
      {
        "q": "Can I publish in different countries?",
        "a": "Yes - all platforms support global distribution. We can set pricing and availability by region."
      }
    ],
    "relatedServices": [
      "self-publishing",
      "book-formatting",
      "book-cover-design",
      "social-media-marketing"
    ]
  },
  {
    "slug": "print-on-demand",
    "title": "Print-on-Demand",
    "tagline": "Sell physical books with zero inventory.",
    "category": "Publishing",
    "img": "/svc-print-demand.webp",
    "gallery": [
      "/svc-print-demand.webp",
      "/gal-print-2.webp",
      "/gal-print-3.webp",
      "/service-publishing.webp"
    ],
    "description": "With print-on-demand publishing, your book is printed and shipped only when someone orders it - no warehousing, no upfront costs, no risk. We set up your POD listing on Amazon KDP and IngramSpark so you earn royalties on every copy sold.",
    "benefits": [
      "Zero upfront printing costs",
      "Available on Amazon and 40,000+ retailers",
      "Multiple trim sizes and paper options",
      "Hardcover and paperback formats",
      "Royalties paid directly to you"
    ],
    "process": [
      {
        "step": "File Preparation",
        "desc": "Interior and cover files formatted to POD specs."
      },
      {
        "step": "Platform Setup",
        "desc": "KDP and IngramSpark accounts configured."
      },
      {
        "step": "Proof Order",
        "desc": "Physical proof copy ordered for your review."
      },
      {
        "step": "Approval",
        "desc": "You approve the proof before going live."
      },
      {
        "step": "Distribution",
        "desc": "Book made available across global retailers."
      }
    ],
    "whyChoose": [
      "Zero upfront printing or inventory costs",
      "Available on Amazon and 40,000+ retailers worldwide",
      "Multiple trim sizes: 5x8, 6x9, 8.5x11, and custom",
      "Hardcover and paperback options available",
      "Royalties paid directly to your bank account"
    ],
    "examples": [
      {
        "title": "Paperback Novel",
        "desc": "A paperback novel published via POD. 2,000+ copies sold in the first year with zero inventory."
      },
      {
        "title": "Hardcover Memoir",
        "desc": "A hardcover memoir published at $24.99 retail. Author earns $8 per copy with no upfront costs."
      },
      {
        "title": "Large Print Edition",
        "desc": "A large print edition created for accessibility. Available through libraries and Amazon simultaneously."
      }
    ],
    "results": [
      "300+ POD titles launched",
      "$1.2M+ in POD royalties for clients",
      "40,000+ retailers reached",
      "Zero inventory cost for all clients"
    ],
    "faq": [
      {
        "q": "Do I have to buy copies in bulk?",
        "a": "No. Print-on-demand means one book is printed when one is ordered. Zero inventory."
      },
      {
        "q": "How much do I earn per copy?",
        "a": "It depends on the book size, price, and platform. We help you set the right price for maximum profit."
      },
      {
        "q": "Can I order author copies for myself?",
        "a": "Yes. Author copies are available at print cost, which is typically 40-50% below retail price."
      }
    ],
    "relatedServices": [
      "self-publishing",
      "book-formatting",
      "book-cover-design",
      "isbn-copyright"
    ]
  },
  {
    "slug": "book-cover-design",
    "title": "Book Cover Design",
    "tagline": "Attractive, Eye-Catching and Affordable Book Cover Design Services That Make Readers Pick Your Book Up",
    "category": "Book Cover Design Services",
    "img": "/service-cover-design.webp",
    "metaTitle": "Book Cover Design Services | Beyond Book Publishing",
    "metaDesc": "Attractive, eye-catching, and affordable book cover design services for fiction, non-fiction, children's books, Kindle, and Amazon KDP print-ready formats.",
    "gallery": [
      "/service-cover-design.webp",
      "/gal-cover-2.webp",
      "/gal-cover-3.webp",
      "/svc-book-writing.webp"
    ],
    "description": "There is an old saying, do not judge a book by its cover, but in this book industry when your book is live and published, your readers will be judging your book by their covers. Because an attractive and beautiful cover will decide whether they are going to purchase your book or not.",
    "editorialContent": {
      "eyebrow": "Book Cover Design Services",
      "h1": "Attractive, Eye-Catching and Affordable Book Cover Design Services That Make Readers Pick Your Book Up",
      "leadParagraphs": [
        "There is an old saying, do not judge a book by its cover, but in this book industry when your book is live and published, your readers will be judging your book by their covers. Because an attractive and beautiful cover will decide whether they are going to purchase your book or not.",
        "Judging something on the basis of colors, illustrations, and artwork is very common in this book industry and this is not a flaw in human nature. It's something based on the evidence and something every author must take care of. These days Cover Design Help services have to create something different that grabs the user's attention and makes your book sell at the same time. Author Book Cover Design should stand out and its importance becomes huge in any case, no matter if you have a Fiction Book Cover Design, Non-Fiction Book Cover Design, or a Children's Book Cover Design.",
        "The Amazon Book Cover Design service has to be developed and built around one motive and that is giving your book a great visual identity. Kindle Cover Design Services have to design a custom cover design for each and every book they do."
      ],
      "sections": [
        {
          "heading": "Book Jacket Design Services with Your 3D Book Cover Design Must Be State of the Art Work",
          "headingLevel": "h2",
          "paragraphs": [
            "Before manuscript Cover Design development, we share a questionnaire to get your actual cover requirements. Publishing cover design services may come with multiple cover concepts at times and you can select the best one for your book.",
            "When the audience lands upon the publishing platform's page, there is a very short moment when a potential reader will see your book cover and has to decide if they find this book interesting or not, and they are going to judge from the cover and synopsis of the book. Book Illustration cover design must portray the actual concepts of the content and the reader should find it very attractive. The intent will be professional graphic design for books across all genres and formats, from print to eBook, shaping global, market-aware covers built to perform greatly."
          ]
        },
        {
          "heading": "Custom Book Cover Design Built For Real Genres, Real Readers, Real Outcomes",
          "headingLevel": "h2",
          "paragraphs": [
            "A professional book cover designer for every cover is the basic requirement while designing something great. A book cover design company should be aiming for an eBook cover design intended for a specific author, a specific story, and a precise audience as well."
          ]
        },
        {
          "heading": "Amazon KDP Cover Design Service for Authors",
          "headingLevel": "h2",
          "paragraphs": [
            "When you are looking around for book cover designers for hire, you will find countless services who will be offering you paperback book cover design. There are many design services available to authors today, but you have to select the most affordable book cover design service for yourself. Your book cover designer should be very professional and proficient with dealing with complex covers and should be offering custom cover artwork."
          ]
        },
        {
          "heading": "Illustrated Book Covers Requirements",
          "headingLevel": "h3",
          "paragraphs": [],
          "bullets": [
            "Should be a genre-specific design strategy provided with hardcover and paperback covers.",
            "Print-ready cover with typography that works on a massive scale.",
            "KDP cover requirements should be fulfilled and should be Print-Ready and Multi-Format Compatible.",
            "Must offer revisions on the design process."
          ]
        }
      ]
    },
    "benefits": [
      "Genre-specific design strategy for hardcover and paperback covers",
      "Print-ready cover with typography that works at every scale",
      "KDP cover requirements fulfilled and multi-format compatible",
      "Custom cover artwork and 3D book cover design",
      "Revisions included throughout the design process"
    ],
    "process": [
      {
        "step": "Brief",
        "desc": "Your genre, audience, and design preferences."
      },
      {
        "step": "Concepts",
        "desc": "3 initial design concepts presented."
      },
      {
        "step": "Selection & Refinement",
        "desc": "Choose your favorite and we refine."
      },
      {
        "step": "Revisions",
        "desc": "Unlimited changes until you love it."
      },
      {
        "step": "Final Files",
        "desc": "Print and digital files delivered."
      }
    ],
    "whyChoose": [
      "100% custom designs - never templates",
      "Front, back, and spine included for print books",
      "Print-ready and ebook thumbnail formats",
      "Unlimited revision rounds until you love it",
      "Designed by award-winning cover artists"
    ],
    "examples": [],
    "results": [],
    "faq": [],
    "relatedServices": [
      "author-website",
      "social-media-marketing",
      "audiobook-production",
      "self-publishing"
    ]
  },
  {
    "slug": "audiobook-production",
    "title": "Audiobook Production",
    "tagline": "Professional Audiobook Publishing Services for New and Seasoned Authors",
    "category": "Audiobook",
    "img": "/service-audiobook.webp",
    "metaTitle": "Professional Audiobook Publishing Services | Beyond Book Publishing",
    "metaDesc": "Professional audiobook publishing, voice over, narration, mastering, and ACX/Audible/Spotify distribution services for new and seasoned authors.",
    "gallery": [
      "/service-audiobook.webp",
      "/gal-audio-2.webp",
      "/gal-audio-3.webp",
      "/service-marketing.webp"
    ],
    "description": "At Beyond Book Publishing, our professional audiobook publishing service always walks you through the process in the most simple way and guides you through each and every phase of moving a completed book into a professionally transformed audiobook.",
    "editorialContent": {
      "eyebrow": "Audiobook",
      "h1": "Professional Audiobook Publishing Services for New and Seasoned Authors",
      "leadParagraphs": [
        "At Beyond Book Publishing, our professional audiobook publishing service always walks you through the process in the most simple way and we will guide you through each and every phase of moving a completed book into a professionally transformed audiobook.",
        "Audiobook Voice Over Services guide their clients right from manuscript review and production process to publishing preparation and later on the digital platform setup. Professional Narration Services assist you whether you are a new or a seasoned author trying to explore audio, or a self-published expert expanding your current catalog—our service manages the coordination and technical details for you. Audiobook Editing Services make sure that your audiobook meets the precise standards contemporary listeners and major retailers expect."
      ],
      "sections": [
        {
          "heading": "An Audiobook Mastering Service Built Around Your Book",
          "headingLevel": "h2",
          "paragraphs": [
            "It is very important that you select the best ACX Audiobook Publishing service because the publishing process involves more than just recording a voice. A professional audiobook publishing company always makes sure that not just the narration, recording, and sound effects, but the entire publishing process is of optimum quality. Professional Audible audiobook publishing coordinates manuscript review, quality assurance, and platform settings into a single procedure, and this is why with Amazon Audiobook Publishing you don't have to deal with different service providers—just one stop that guarantees eBook to Audiobook Conversion in a smooth way.",
            "Book to Audio Conversion Services always support self-published authors, business people, professionals, doctors, nurses, coaches, educators, and thought leaders who want to get their significant books converted into audiobooks without losing time to technical needs.",
            "We do Fiction Audiobook Production and many of our clients belong to this genre. Non-Fiction Audiobook Production is also very critical and requires great expertise from the first assessment of your manuscript's audio readiness to the concluding book publishing checklist, undergoing an extensive quality assurance process.",
            "Children's Audiobook Services are one of the most popular and widely marketed genres in this audiobook niche. New and returning clients require Author Audiobook Publishing Support following the production phase. You may be looking around for full audiobook production services and get confused with similar names and services. Studio Recording Services should follow a publishing process which is customized and user-friendly as well. A Voice Talent Service should be built in such a way that it keeps you informed and in control of your book's direction."
          ]
        },
        {
          "heading": "Audiobook Production and Publishing Process",
          "headingLevel": "h2",
          "paragraphs": [
            "Audiobook Distribution Platforms are chosen following the production phase. You need a strategy that extends your book's reach to millions around the globe. Global Audiobook Distribution enables you to achieve massive outreach to the audience that is actively looking for your genre."
          ]
        },
        {
          "heading": "Publishing Audio Solutions That Fit Your Needs",
          "headingLevel": "h2",
          "paragraphs": [
            "Audiobook Production Services must opt for a state-of-the-art production and publishing strategy. Your audiobook should be released on major platforms like Kobo, Audible, and Spotify following completion. Audiobook recording services should also be familiar with giving your book the right category and right keyword optimization as well."
          ]
        },
        {
          "heading": "Audiobook Narration Services That Give Your Manuscript The Right Tone And Voice",
          "headingLevel": "h2",
          "paragraphs": [
            "Amazon audiobooks are very popular these days, so if you are ready to turn your book into an audiobook, this is the ideal time to start your project. We can assist you to hire an audiobook narrator and you can select your own narrator who you think has the right tone and voice that suits your genre and book."
          ]
        },
        {
          "heading": "Build Your Audio Presence With the Right Audiobook Production Company",
          "headingLevel": "h2",
          "paragraphs": [
            "Audiobook voice over services are very helpful for self-published authors these days because they are familiar with all phases of audio production and publishing. When you are looking for Audiobook mastering and professional narration, we can help you find the audiobook narrator for your book who can deliver sound optimization using their technical skills. Audiobook creation can be challenging at times for new authors because audiobook production is so critical. Our service is intended for both new and seasoned authors—it's just a click away, and you can chat with our super-friendly client support anytime."
          ]
        }
      ]
    },
    "benefits": [
      "Manuscript review, voice over, narration, and mastering under one roof",
      "ACX, Audible, Kobo, and Spotify audiobook distribution",
      "Fiction, Non-Fiction, and Children's audiobook production",
      "Choose your narrator with the right tone and voice for your genre",
      "Dedicated category and keyword optimization for global reach"
    ],
    "process": [
      {
        "step": "Narrator Selection",
        "desc": "Choose from our roster of voice professionals."
      },
      {
        "step": "Sample Recording",
        "desc": "15-minute sample for your approval."
      },
      {
        "step": "Full Recording",
        "desc": "Complete audiobook recorded and mastered."
      },
      {
        "step": "QC Review",
        "desc": "Quality check for audio and pacing."
      },
      {
        "step": "Distribution",
        "desc": "Published on all major audio platforms."
      }
    ],
    "whyChoose": [
      "Professional voice talent matched to your genre",
      "Studio-quality recording and audio mastering",
      "Published on ACX, Audible, Kobo, and Spotify",
      "Extensive quality assurance process",
      "Friendly support for both new and seasoned authors"
    ],
    "examples": [],
    "results": [],
    "faq": [],
    "relatedServices": [
      "book-cover-design",
      "social-media-marketing",
      "author-website",
      "self-publishing"
    ]
  },
  {
    "slug": "author-website",
    "title": "Author Website",
    "tagline": "Author Website Development Services That Strengthen Your Online Author Identity",
    "category": "Author Website",
    "img": "/svc-author-website.webp",
    "metaTitle": "Author Website Development Services | Beyond Book Publishing",
    "metaDesc": "Author website development services that reflect your voice, showcase your books, and convert visitors into loyal readers across every screen and search engine.",
    "gallery": [
      "/svc-author-website.webp",
      "/gal-web-2.webp",
      "/gal-web-3.webp",
      "/service-marketing.webp"
    ],
    "description": "Your website is often the first impression readers, agents, and media contacts have of you. A slow, generic site costs you trust and sales. Beyond Book Publishing builds author-focused websites that reflect your voice, showcase your work, and convert visitors into loyal readers.",
    "editorialContent": {
      "eyebrow": "Author Website",
      "h1": "Author Website Development Services That Strengthen Your Online Author Identity",
      "leadParagraphs": [
        "Your website is often the first impression readers, agents, and media contacts have of you. A slow, generic site costs you trust and sales. Beyond Book Publishing builds author-focused websites that reflect your voice, showcase your work, and convert visitors into loyal readers."
      ],
      "sections": [
        {
          "heading": "Turning Your Author Vision Into a Digital Experience Readers Remember",
          "headingLevel": "h2",
          "paragraphs": [
            "Your website is the hub of your author brand, where search engines find you, readers connect with your story, media professionals decide to feature you, and book buyers take that final step.",
            "At Beyond Book Publishing, we build author platforms rooted in your genre, audience, and publishing goals, with every design and content decision made to serve your readers and boost your visibility. Whether you are launching a debut, refreshing ahead of a new series, or starting from scratch, our publishing knowledge and digital expertise give your online presence the foundation it deserves."
          ]
        },
        {
          "heading": "From Manuscript to Market: Author Websites We Have Brought to Life",
          "headingLevel": "h2",
          "paragraphs": [
            "The measure of any web development team is the quality and diversity of the work they produce. We have developed author websites for debut novelists, established non-fiction voices, children's book authors, memoirists, and genre fiction writers across multiple markets.",
            "Each project begins with a deep understanding of the author's readership and brand direction, and ends with a site that performs beautifully across every screen and search engine."
          ]
        }
      ]
    },
    "benefits": [
      "Custom author-focused design rooted in your genre and audience",
      "Fast, mobile-responsive performance across every screen",
      "Built for search engine visibility and media credibility",
      "Showcases your books, story, and brand direction",
      "Designed to convert visitors into loyal readers"
    ],
    "process": [
      {
        "step": "Discovery",
        "desc": "We learn your brand, genre, and audience."
      },
      {
        "step": "Design Mockup",
        "desc": "Custom design presented for your approval."
      },
      {
        "step": "Development",
        "desc": "Fully coded, tested website built."
      },
      {
        "step": "Content Setup",
        "desc": "Your bio, books, and photos added."
      },
      {
        "step": "Launch",
        "desc": "Site goes live with your domain."
      }
    ],
    "whyChoose": [
      "Custom design that matches your brand and genre",
      "Mobile-responsive and fast-loading on all devices",
      "SEO-optimized from day one for Google discoverability",
      "Book showcase with buy links, reviews, and sample chapters",
      "Blog, contact form, and newsletter signup included"
    ],
    "examples": [],
    "results": [],
    "faq": [],
    "relatedServices": [
      "book-cover-design",
      "social-media-marketing",
      "audiobook-production",
      "self-publishing"
    ]
  },
  {
    "slug": "social-media-marketing",
    "title": "Book Marketing",
    "tagline": "Book Marketing Services That Turn Authors Into Recognized Brands",
    "category": "Book Marketing",
    "img": "/service-marketing.webp",
    "metaTitle": "Book Marketing & Social Media Promotion Services | Beyond Book Publishing",
    "metaDesc": "Custom book marketing services, Amazon Kindle book promotion, SEO, email marketing, book PR, and social media campaigns that turn authors into recognized brands.",
    "gallery": [
      "/service-marketing.webp",
      "/gal-social-2.webp",
      "/gal-social-3.webp",
      "/svc-author-website.webp"
    ],
    "description": "Completing the book manuscript and publishing it on Amazon KDP is only the first step—then comes the digital marketing of your book. Strategic promotion and Custom Book Marketing Services turn the table in your favor.",
    "editorialContent": {
      "eyebrow": "Book Marketing",
      "h1": "Book Marketing Services That Turn Authors Into Recognized Brands",
      "leadParagraphs": [
        "Completing the book manuscript and publishing it on Amazon KDP is supposed to be the first step, and then comes the digital marketing of your book. Strategic promotion and book marketing is something your book needs soon after publishing. Even exceptional books may go unnoticed when someone publishes them—because publishing only helps you submit the book on digital platforms, while what makes your book sell is Custom Book Marketing Services that turn the table in your favor.",
        "Author visibility is something that you might be looking for. There are many authors who look around for custom book marketing services and book marketing campaign services because they have already published their books. We offer our custom Amazon book marketing services to refine your presence and generate interest through targeted promotion campaigns based on the right keyword research. Online author presence and personal branding are the most important features of Kindle Book Promotion. As your marketing agency, we ensure you stand apart from the competition."
      ],
      "sections": [
        {
          "heading": "Professional Book Marketing Company to Grow Your Audience and Book Sales",
          "headingLevel": "h2",
          "paragraphs": [
            "Every successful campaign begins with a clear Social Media Book Marketing plan. As a professional book marketing company, any service should take the time to understand the scope and target audience of the book and genre specifically. Our Author Branding Services approach combines audience research, accurate book positioning, and a proper promotion plan."
          ]
        },
        {
          "heading": "Book Visibility Services and Results Dependence",
          "headingLevel": "h2",
          "paragraphs": [
            "For your book SEO marketing, you will work directly with marketing specialists who explain your marketing strategy clearly. Email Marketing for Authors is at your disposal, and we offer proper timelines along with strategic platform selection. Influencer book marketing is also an option these days for authors who want to promote their book. We also handle press releases for books, knowing it requires a collaborative process.",
            "Our book PR services team assesses your manuscript's strengths first, and only then do we pinpoint your most important and promising reader segments. Digital Book Marketing results in genuine readers actually finding your work and is directly connected to global book promotion. We perform book marketing by devising a book advertising campaign plan that helps generate buzz following book publishing."
          ]
        },
        {
          "heading": "Hire Book Marketing Services With a Clear Vision and Bespoke Strategy",
          "headingLevel": "h2",
          "paragraphs": [
            "Content marketing for authors is a very important and delicate process. The service writes articles, blogs, and press releases for the best ranking. Every author's marketing needs are different, as is every book distribution strategy. We make sure that social media promotion is included in the marketing service you choose.",
            "Social Media Marketing Services start with a consultation before recommending a strategy. Any social media marketing agency has to look at your genre, your existing platform, and your motives to shape a strategy that actually fits. When you hire book marketing services with our team, you get a campaign built with fair pricing and a very clear project scope. A social media marketing company has to build trust and turn casual buyers into loyal followers. Great social media management companies today know that visibility alone does not create lasting connections, and they work to boost return on investment.",
            "Great social media marketing services also recognize that reader engagement shouldn't end after the final page. As a social media content marketing service, we bridge this gap by creating email sequences that deliver custom and unique content."
          ]
        },
        {
          "heading": "Why Social Media Marketing on Instagram Matters",
          "headingLevel": "h3",
          "paragraphs": [],
          "bulletIntro": "A well-marketed Instagram can:",
          "bullets": [
            "Shape a global reach of millions of potential readers",
            "Build hype and boost book sales",
            "Get you a great rank on Kindle & other platforms"
          ]
        }
      ]
    },
    "benefits": [
      "Custom Amazon KDP and Kindle Book Promotion campaigns",
      "Book SEO, keyword research, and global digital book marketing",
      "Social Media Book Marketing, Instagram promotion, and influencer outreach",
      "Email Marketing for Authors, press releases, and book PR services",
      "Transparent campaign pricing with clear project scope"
    ],
    "process": [
      {
        "step": "Audit",
        "desc": "Review of your current social presence."
      },
      {
        "step": "Strategy",
        "desc": "Custom content calendar built for your genre."
      },
      {
        "step": "Content Creation",
        "desc": "Graphics, captions, and video clips produced."
      },
      {
        "step": "Publishing & Scheduling",
        "desc": "Posts scheduled and published for you."
      },
      {
        "step": "Reporting",
        "desc": "Monthly performance report with growth metrics."
      }
    ],
    "whyChoose": [
      "Custom Amazon book marketing & keyword research",
      "Book SEO, PR press releases, and content marketing",
      "Social Media & Instagram marketing to boost Kindle rankings",
      "Dedicated email marketing sequences for lasting reader engagement",
      "Fair pricing with clear project scope"
    ],
    "examples": [],
    "results": [],
    "faq": [],
    "relatedServices": [
      "book-cover-design",
      "author-website",
      "audiobook-production",
      "book-trailer"
    ]
  },
  {
    "slug": "book-trailer",
    "title": "Book Trailer",
    "tagline": "A cinematic preview that sells your book.",
    "category": "Book Marketing",
    "img": "/svc-book-trailer.webp",
    "gallery": [
      "/svc-book-trailer.webp",
      "/gal-trailer-2.webp",
      "/gal-trailer-3.webp",
      "/service-marketing.webp"
    ],
    "description": "Book trailers are one of the most powerful marketing tools an author can have. We produce professional, cinematic book trailers that capture the mood of your story and drive readers to buy - perfect for social media, your website, and Amazon.",
    "benefits": [
      "Professional scriptwriting and storyboarding",
      "Cinematic visuals and licensed music",
      "60 - 90 second optimized length",
      "Formatted for YouTube, Instagram, and TikTok",
      "Full rights - use it anywhere forever"
    ],
    "process": [
      {
        "step": "Brief",
        "desc": "We learn your book's tone, genre, and key hooks."
      },
      {
        "step": "Script & Storyboard",
        "desc": "A detailed shot-by-shot plan presented to you."
      },
      {
        "step": "Production",
        "desc": "Video produced with visuals, voiceover, and music."
      },
      {
        "step": "Revisions",
        "desc": "Two rounds of edits until you love it."
      },
      {
        "step": "Delivery",
        "desc": "Final video in all required formats."
      }
    ],
    "whyChoose": [
      "Professional scriptwriting and storyboarding",
      "Cinematic visuals with licensed music and sound design",
      "60-90 second optimized length for maximum engagement",
      "Formatted for YouTube, Instagram, TikTok, and Amazon",
      "Full rights - use it anywhere, forever"
    ],
    "examples": [
      {
        "title": "Thriller Trailer",
        "desc": "A dark, atmospheric thriller trailer with 1.5M views on YouTube and 50,000 book sales linked from the video."
      },
      {
        "title": "Romance Trailer",
        "desc": "A romantic, emotional trailer that went viral on TikTok. Generated 3,000 book sales in 2 weeks."
      },
      {
        "title": "Fantasy Trailer",
        "desc": "A fantasy trailer with stunning visuals and an epic soundtrack. Featured on a book blog with 100K subscribers."
      }
    ],
    "results": [
      "100+ book trailers produced",
      "1.5M+ average views per trailer",
      "50K+ average book sales per trailer",
      "All platforms formatted included"
    ],
    "faq": [
      {
        "q": "How long is a book trailer?",
        "a": "60-90 seconds is the sweet spot. Long enough to tell the story, short enough to keep attention."
      },
      {
        "q": "Where can I use it?",
        "a": "Anywhere! YouTube, TikTok, Instagram, Facebook, your website, Amazon Author Central, and book launch events."
      },
      {
        "q": "Do I own the video?",
        "a": "Yes. Full rights. You can use it forever, anywhere, with no restrictions."
      }
    ],
    "relatedServices": [
      "social-media-marketing",
      "author-website",
      "book-cover-design",
      "audiobook-production"
    ]
  }
];



