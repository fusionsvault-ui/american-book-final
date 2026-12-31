import React, { useState, useMemo } from "react";
import { Layout } from "../components/Layout";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { QuoteModal } from "../components/QuoteModal";
import { PortfolioShowcase } from "../components/PortfolioShowcase";
import { useCMS } from "../components/CMSContext";
import { ExtraPageContent } from "../components/ExtraPageContent";
import { FAQ_ITEMS } from "../data/websiteData";
import { ChevronDown, HelpCircle, ShieldCheck, BookOpen, Award, ArrowRight } from "lucide-react";

export const Faq: React.FC = () => {
  const { data: cms } = useCMS();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(FAQ_ITEMS.map((item) => item.category)));
    return ["All", ...cats];
  }, []);

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === "All") return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <Layout
      title={cms.seo_testimonials_title?.replace(/Testimonials/gi, "FAQ & Portfolio") || "Publishing FAQ & Book Portfolio | Beyond Book Publishing"}
      description="Find answers to every self-publishing, ghostwriting, editing, royalties, and children's book question — and browse our full portfolio of published book covers."
    >
      {/* Breadcrumb Strip */}
      <div className="bg-cream/80 border-b border-gray-200/70 py-3">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumbs items={[{ label: "FAQ & Portfolio" }]} />
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-navy text-white py-16 md:py-20 text-center relative overflow-hidden" id="faq-hero">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f5c518_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-4xl space-y-5">
          <span className="inline-block text-gold font-bold uppercase tracking-[0.2em] text-xs md:text-sm border-b border-gold/50 pb-1">
            Answers &amp; Published Work
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black leading-tight">
            Frequently Asked Questions &amp; Published Book Portfolio
          </h1>
          <p className="text-gray-300 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed">
            Clear answers about royalties, ghostwriting, editing, children&apos;s books, and global distribution — followed by real published covers and sample work crafted by our team.
          </p>

          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto pt-6 border-t border-white/10">
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="w-5 h-5 text-gold" />
              <span className="text-sm md:text-base font-serif font-bold text-white">100% Royalties</span>
              <span className="text-[11px] text-gray-300">Kept by You</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <BookOpen className="w-5 h-5 text-gold" />
              <span className="text-sm md:text-base font-serif font-bold text-white">3,400+ Titles</span>
              <span className="text-[11px] text-gray-300">Across All Genres</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Award className="w-5 h-5 text-gold" />
              <span className="text-sm md:text-base font-serif font-bold text-white">Zero Hidden Fees</span>
              <span className="text-[11px] text-gray-300">Upfront Contracts</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Categorized FAQ Section */}
      <section className="py-16 md:py-20 bg-white" id="faq-accordion-section">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="text-center mb-10">
            <span className="text-gold font-bold uppercase tracking-[0.2em] text-xs">
              Publishing FAQ
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-black text-navy mt-2">
              Everything Authors Ask Before Starting
            </h2>
            <p className="text-slate-600 text-sm md:text-base mt-2 max-w-xl mx-auto">
              Filter by topic or expand any question below for straightforward answers.
            </p>
          </div>

          {/* Topic Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setOpenIndex(0);
                }}
                className={`px-4 py-2 rounded-md text-xs md:text-sm font-bold border transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-navy text-gold border-navy shadow-sm"
                    : "bg-cream/60 text-slate-700 border-gray-200 hover:border-gold hover:text-navy"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Accordion List */}
          <div className="divide-y divide-gray-200 border-y border-gray-200">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={`${item.category}-${idx}`} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start justify-between gap-4 text-left cursor-pointer group"
                  >
                    <div className="flex items-start gap-3">
                      <HelpCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-widest text-amber-700 mb-1">
                          {item.category}
                        </span>
                        <h3 className="font-serif font-bold text-navy text-base md:text-lg group-hover:text-amber-700 transition-colors leading-snug">
                          {item.question}
                        </h3>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-navy flex-shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-gold" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="mt-3 pl-8 pr-6 text-slate-600 text-sm md:text-base leading-relaxed animate-in fade-in duration-150">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full Categorized Book Portfolio Showcase on the Same Page */}
      <PortfolioShowcase
        sectionId="faq-page-portfolio"
        eyebrow="Sample Work & Published Portfolio"
        heading="Explore Our Published Book Portfolio"
        description="Browse our published fiction, memoirs, non-fiction, Biblical titles, and custom-illustrated children's books. Click any genre tab to filter unique covers."
      />

      {/* Consultation CTA */}
      <section className="py-16 md:py-20 bg-navy text-white text-center relative overflow-hidden" id="faq-bottom-cta">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl space-y-5">
          <h2 className="text-3xl md:text-4xl font-serif font-black">
            Still Have Questions About Your Book?
          </h2>
          <p className="text-gray-300 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Speak directly with a Beyond Book Publishing consultant for a customized publishing roadmap, timeline, and transparent quote.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 bg-gold hover:bg-yellow-400 text-navy font-extrabold px-8 py-4 rounded-md text-sm md:text-base shadow-xl transition-transform hover:scale-102 cursor-pointer"
          >
            <span>Get A Free Publishing Consultation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <ExtraPageContent pageKey="faq" />

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source="faq-portfolio-page"
        title="Ask Our Publishing Experts"
        subtitle="Share your questions or book concept and our team will respond within 24 hours."
      />
    </Layout>
  );
};
