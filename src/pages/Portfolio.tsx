import React, { useState } from "react";
import { useCMS } from "../components/CMSContext";
import { Layout } from "../components/Layout";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { QuoteModal } from "../components/QuoteModal";
import { PortfolioShowcase } from "../components/PortfolioShowcase";
import { ExtraPageContent } from "../components/ExtraPageContent";

export const Portfolio: React.FC = () => {
  const { data: cms } = useCMS();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <Layout
      title={cms.seo_portfolio_title || "Our Published Books Showcase Gallery | Beyond Book Publishing"}
      description={cms.seo_portfolio_desc || "Browse published novels, memoirs, non-fiction guides, Biblical works, and illustrated children's books created by Beyond Book Publishing."}
    >
      {/* Breadcrumb Strip */}
      <div className="bg-cream/80 border-b border-gray-200/70 py-3">
        <div className="container mx-auto px-4 md:px-6">
          <Breadcrumbs items={[{ label: "Portfolio" }]} />
        </div>
      </div>

      {/* Intro Header */}
      <section className="bg-navy text-white py-16 text-center relative overflow-hidden" id="portfolio-banner">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f5c518_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-3xl space-y-4">
          <span className="text-gold font-bold uppercase tracking-widest text-xs md:text-sm">
            Our Portfolio
          </span>
          <h1 className="text-4xl md:text-5xl font-serif font-black leading-tight">
            {cms.seo_portfolio_h1 || "Published Books & Custom Illustrations Portfolio"}
          </h1>
          <p className="text-gray-300 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Every manuscript, custom cover design, and children&apos;s book spread in our portfolio represents a collaborative achievement between our specialists and our authors.
          </p>
        </div>
      </section>

      {/* Full Interactive Multi-Genre Portfolio Showcase */}
      <PortfolioShowcase
        sectionId="portfolio-gallery-wrapper"
        eyebrow="Browse By Genre"
        heading="Books We've Created"
        description="Select any genre tab below to view distinct covers, custom children's illustrations, memoirs, fiction, and non-fiction titles."
      />

      {/* Bottom CTA */}
      <section className="bg-navy py-16 text-center text-white relative overflow-hidden" id="portfolio-grid-cta">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-4xl font-serif font-black mb-3">
            Want to See Your Book Featured Next?
          </h2>
          <p className="text-gray-300 text-sm max-w-lg mx-auto mb-8 leading-relaxed">
            Collaborate directly with our in-house writers, editors, illustrators, and cover designers to bring your book to global shelves.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="bg-gold hover:bg-yellow-400 text-navy font-bold px-8 py-3.5 rounded-md text-sm cursor-pointer hover:scale-103 transition-transform"
          >
            Launch Free Consultation Proposal
          </button>
        </div>
      </section>

      <ExtraPageContent pageKey="portfolio" />

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source="portfolio-gallery-page"
        title="Publish Your Book With Us"
        subtitle="Share your book vision and receive a custom publishing proposal within 24 hours."
      />
    </Layout>
  );
};
