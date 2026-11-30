import React, { useState } from "react";
import { Link } from "wouter";
import { useCMS } from "../components/CMSContext";
import { Layout } from "../components/Layout";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { QuoteModal } from "../components/QuoteModal";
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

  const phoneDisplay = cms.phone_number || cms.hero_phone || "+1 (800) 555-0199";
  const phoneHref = `tel:${phoneDisplay.replace(/\s/g, "")}`;

  const inHouseCapabilities = [
    { label: "Book Writing & Editing", href: "/services/ghost-writing" },
    { label: "Proofreading & Reformatting", href: "/services/proofreading" },
    { label: "Custom Cover Design", href: "/services/book-cover-design" },
    { label: "Publishing & Distribution", href: "/services/self-publishing" },
    { label: "Marketing & Promotion", href: "/services/social-media-marketing" },
    { label: "Author Website", href: "/services/author-website" },
    { label: "Audiobook Production", href: "/services/audiobook-production" },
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
            Beyond Book Publishing
          </span>

          <h1 className="text-4xl md:text-6xl font-serif font-black leading-tight text-white">
            About Us
          </h1>

          <p className="text-gray-200 text-base md:text-xl mt-6 leading-relaxed max-w-3xl mx-auto">
            Beyond Book Publishing is intended to transform your book ideas into completed drafts and then into published books. We have been working in this industry for more than a decade now.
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
                Transforming Your Book Ideas Into Published Books
              </h2>

              <div className="space-y-5 text-slate-700 leading-[1.85] text-base md:text-[17px]">
                <p>
                  Beyond Book Publishing is intended to transform your book ideas into completed drafts and then into published books. We have been working in this industry for more than a decade now. We have a team of selected professional editors, writers, marketers, and publicists for you who can refine your book sentences for clarity and flow, while our cover designers develop the artwork for you.
                </p>
                <p>
                  Our publicists will help you publish your book on a variety of publishing platforms. Our service is based on the self-publishing model, and this is why you retain all the royalties and copyrights of your book. We make sure royalties are yours and we don&apos;t keep any kind of book royalties.
                </p>
                <p>
                  Our consultants discuss all your project requirements in depth with you first. Once we are on the same page and you want to sign up with us, we share and sign the contract. We make sure that the agreed service is in a documented form and we work strictly according to it. Our experts prepare your manuscript for print, e-readers, and audiobook applications, while our publicists handle all submission and distribution documentation across publishing platforms with their respective requirements.
                </p>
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
              <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-navy">
                <img
                  src={cms.about_intro_img || "/assets/writing-desk-CeaHrFGY.webp"}
                  alt={cms.about_intro_img_alt || "Beyond Book Publishing editorial desk"}
                  loading="lazy"
                  decoding="async"
                  width={600}
                  height={480}
                  className="w-full h-[440px] object-cover hover:scale-105 transition-transform duration-700"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes("unsplash")) {
                      target.src =
                        "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800";
                    }
                  }}
                />
              </div>

              <div className="absolute -bottom-5 -left-5 w-40 h-40 bg-gold rounded-2xl -z-10 shadow-lg" />
              <div className="absolute -top-5 -right-5 w-32 h-32 border-4 border-navy rounded-2xl -z-10" />

              <div className="absolute -top-4 left-5 bg-white text-navy px-5 py-3 rounded-xl shadow-xl border border-gray-100 flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-gold" />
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

          <div className="border-l-4 border-gold pl-5 md:pl-7 mb-7">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
              How We Assist Our Authors Publish With Confidence
            </h2>
          </div>

          <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
            <p>
              We believe in an in-house team and we do not outsource any project outside our company. Each and every member we have for you is super-friendly. Our team is a one-stop solution for your book writing, publishing, marketing, and distribution needs. We assist you throughout your entire publishing journey.
            </p>
            <p>
              When you land upon our website for the very first time, our friendly consultants discuss your vision over chat support or a call so you can share your thoughts freely with them. We ask you about your written outline or manuscript before moving on to project contracts, because a professional publishing service must begin with genuine curiosity regarding your characters, your argument, and the scope of writing your specific book.
            </p>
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

          <div className="border-l-4 border-gold pl-5 md:pl-7 mb-7">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
              One-Stop Solution For Your Publishing Help Under One Roof
            </h2>
          </div>

          <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
            <p>
              Our professional team of experts for each role works in-house and under one roof. This business model makes our service dependable and eliminates the need to chase different service providers for different technical tasks. We know how to execute your requests in the most accurate way while you always retain your book royalties.
            </p>
            <p>
              Due to this integrated approach, you do not have to consult multiple separate experts—a dedicated account manager takes care of all the services you are looking for. No matter what kind of service you need, your dedicated account manager works across all genres and services including publishing, marketing, promotion, distribution, author website, and audiobook production.
            </p>
            <p>
              It is a common observation that new authors initially attempt to hire separate providers for different stages like editing and proofreading, cover design, reformatting, and book distribution. This path brings significant administrative burdens, because each vendor operates within their own systems, timelines, and pricing models. You end up managing multiple relationships and dealings instead of focusing on the most important phase—your writing. We solve this issue by offering every aspect of the book industry under one roof, letting you dedicate your focus to your book manuscript.
            </p>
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

          <div className="border-l-4 border-gold pl-5 md:pl-7 mb-7">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white leading-snug">
              Meeting Deadlines and Hidden Charges
            </h2>
          </div>

          <div className="space-y-5 text-gray-200 text-base md:text-[17px] leading-[1.85]">
            <p>
              We don&apos;t believe in hidden charges for your book project. There are no concealed charges or fees that appear after the signing-up process. The best part is that all features are clearly mentioned upfront in the contract, and we remain fully accountable for meeting everything documented there.
            </p>
            <p>
              Our process is completely transparent and protects the integrity of your project with one hundred percent privacy and ownership rights. We respect our clients who choose us among hundreds and thousands of other services, and we have simplified the publishing process for you. Following completion, we provide the source files of your custom cover design and the manuscript in different file formats for your records. This transparency always protects your project, time, and investment throughout the publishing course.
            </p>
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

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source="about-us-page"
      />
    </Layout>
  );
};
