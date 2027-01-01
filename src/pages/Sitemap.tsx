import React, { useState } from "react";
import { Link } from "wouter";
import { Check, ArrowRight, FileCode } from "lucide-react";
import { useCMS } from "../components/CMSContext";
import { SERVICES } from "../data/servicesData";
import { Layout } from "../components/Layout";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { QuoteModal } from "../components/QuoteModal";

const normalizePath = (p: string) => {
  const clean = (p || "/").split("?")[0].split("#")[0].trim().toLowerCase();
  if (!clean || clean === "/") return "/";
  return clean.startsWith("/") ? clean.replace(/\/+$/, "") : `/${clean.replace(/\/+$/, "")}`;
};

export const Sitemap: React.FC = () => {
  const { data: cms } = useCMS();
  const [modalOpen, setModalOpen] = useState(false);

  const redirectsSet = new Set(
    (cms.redirects || [])
      .filter((r) => r.enabled !== false && r.from)
      .map((r) => normalizePath(r.from))
  );

  const isExcluded = (path: string, noindex?: boolean) =>
    Boolean(noindex) || Boolean(cms.page_noindex?.[path]) || redirectsSet.has(normalizePath(path));

  const activeBlogs = (cms.blogs || []).filter(
    (b) => b?.slug && b.status !== "draft" && !isExcluded(`/blog/${b.slug}`, b.noindex)
  );

  const servicesList = (cms.services && cms.services.length > 0 ? cms.services : SERVICES).filter(
    (s) => s?.slug && !isExcluded(`/services/${s.slug}`, s.noindex)
  );

  const customPages = (cms.custom_pages || []).filter((cp) => {
    if (!cp?.slug || cp.status === "draft") return false;
    const cleanSlug = cp.slug.replace(/^\/+|\/+$/g, "");
    return !isExcluded(`/${cleanSlug}`, cp.noindex);
  });

  const companyLinks: Array<{ label: string; href: string }> = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Pricing & Packages", href: "/pricing" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact Us", href: "/contact" },
    ...(activeBlogs.length > 0 ? [{ label: "Blog", href: "/blog" }] : []),
    { label: "Sitemap", href: "/sitemap" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
  ].filter((item) => item.href === "/sitemap" || !isExcluded(item.href));

  return (
    <Layout
      title="Sitemap | Beyond Book Publishing"
      description="Explore the complete website directory for Beyond Book Publishing, including all publishing services, company pages, pricing, portfolio, and author resources."
      pageKey="sitemap"
    >
      {/* Hero Banner */}
      <section className="relative bg-navy text-white py-16 md:py-20 overflow-hidden" id="sitemap-hero">
        <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-5xl">
          <Breadcrumbs light items={[{ label: "Sitemap" }]} className="mb-4" />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <h1 className="text-3xl md:text-5xl font-serif font-black text-white tracking-tight">
                Sitemap
              </h1>
              <p className="text-gray-300 text-sm md:text-base leading-relaxed">
                Complete directory of Beyond Book Publishing pages, editorial services, packages, and legal resources.
              </p>
            </div>
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-gold hover:text-yellow-300 transition-colors whitespace-nowrap shrink-0"
            >
              <FileCode className="w-4 h-4" />
              <span>View XML Sitemap</span>
            </a>
          </div>
        </div>
      </section>

      {/* Main Sitemap Directory */}
      <main className="py-14 md:py-20 bg-white text-slate-800" id="sitemap-directory">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl space-y-14">
          {/* 1. Our Company */}
          <section aria-labelledby="sitemap-company-heading" className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-gray-200 pb-3">
              <h2 id="sitemap-company-heading" className="text-xl md:text-2xl font-serif font-bold text-navy uppercase tracking-wide">
                Our Company
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">{companyLinks.length} pages</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3.5">
              {companyLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-2.5 text-sm md:text-[15px] font-medium text-navy hover:text-gold transition-colors"
                  >
                    <Check className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                    <span className="group-hover:underline underline-offset-4">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 2. Services Pages */}
          <section aria-labelledby="sitemap-services-heading" className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-gray-200 pb-3">
              <h2 id="sitemap-services-heading" className="text-xl md:text-2xl font-serif font-bold text-navy uppercase tracking-wide">
                Services Pages
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">{servicesList.length} services</span>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3.5">
              {servicesList.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="group inline-flex items-center gap-2.5 text-sm md:text-[15px] font-medium text-navy hover:text-gold transition-colors"
                  >
                    <Check className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                    <span className="group-hover:underline underline-offset-4">{service.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Custom Pages (when published) */}
          {customPages.length > 0 && (
            <section aria-labelledby="sitemap-resources-heading" className="space-y-6">
              <div className="flex items-baseline justify-between border-b border-gray-200 pb-3">
                <h2 id="sitemap-resources-heading" className="text-xl md:text-2xl font-serif font-bold text-navy uppercase tracking-wide">
                  Additional Pages
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">{customPages.length} pages</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3.5">
                {customPages.map((cp) => {
                  const cleanSlug = cp.slug.replace(/^\/+|\/+$/g, "");
                  return (
                    <li key={cp.id}>
                      <Link
                        href={`/${cleanSlug}`}
                        className="group inline-flex items-center gap-2.5 text-sm md:text-[15px] font-medium text-navy hover:text-gold transition-colors"
                      >
                        <Check className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                        <span className="group-hover:underline underline-offset-4">{cp.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* 4. Blog Articles (when published posts exist) */}
          {activeBlogs.length > 0 && (
            <section aria-labelledby="sitemap-blogs-heading" className="space-y-6">
              <div className="flex items-baseline justify-between border-b border-gray-200 pb-3">
                <h2 id="sitemap-blogs-heading" className="text-xl md:text-2xl font-serif font-bold text-navy uppercase tracking-wide">
                  Blog &amp; Author Guides
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">{activeBlogs.length} articles</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                {activeBlogs.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group inline-flex items-center gap-2.5 text-sm md:text-[15px] font-medium text-navy hover:text-gold transition-colors"
                    >
                      <Check className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                      <span className="group-hover:underline underline-offset-4">{post.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Consultation Banner */}
          <div className="pt-8 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-lg font-serif font-bold text-navy">
                Need help planning your publishing journey?
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Speak directly with a publishing consultant about ghostwriting, editing, cover design, or global distribution.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 bg-navy hover:bg-navy-light text-white font-semibold text-sm px-6 py-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Request Free Consultation</span>
              <ArrowRight className="w-4 h-4 text-gold" />
            </button>
          </div>
        </div>
      </main>

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source="sitemap-page"
      />
    </Layout>
  );
};
