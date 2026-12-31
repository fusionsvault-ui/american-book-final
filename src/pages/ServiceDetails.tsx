import React, { useState, useMemo } from "react";
import { Link, useRoute } from "wouter";
import { Layout } from "../components/Layout";
import { QuoteModal } from "../components/QuoteModal";
import { BookCarousel } from "../components/BookCarousel";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { PortfolioShowcase } from "../components/PortfolioShowcase";
import { useCMS } from "../components/CMSContext";
import { SERVICES, ServiceItem } from "../data/servicesData";
import { motion } from "motion/react";
import {
  Check,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  Award,
  HelpCircle,
} from "lucide-react";

export const ServiceDetails: React.FC = () => {
  const { data: cms } = useCMS();
  const allServices = cms.services && cms.services.length > 0 ? cms.services : SERVICES;
  const [match, params] = useRoute("/services/:slug");
  const [modalOpen, setModalOpen] = useState(false);

  // Parse target service from catalog with robust slug normalization & aliases
  const service = useMemo(() => {
    if (!match || !params) return null;
    const { slug } = params as { slug: string };
    
    // 1. Direct match
    const direct = allServices.find((s) => s.slug === slug);
    if (direct) return direct;

    // 2. Normalize and check aliases (supports legacy links cleanly while excluding deleted services)
    const normalized = slug.toLowerCase().replace(/[-_\s]/g, "");
    const aliasMap: Record<string, string> = {
      ghostwriting: "ghost-writing",
      editing: "book-editing-and-proofreading",
      copyediting: "book-editing-and-proofreading",
      proofreading: "book-editing-and-proofreading",
      bookediting: "book-editing-and-proofreading",
      bookeditingandproofreading: "book-editing-and-proofreading",
      publishing: "book-publishing",
      bookpublishing: "book-publishing",
      selfpublishing: "self-publishing",
      coverdesign: "book-cover-design",
      bookcoverdesign: "book-cover-design",
      marketing: "book-marketing",
      bookmarketing: "book-marketing",
      socialmediamarketing: "book-marketing",
      audiobook: "audiobook-publishing",
      audiobooks: "audiobook-publishing",
      audiobookproduction: "audiobook-publishing",
      audiobookpublishing: "audiobook-publishing",
      ebook: "ebook-publishing",
      authorwebsite: "author-website",
      biography: "autobiography-publishing",
      biographywriting: "autobiography-publishing",
      biographypublishing: "autobiography-publishing",
      autobiography: "autobiography-publishing",
      autobiographypublishing: "autobiography-publishing",
      memoir: "memoir-writing",
      childrensbook: "childrens-book-writing",
      childrensbooks: "childrens-book-writing",
    };

    const targetSlug = aliasMap[normalized];
    if (targetSlug) {
      const aliasMatch = allServices.find((s) => s.slug === targetSlug);
      if (aliasMatch) return aliasMatch;
    }

    // 3. Normalized slug comparison
    return (
      allServices.find((s) => s.slug.replace(/-/g, "") === normalized) || null
    );
  }, [match, params, allServices]);

  // Derived related services
  const relatedServicesList = useMemo(() => {
    if (!service || !service.relatedServices) return [];
    return service.relatedServices
      .map((slug) => allServices.find((s) => s.slug === slug))
      .filter((s): s is ServiceItem => !!s);
  }, [service, allServices]);

  const serviceSchema = useMemo(() => {
    if (!service) return "";
    if (service.schemaMarkup && service.schemaMarkup.trim()) return service.schemaMarkup;
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": `${service.title} - Beyond Book Publishing`,
      "serviceType": service.title,
      "provider": {
        "@type": "Organization",
        "name": "Beyond Book Publishing",
        "url": "https://beyondbookpublishing.com"
      },
      "description": service.description || service.tagline,
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "description": "Free initial publishing consultation"
      }
    }, null, 2);
  }, [service]);

  if (!service) {
    return (
      <Layout title="Service Not Found">
        <section className="py-24 text-center">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-serif font-black text-navy mb-4">Service Not Found</h2>
            <p className="text-gray-500 mb-8">We could not locate the publishing service you requested.</p>
            <Link href="/services" className="bg-navy text-white font-bold px-6 py-2.5 rounded-lg hover:bg-gold hover:text-navy transition-colors">
              Browse All Services
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const pageTitle = service.metaTitle || `${service.title} | Beyond Book Publishing`;
  const pageDesc = service.metaDesc || `${service.title} - ${service.tagline} Professional ${service.category.toLowerCase()} services at Beyond Book Publishing (BeyondBookpublishing.com).`;
  const serviceAlt = service.imgAlt || `${service.title} - Beyond Book Publishing`;

  return (
    <Layout
      title={pageTitle}
      description={pageDesc}
      keywords={service.focusKeywords}
      noindex={service.noindex}
      ogImage={service.img}
      schemaMarkup={serviceSchema}
    >
      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultService={service.title}
        title={`Get Started with ${service.title}`}
        subtitle={`Fill in your details and our ${service.title} experts will contact you within 24 hours.`}
        source={`service-${service.slug}`}
      />

      {/* Hero Header Section */}
      <section className="relative bg-navy text-white py-20 md:py-24 overflow-hidden" id="service-hero">
        <div className="absolute inset-0">
          <img
            src={service.img}
            alt={serviceAlt}
            loading="eager"
            decoding="async"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/70" />
        </div>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="mb-5">
            <Breadcrumbs
              light
              items={[
                { label: "Services", href: "/services" },
                { label: service.title },
              ]}
            />
          </div>

          <span className="inline-block text-gold font-bold uppercase tracking-[0.2em] text-xs border-b-2 border-gold/60 pb-1">
            {service.editorialContent?.eyebrow || service.category}
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold mt-4 max-w-4xl leading-[1.18] text-white">
            {service.editorialContent?.h1 || service.title}
          </h1>

          {!service.editorialContent && (
            <p className="text-xl text-gold italic mt-3">
              {service.tagline}
            </p>
          )}

          <p className="text-gray-200 mt-5 max-w-3xl text-base md:text-lg leading-relaxed">
            {service.editorialContent?.leadParagraphs?.[0] || service.description}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-gold text-navy font-bold px-8 py-4 rounded-md hover:bg-yellow-400 transition-colors cursor-pointer shadow-lg"
            >
              Get Started Today <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`tel:${(cms.phone_number || cms.hero_phone || "+18005550199").replace(/\s/g, "")}`}
              className="inline-flex items-center justify-center gap-2 border-2 border-white/80 text-white font-bold px-8 py-4 rounded-md hover:bg-white/10 transition-colors"
            >
              Call {cms.phone_number || cms.hero_phone || "+1 (800) 555-0199"}
            </a>
          </div>
        </div>
      </section>

      {service.editorialContent ? (
        <>
          {/* Rich Handwritten Editorial Content Layout */}
          <article className="bg-white" id="service-editorial-article">
            {/* Opening Visual + Additional Lead Paragraphs (or First Section) */}
            <section className="py-16 md:py-20 bg-cream/60 border-b border-gray-200/70">
              <div className="container mx-auto px-4 md:px-6 max-w-6xl">
                <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                  <div className="lg:col-span-7 space-y-6">
                    {service.editorialContent.leadParagraphs.length > 1 ? (
                      <>
                        <div className="inline-flex items-center gap-2 text-navy font-bold text-xs uppercase tracking-[0.18em]">
                          <span className="w-8 h-[2px] bg-gold inline-block" />
                          <span>{service.editorialContent.eyebrow}</span>
                        </div>
                        <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
                          {service.editorialContent.leadParagraphs.slice(1).map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                        </div>
                      </>
                    ) : service.editorialContent.sections[0] ? (
                      <>
                        <div className="inline-flex items-center gap-2 text-navy font-bold text-xs uppercase tracking-[0.18em]">
                          <span className="w-8 h-[2px] bg-gold inline-block" />
                          <span>{service.editorialContent.eyebrow}</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
                          {service.editorialContent.sections[0].heading}
                        </h2>
                        <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
                          {service.editorialContent.sections[0].paragraphs.map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>

                  <div className="lg:col-span-5">
                    <div className="relative">
                      <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-navy aspect-[4/3]">
                        <img
                          src={service.img}
                          alt={serviceAlt}
                          loading="lazy"
                          decoding="async"
                          width={640}
                          height={480}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="mt-4 md:mt-0 md:absolute md:-bottom-5 md:-left-4 bg-navy text-white rounded-xl px-6 py-4 shadow-xl border border-gold/25">
                        <p className="text-lg md:text-xl font-serif font-bold text-gold">100% Author-First</p>
                        <p className="text-xs text-gray-300 mt-0.5">Tailored Publishing Craftsmanship</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Structured Semantic H2 & H3 Editorial Sections */}
            {(() => {
              const remainingSections =
                service.editorialContent.leadParagraphs.length > 1
                  ? service.editorialContent.sections
                  : service.editorialContent.sections.slice(1);

              return remainingSections.map((sec, idx) => {
                const isCream = idx % 2 === 1;
                const isH3 = sec.headingLevel === "h3";

                return (
                  <section
                    key={idx}
                    className={`py-14 md:py-20 ${
                      isCream
                        ? "bg-[#f8f6f0] border-y border-gray-200/70"
                        : "bg-white"
                    }`}
                  >
                    <div className="container mx-auto px-4 md:px-6 max-w-4xl">
                      <div className="mb-6">
                        <div className="w-12 h-[2px] bg-gold mb-4" />
                        {isH3 ? (
                          <h3 className="text-2xl md:text-3xl font-serif font-bold text-navy leading-snug">
                            {sec.heading}
                          </h3>
                        ) : (
                          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-navy leading-snug">
                            {sec.heading}
                          </h2>
                        )}
                      </div>

                      {sec.paragraphs.length > 0 && (
                        <div className="space-y-5 text-slate-700 text-base md:text-[17px] leading-[1.85]">
                          {sec.paragraphs.map((para, pIdx) => (
                            <p key={pIdx}>{para}</p>
                          ))}
                        </div>
                      )}

                      {sec.bullets && sec.bullets.length > 0 && (
                        <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8">
                          {sec.bulletIntro && (
                            <p className="font-serif font-bold text-navy text-lg mb-4">
                              {sec.bulletIntro}
                            </p>
                          )}
                          <ul className="space-y-3.5">
                            {sec.bullets.map((bullet, bIdx) => (
                              <li
                                key={bIdx}
                                className="flex items-start gap-3.5 text-slate-700 text-base md:text-[17px] leading-relaxed"
                              >
                                <span className="w-6 h-6 rounded-full bg-gold/20 text-navy flex items-center justify-center flex-shrink-0 mt-0.5">
                                  <Check className="w-4 h-4 text-navy stroke-[2.5]" />
                                </span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </section>
                );
              });
            })()}
          </article>

          {/* Interactive Books Showcase (pre-filtered to Children's Books on Children's Book Writing page) */}
          <PortfolioShowcase
            initialFilter={
              service.slug === "childrens-book-writing"
                ? "Children's Books"
                : service.slug === "memoir-writing" || service.slug === "autobiography-publishing"
                ? "Memoir & Biography"
                : "All"
            }
            serviceTitle={service.title}
            sectionId="service-gallery-section"
            eyebrow={service.slug === "childrens-book-writing" ? "Children's Book Gallery" : "Portfolio"}
            heading={
              service.slug === "childrens-book-writing"
                ? "Children's Books & Custom Illustrations"
                : "Books We've Created"
            }
            description={
              service.slug === "childrens-book-writing"
                ? "Browse our vibrant collection of children's picture books, bedtime stories, and custom illustrated spreads — or switch tabs to explore more genres."
                : "A dynamic showcase of projects delivered across every genre. Select any tab to view unique book covers."
            }
          />
        </>
      ) : (
        <>
          {/* Benefits Content Overview */}
          <section className="py-20 bg-cream" id="service-key-benefits">
            <div className="container mx-auto px-4 md:px-6">
              <div className="grid md:grid-cols-2 gap-14 items-center">
                <div>
                  <span className="text-gold font-bold uppercase tracking-widest text-sm">What You Get</span>
                  <h2 className="text-3xl font-serif font-bold text-navy mt-2 mb-8">Key Benefits</h2>
                  <ul className="space-y-4">
                    {service.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-700">
                        <Check className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <span className="text-base leading-relaxed">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative">
                  <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-navy aspect-[4/3]">
                    <img
                      src={service.img}
                      alt={serviceAlt}
                      loading="lazy"
                      decoding="async"
                      width={640}
                      height={480}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-4 md:mt-0 md:absolute md:-bottom-4 md:-right-4 bg-navy text-white rounded-xl px-6 py-4 shadow-xl border border-white/10">
                    <p className="text-2xl font-serif font-bold text-gold">3,400+</p>
                    <p className="text-xs font-semibold">Satisfied Authors</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Dynamic Portfolio Showcase */}
          <PortfolioShowcase
            initialFilter="All"
            serviceTitle={service.title}
            sectionId="service-gallery-section"
          />

          {/* Why Choose Us / Trust Cards */}
          {service.whyChoose && service.whyChoose.length > 0 && (
            <section className="py-20 bg-white" id="service-why-choose">
              <div className="container mx-auto px-4 md:px-6">
                <div className="text-center mb-14">
                  <span className="text-gold font-bold uppercase tracking-widest text-sm">Why Choose Us</span>
                  <h2 className="text-3xl font-serif font-bold text-navy mt-2">Why Authors Trust Us</h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {service.whyChoose.map((point, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-cream rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center mb-4">
                        <ShieldCheck className="w-5 h-5 text-navy" />
                      </div>
                      <p className="text-gray-700 text-sm md:text-base leading-relaxed font-semibold">{point}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Step by Step Process */}
          <section className="py-20 bg-cream" id="service-works-process">
            <div className="container mx-auto px-4 md:px-6">
              <div className="text-center mb-14">
                <span className="text-gold font-bold uppercase tracking-widest text-sm">How It Works</span>
                <h2 className="text-3xl font-serif font-bold text-navy mt-2">Our Step-by-Step Process</h2>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {service.process.map((p, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="text-center hover:translate-y-[-4px] transition-transform duration-300"
                  >
                    <div className="w-12 h-12 rounded-full bg-gold text-navy font-bold text-xl flex items-center justify-center mx-auto mb-4 border border-navy/5 shadow-md">
                      {idx + 1}
                    </div>
                    <h3 className="font-serif font-bold text-navy text-base mb-2">{p.step}</h3>
                    <p className="text-gray-550 text-sm leading-relaxed">{p.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Success Stories / Case Highlights */}
          {service.examples && service.examples.length > 0 && (
            <section className="py-20 bg-white" id="service-success-cases">
              <div className="container mx-auto px-4 md:px-6">
                <div className="text-center mb-14">
                  <span className="text-gold font-bold uppercase tracking-widest text-sm">Success Stories</span>
                  <h2 className="text-3xl font-serif font-bold text-navy mt-2">Real Projects We've Delivered</h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {service.examples.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-cream rounded-xl p-6 border border-gray-200 shadow-xs hover:shadow-md hover:border-gold/30 transition-all duration-300"
                    >
                      <div className="w-10 h-10 bg-navy rounded-lg flex items-center justify-center mb-4 border border-white/10 shadow-sm">
                        <BookOpen className="w-5 h-5 text-gold" />
                      </div>
                      <h3 className="font-serif font-bold text-navy text-base mb-2">{item.title}</h3>
                      <p className="text-gray-550 text-sm leading-relaxed">{item.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Numeric Highlights Board */}
          {service.results && service.results.length > 0 && (
            <section className="py-20 bg-navy text-white relative" id="service-metrics-by-the-numbers">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
              <div className="container mx-auto px-4 md:px-6 relative z-10">
                <div className="text-center mb-14">
                  <span className="text-gold font-bold uppercase tracking-widest text-sm">Results</span>
                  <h2 className="text-3xl font-serif font-bold mt-2">By The Numbers</h2>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {service.results.map((point, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="text-center bg-white/5 rounded-xl p-6 border border-white/10 backdrop-blur-xs hover:border-gold/30 transition-colors"
                    >
                      <div className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center mx-auto mb-4 border border-white/10 shadow-sm">
                        <Award className="w-5 h-5 text-navy" />
                      </div>
                      <p className="text-gold font-bold text-lg">{point}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* FAQ Questions */}
          {service.faq && service.faq.length > 0 && (
            <section className="py-20 bg-cream" id="service-faq-panel">
              <div className="container mx-auto px-4 md:px-6 max-w-3xl">
                <div className="text-center mb-14">
                  <span className="text-gold font-bold uppercase tracking-widest text-sm">FAQ</span>
                  <h2 className="text-3xl font-serif font-bold text-navy mt-2">Common Questions</h2>
                </div>
                <div className="space-y-4">
                  {service.faq.map((item, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <HelpCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-bold text-navy text-base mb-2">{item.q}</h3>
                          <p className="text-gray-500 text-sm leading-relaxed">{item.a}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* Explore Related services options */}
      {relatedServicesList.length > 0 && (
        <section className="py-20 bg-white border-t border-gray-100" id="service-explore-more">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-14">
              <span className="text-gold font-bold uppercase tracking-widest text-sm">Explore More</span>
              <h2 className="text-3xl font-serif font-bold text-navy mt-2">Related Services</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedServicesList.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Link
                    href={`/services/${item.slug}`}
                    className="group block bg-cream rounded-xl overflow-hidden border border-gray-100 hover:border-gold transition-colors shadow-sm cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden relative bg-navy">
                      <img
                        src={item.img}
                        alt={item.imgAlt || item.title}
                        width={400}
                        height={300}
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-4">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gold">
                        {item.category}
                      </span>
                      <h3 className="font-serif font-bold text-navy text-sm mt-1 group-hover:text-gold transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-400 text-xs mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dynamic Master Book Loop Carousel slider showcase */}
      <BookCarousel />

      {/* Bottom Conversion Sunrise action CTA section */}
      <section className="py-20 bg-gold text-navy text-center relative overflow-hidden" id="service-cta">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#07082a_1px,transparent_1px)] [background-size:12px_12px]" />
        <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-serif font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-navy/70 text-base md:text-lg mb-8 max-w-lg mx-auto font-medium">
            Contact us today for a free consultation with our {service.title} experts.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-block bg-navy text-white font-bold px-10 py-4 rounded-md hover:bg-navy/90 hover:scale-[1.02] shadow-2xl transition-all cursor-pointer"
          >
            Get A Free Consultation
          </button>
        </div>
      </section>
    </Layout>
  );
};
