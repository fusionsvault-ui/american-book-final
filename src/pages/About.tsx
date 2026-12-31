import React, { useState } from "react";
import { Link } from "wouter";
import { useCMS, fallbackCMSData } from "../components/CMSContext";
import { Layout } from "../components/Layout";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { QuoteModal } from "../components/QuoteModal";
import { ExtraPageContent } from "../components/ExtraPageContent";
import {
  ShieldCheck,
  CheckCircle2,
  Phone,
  ArrowRight,
  FileCheck2,
  Users,
  BookOpen,
  Layers,
} from "lucide-react";

export const About: React.FC = () => {
  const { data: cms } = useCMS();
  const [modalOpen, setModalOpen] = useState(false);

  const content = cms.about_page_content || fallbackCMSData.about_page_content!;
  const phoneDisplay = cms.phone_number || cms.hero_phone || "+1 (800) 555-0199";
  const phoneHref = `tel:${phoneDisplay.replace(/\s/g, "")}`;

  const inHouseCapabilities = [
    { label: "Ghost Writing", href: "/services/ghost-writing" },
    { label: "Book Writing", href: "/services/book-writing" },
    { label: "Autobiography Publishing", href: "/services/autobiography-publishing" },
    { label: "Book Editing and Proofreading", href: "/services/book-editing-and-proofreading" },
    { label: "Book Publishing", href: "/services/book-publishing" },
    { label: "Self Publishing", href: "/services/self-publishing" },
    { label: "Book Cover Design", href: "/services/book-cover-design" },
    { label: "Book Marketing", href: "/services/book-marketing" },
    { label: "Audiobook Publishing", href: "/services/audiobook-publishing" },
  ];

  return (
    <Layout
      title={cms.seo_about_title || "About Us | Beyond Book Publishing"}
      description={
        cms.seo_about_desc ||
        "Beyond Book Publishing transforms your book ideas into completed drafts and published books with an in-house team, 100% royalties, and transparent contracts."
      }
    >
      {/* Hero Banner */}
      <section className="relative bg-navy text-white py-20 md:py-24 overflow-hidden" id="about-hero">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f5c518_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center max-w-4xl">
          <div className="flex justify-center mb-6">
            <Breadcrumbs light items={[{ label: "About Us" }]} />
          </div>

          <span className="inline-block text-gold font-bold uppercase tracking-[0.2em] text-xs border-b-2 border-gold/60 pb-1 mb-5">
            {content.hero_eyebrow}
          </span>

          <h1 className="text-4xl md:text-6xl font-serif font-black leading-tight text-white">
            {content.hero_h1}
          </h1>

          <p className="text-gray-200 text-base md:text-xl mt-6 leading-relaxed max-w-3xl mx-auto">
            {content.hero_subtext}
          </p>

          {/* Key Guarantees Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 pt-8 border-t border-white/10">
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-serif font-black text-gold">10+ Years</p>
              <p className="text-xs uppercase tracking-wider text-gray-300 font-bold mt-1">
                Publishing Experience
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-serif font-black text-gold">100%</p>
              <p className="text-xs uppercase tracking-wider text-gray-300 font-bold mt-1">
                Royalties &amp; Copyrights
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-serif font-black text-gold">In-House</p>
              <p className="text-xs uppercase tracking-wider text-gray-300 font-bold mt-1">
                Zero Outsourcing
              </p>
            </div>
            <div className="text-center">
              <p className="text-2xl md:text-3xl font-serif font-black text-gold">No Hidden</p>
              <p className="text-xs uppercase tracking-wider text-gray-300 font-bold mt-1">
                Charges or Fees
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Who We Are & Self-Publishing Model */}
      <section className="py-16 md:py-24 bg-white" id="about-overview">
        <div className="container mx-auto px-4 md:px-6 max-w-6xl">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-navy font-bold text-xs uppercase tracking-[0.18em]">
                <span className="w-8 h-[2px] bg-gold inline-block" />
                <span>Our Self-Publishing Model</span>
              </div>

              <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
                {content.overview_heading}
              </h2>

              <div className="space-y-5 text-slate-700 leading-[1.85] text-base md:text-[17px]">
                {content.overview_paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                {[
                  "100% Royalties Kept by You",
                  "100% Copyright Ownership",
                  "Documented Service Contract",
                  "Print, e-Reader & Audiobook Ready",
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 text-navy font-bold text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 text-gold flex-shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap gap-4">
                <button
                  onClick={() => setModalOpen(true)}
                  className="bg-gold hover:bg-yellow-400 text-navy font-extrabold px-8 py-3.5 rounded-md shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer transition-all text-sm"
                >
                  <span>Schedule A Free Consultation</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 border-2 border-navy text-navy hover:bg-navy hover:text-white font-bold px-6 py-3.5 rounded-md transition-all text-sm"
                >
                  <Phone className="w-4 h-4 text-gold" />
                  <span>{phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Visual with Trust Seal */}
            <div className="lg:col-span-5 relative">
              <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-navy aspect-[4/3]">
                <img
                  src={cms.about_intro_img || "/images/svc-ghostwriting.webp"}
                  alt={cms.about_intro_img_alt || "Beyond Book Publishing editorial studio"}
                  loading="lazy"
                  decoding="async"
                  width={640}
                  height={480}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallback) {
                      target.dataset.fallback = "1";
                      target.src = "/images/svc-ghostwriting.webp";
                    }
                  }}
                />
              </div>

              <div className="hidden md:block absolute -bottom-5 -left-5 w-36 h-36 bg-gold rounded-2xl -z-10 shadow-lg" />
              <div className="hidden md:block absolute -top-5 -right-5 w-28 h-28 border-4 border-navy rounded-2xl -z-10" />

              <div className="mt-4 md:mt-0 md:absolute md:-top-4 md:left-5 bg-white text-navy px-5 py-3 rounded-xl shadow-xl border border-gray-100 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-gold flex-shrink-0" />
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-navy">
                    100% Ownership
                  </p>
                  <p className="text-[11px] text-gray-500 font-medium">
                    Royalties &amp; Copyrights Are Yours
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: How We Assist Our Authors Publish With Confidence */}
      <section className="py-16 md:py-22 bg-[#f8f6f0] border-y border-gray-200/80" id="about-assist">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-navy flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5 text-gold" />
            </div>
            <span className="text-navy font-bold uppercase tracking-[0.18em] text-xs">
              Dedicated In-House Support
            </span>
          </div>

          <div className="mb-7">
            <div className="w-12 h-[2px] bg-gold mb-4" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
              {content.assist_heading}
            </h2>
          </div>

          <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
            {content.assist_paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: One-Stop Solution For Your Publishing Help Under One Roof */}
      <section className="py-16 md:py-22 bg-white" id="about-one-stop">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gold flex items-center justify-center flex-shrink-0">
              <Layers className="w-5 h-5 text-navy" />
            </div>
            <span className="text-navy font-bold uppercase tracking-[0.18em] text-xs">
              Integrated Publishing Workflow
            </span>
          </div>

          <div className="mb-7">
            <div className="w-12 h-[2px] bg-gold mb-4" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
              {content.onestop_heading}
            </h2>
          </div>

          <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
            {content.onestop_paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {/* In-House Services Quick Links */}
          <div className="mt-10 pt-8 border-t border-gray-200">
            <h3 className="font-serif font-bold text-navy text-lg mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-gold" />
              <span>Everything Covered Under One Roof</span>
            </h3>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {inHouseCapabilities.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between bg-[#f8f6f0] hover:bg-navy hover:text-white text-navy font-semibold text-sm px-4 py-3 rounded-lg border border-gray-200 transition-colors group"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 transition-transform" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Meeting Deadlines and Hidden Charges */}
      <section className="py-16 md:py-22 bg-navy text-white relative overflow-hidden" id="about-transparency">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f5c518_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="container mx-auto px-4 md:px-6 max-w-4xl relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-gold flex items-center justify-center flex-shrink-0">
              <FileCheck2 className="w-5 h-5 text-navy" />
            </div>
            <span className="text-gold font-bold uppercase tracking-[0.18em] text-xs">
              Complete Transparency &amp; Accountability
            </span>
          </div>

          <div className="mb-7">
            <div className="w-12 h-[2px] bg-gold mb-4" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white leading-snug">
              {content.transparency_heading}
            </h2>
          </div>

          <div className="space-y-5 text-gray-200 text-base md:text-[17px] leading-[1.85]">
            {content.transparency_paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-4 mt-10">
            {[
              {
                title: "Zero Hidden Fees",
                desc: "Every deliverable and cost is documented clearly in your contract before work begins.",
              },
              {
                title: "100% Privacy & Ownership",
                desc: "Your manuscript, royalties, and intellectual property remain exclusively yours.",
              },
              {
                title: "Full Source Files Delivered",
                desc: "Receive your custom cover design source files and manuscript in all required formats.",
              },
            ].map((card, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-gold/25 rounded-xl p-5"
              >
                <h3 className="font-serif font-bold text-gold text-base mb-2">
                  {card.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section
        className="py-20 bg-gold text-navy text-center relative overflow-hidden"
        id="about-cta"
      >
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <span className="text-navy font-bold uppercase tracking-widest text-xs">
            Take The Next Step
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-black mb-4 mt-2">
            Ready to Bring Your Book to Life?
          </h2>
          <p className="text-navy/85 text-base md:text-lg mb-8 max-w-2xl mx-auto">
            Connect with our friendly publishing consultants at Beyond Book Publishing to discuss your outline, manuscript, and publishing goals.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setModalOpen(true)}
              className="bg-navy hover:bg-navy/90 text-white font-extrabold px-10 py-4 rounded-md transition-all text-sm cursor-pointer shadow-xl"
            >
              Claim Your Free Publishing Consultation
            </button>
            <a
              href={phoneHref}
              className="bg-white/95 hover:bg-white text-navy font-bold px-8 py-4 rounded-md transition-all text-sm inline-flex items-center gap-2 shadow-md"
            >
              <Phone className="w-4 h-4 text-navy" />
              <span>Call Us: {phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>

      <ExtraPageContent pageKey="about" />

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source="about-us-page"
      />
    </Layout>
  );
};
