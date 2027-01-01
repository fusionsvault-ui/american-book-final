import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Monitor,
  Smartphone,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Globe,
  Code2,
  Share2,
  Settings2,
} from "lucide-react";

export interface YoastSeoBoxProps {
  title: string;
  slug: string;
  seoTitle: string;
  metaDesc: string;
  focusKeyphrase: string;
  schemaType?: string;
  schemaMarkup: string;
  noindex?: boolean;
  contentHtml?: string;
  excerpt?: string;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
  urlPrefix?: string;
  defaultTitleSuffix?: string;
  defaultSchemaType?: string;
  readOnlySlug?: boolean;
  onSeoTitleChange: (val: string) => void;
  onSlugChange?: (val: string) => void;
  onMetaDescChange: (val: string) => void;
  onFocusKeyphraseChange: (val: string) => void;
  onSchemaTypeChange?: (val: string) => void;
  onSchemaMarkupChange: (val: string) => void;
  onNoindexChange?: (val: boolean) => void;
}

const SCHEMA_TYPE_OPTIONS = [
  { value: "WebPage", label: "Web Page (Default)" },
  { value: "BlogPosting", label: "Blog Post (BlogPosting)" },
  { value: "Article", label: "Article" },
  { value: "NewsArticle", label: "News Article" },
  { value: "Service", label: "Service Page" },
  { value: "AboutPage", label: "About Page" },
  { value: "ContactPage", label: "Contact Page" },
  { value: "CollectionPage", label: "Collection / Portfolio Page" },
  { value: "FAQPage", label: "FAQ Page" },
];

export const YoastSeoBox: React.FC<YoastSeoBoxProps> = ({
  title,
  slug,
  seoTitle,
  metaDesc,
  focusKeyphrase,
  schemaType,
  schemaMarkup,
  noindex,
  contentHtml = "",
  excerpt = "",
  featuredImageUrl = "",
  featuredImageAlt = "",
  urlPrefix = "/",
  defaultTitleSuffix = " | Beyond Book Publishing",
  defaultSchemaType = "WebPage",
  readOnlySlug = false,
  onSeoTitleChange,
  onSlugChange,
  onMetaDescChange,
  onFocusKeyphraseChange,
  onSchemaTypeChange,
  onSchemaMarkupChange,
  onNoindexChange,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<"seo" | "schema" | "social" | "advanced">("seo");
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [analysisOpen, setAnalysisOpen] = useState(true);

  const effectiveTitle = seoTitle?.trim() || (title ? `${title}${defaultTitleSuffix}` : "Beyond Book Publishing");
  const effectiveDesc =
    metaDesc?.trim() ||
    excerpt?.trim() ||
    "Beyond Book Publishing provides professional ghostwriting, editing, cover design, and global distribution while keeping 100% royalties.";

  const cleanSlug = (slug || "").replace(/^\/+|\/+$/g, "");
  const cleanPrefix = urlPrefix === "/" ? "/" : `/${urlPrefix.replace(/^\/+|\/+$/g, "")}/`;
  const previewPath = cleanSlug ? `${cleanPrefix}${cleanSlug}` : cleanPrefix;
  const fullPreviewUrl = `https://beyondbookpublishing.com${previewPath}`;

  // Strip HTML for real content checks
  const plainContent = useMemo(
    () =>
      (contentHtml || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    [contentHtml]
  );

  // Real Yoast-style SEO checks
  const checks = useMemo(() => {
    const kw = (focusKeyphrase || "").trim().toLowerCase().split(",")[0]?.trim() || "";
    const titleLen = effectiveTitle.length;
    const descLen = (metaDesc || "").trim().length;
    const results: Array<{ status: "good" | "ok" | "bad"; label: string }> = [];

    if (!kw) {
      results.push({ status: "bad", label: "Focus keyphrase: No focus keyphrase was set for this page." });
    } else {
      const inTitle = effectiveTitle.toLowerCase().includes(kw);
      results.push({
        status: inTitle ? "good" : "bad",
        label: inTitle
          ? "Keyphrase in SEO title: The exact match of the focus keyphrase appears in the SEO title."
          : "Keyphrase in SEO title: Does not appear in the SEO title.",
      });

      const inDesc = (metaDesc || effectiveDesc).toLowerCase().includes(kw);
      results.push({
        status: inDesc ? "good" : "ok",
        label: inDesc
          ? "Keyphrase in meta description: Keyphrase appears in the meta description. Well done!"
          : "Keyphrase in meta description: Add the focus keyphrase into your meta description.",
      });

      if (cleanSlug) {
        const kwSlug = kw.replace(/\s+/g, "-");
        const inSlug = cleanSlug.toLowerCase().includes(kwSlug) || cleanSlug.toLowerCase().includes(kw.replace(/\s+/g, ""));
        results.push({
          status: inSlug ? "good" : "ok",
          label: inSlug
            ? "Keyphrase in slug: Your focus keyphrase appears in the URL slug."
            : "Keyphrase in slug: Consider including the focus keyphrase in your permalink slug.",
        });
      }

      if (plainContent.length > 0) {
        const inBody = plainContent.toLowerCase().includes(kw);
        results.push({
          status: inBody ? "good" : "bad",
          label: inBody
            ? "Keyphrase in body copy: Your focus keyphrase appears naturally inside the content."
            : "Keyphrase in body copy: The focus keyphrase does not appear in your main content yet.",
        });
      }
    }

    if (titleLen >= 45 && titleLen <= 62) {
      results.push({ status: "good", label: `SEO title width (${titleLen} chars): Good length for search results.` });
    } else if (titleLen > 62) {
      results.push({ status: "ok", label: `SEO title width (${titleLen} chars): Slightly long; keep under 60 characters.` });
    } else {
      results.push({ status: "ok", label: `SEO title width (${titleLen} chars): Aim for 45–60 characters.` });
    }

    if (descLen >= 120 && descLen <= 165) {
      results.push({ status: "good", label: `Meta description length (${descLen} chars): Optimal length.` });
    } else if (descLen === 0) {
      results.push({ status: "bad", label: "Meta description: No custom meta description has been specified." });
    } else {
      results.push({ status: "ok", label: `Meta description length (${descLen} chars): Ideal range is 120–160 characters.` });
    }

    if (featuredImageUrl) {
      if (featuredImageAlt?.trim()) {
        results.push({ status: "good", label: "Image Alt attributes: Featured image includes descriptive Alt text." });
      } else {
        results.push({ status: "bad", label: "Image Alt attributes: Featured image is missing Alt text." });
      }
    }

    return results;
  }, [focusKeyphrase, effectiveTitle, effectiveDesc, metaDesc, cleanSlug, plainContent, featuredImageUrl, featuredImageAlt]);

  const goodCount = checks.filter((c) => c.status === "good").length;
  const badCount = checks.filter((c) => c.status === "bad").length;
  const overallTraffic =
    badCount === 0 && goodCount >= 4 ? "good" : badCount <= 1 && goodCount >= 2 ? "ok" : "bad";

  const titleLen = (seoTitle || effectiveTitle).length;
  const descLen = (metaDesc || "").length;
  const titleBarColor = titleLen >= 40 && titleLen <= 62 ? "bg-emerald-600" : titleLen > 62 ? "bg-red-500" : "bg-amber-500";
  const descBarColor = descLen >= 120 && descLen <= 165 ? "bg-emerald-600" : descLen > 165 ? "bg-red-500" : "bg-amber-500";

  const activeSchemaType = schemaType || defaultSchemaType;

  const generateDefaultSchema = () => {
    const schemaObj: Record<string, any> = {
      "@context": "https://schema.org",
      "@type": activeSchemaType,
      name: effectiveTitle,
      headline: title || effectiveTitle,
      description: effectiveDesc,
      url: fullPreviewUrl,
      publisher: {
        "@type": "Organization",
        name: "Beyond Book Publishing",
        url: "https://beyondbookpublishing.com",
      },
    };
    if (featuredImageUrl) {
      schemaObj.image = featuredImageUrl.startsWith("http")
        ? featuredImageUrl
        : `https://beyondbookpublishing.com${featuredImageUrl.startsWith("/") ? "" : "/"}${featuredImageUrl}`;
    }
    onSchemaMarkupChange(JSON.stringify(schemaObj, null, 2));
  };

  let schemaValid = true;
  if (schemaMarkup && schemaMarkup.trim()) {
    try {
      JSON.parse(schemaMarkup);
    } catch {
      schemaValid = false;
    }
  }

  return (
    <div className="bg-white border border-[#c3c4c7] rounded-sm shadow-2xs text-xs">
      {/* Classic Yoast SEO Metabox Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-[#dcdcde]">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-3 h-3 rounded-full inline-block ${
              overallTraffic === "good"
                ? "bg-[#7ad03a]"
                : overallTraffic === "ok"
                ? "bg-[#ee7c1b]"
                : "bg-[#dc3232]"
            }`}
            title={`SEO Score: ${overallTraffic.toUpperCase()}`}
          />
          <h3 className="font-semibold text-[#1d2327] text-sm">Yoast SEO</h3>
          {focusKeyphrase && (
            <span className="text-[11px] text-[#646970]">
              · Focus keyphrase: <strong className="text-[#1d2327]">{focusKeyphrase}</strong>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="text-[#50575e] hover:text-[#1d2327] p-1 cursor-pointer"
          title={collapsed ? "Expand Yoast SEO" : "Collapse Yoast SEO"}
        >
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div>
          {/* Yoast Tabs Bar */}
          <div className="flex flex-wrap items-center border-b border-[#dcdcde] bg-[#f6f7f7] px-2 pt-1.5 gap-1">
            {[
              { id: "seo", label: "SEO", icon: <Globe className="w-3.5 h-3.5" /> },
              { id: "schema", label: "Schema", icon: <Code2 className="w-3.5 h-3.5" /> },
              { id: "social", label: "Social", icon: <Share2 className="w-3.5 h-3.5" /> },
              { id: "advanced", label: "Advanced", icon: <Settings2 className="w-3.5 h-3.5" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-t border-t border-l border-r transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-white text-[#1d2327] border-[#dcdcde] -mb-px pb-2.5"
                    : "bg-transparent border-transparent text-[#50575e] hover:text-[#1d2327]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 space-y-5">
            {activeTab === "seo" && (
              <>
                {/* 1. Focus Keyphrase */}
                <div>
                  <label className="block font-semibold text-[#1d2327] mb-1.5">
                    Focus keyphrase
                  </label>
                  <input
                    type="text"
                    value={focusKeyphrase}
                    onChange={(e) => onFocusKeyphraseChange(e.target.value)}
                    placeholder="e.g. ghostwriting services, self-publishing guide"
                    className="w-full bg-white border border-[#8c8f94] rounded-sm px-3 py-2 text-xs text-[#1d2327] focus:border-[#2271b1] focus:outline-none"
                  />
                </div>

                {/* 2. Search Appearance (Google Preview) */}
                <div className="border-t border-[#dcdcde] pt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#1d2327] text-xs">
                      Search appearance
                    </span>
                    <div className="flex items-center gap-3 text-xs">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          checked={previewDevice === "mobile"}
                          onChange={() => setPreviewDevice("mobile")}
                        />
                        <Smartphone className="w-3.5 h-3.5 text-[#50575e]" />
                        <span>Mobile result</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          checked={previewDevice === "desktop"}
                          onChange={() => setPreviewDevice("desktop")}
                        />
                        <Monitor className="w-3.5 h-3.5 text-[#50575e]" />
                        <span>Desktop result</span>
                      </label>
                    </div>
                  </div>

                  {/* Live Google SERP Card */}
                  <div
                    className={`bg-white border border-[#dcdcde] rounded-md p-4 space-y-1 shadow-2xs ${
                      previewDevice === "mobile" ? "max-w-[380px]" : "max-w-[640px]"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-[#202124]">
                      <span className="w-5 h-5 rounded-full bg-[#07082a] text-[#f5c518] font-bold text-[10px] inline-flex items-center justify-center flex-shrink-0">
                        B
                      </span>
                      <div className="leading-tight truncate">
                        <div className="font-medium text-[#202124]">Beyond Book Publishing</div>
                        <div className="text-[11px] text-[#4d5156] truncate">
                          {fullPreviewUrl}
                        </div>
                      </div>
                    </div>
                    <div className="text-[17px] sm:text-[19px] text-[#1a0dab] font-normal leading-snug hover:underline line-clamp-2 pt-0.5">
                      {effectiveTitle}
                    </div>
                    <div className="text-[13px] text-[#4d5156] leading-relaxed line-clamp-2">
                      {effectiveDesc}
                    </div>
                  </div>
                </div>

                {/* 3. SEO Title, Slug & Meta Description Inputs */}
                <div className="space-y-4 pt-1">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-[#1d2327]">SEO title</label>
                      <span className="text-[11px] text-[#646970] tabular-nums">
                        {titleLen} / 60 chars
                      </span>
                    </div>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => onSeoTitleChange(e.target.value)}
                      placeholder={`${title || "Page Title"}${defaultTitleSuffix}`}
                      className="w-full bg-white border border-[#8c8f94] rounded-sm px-3 py-2 text-xs text-[#1d2327] focus:border-[#2271b1] focus:outline-none"
                    />
                    <div className="w-full h-1.5 bg-[#f0f0f1] rounded-full overflow-hidden mt-1.5">
                      <div
                        className={`h-full transition-all ${titleBarColor}`}
                        style={{ width: `${Math.min(100, (titleLen / 65) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {!readOnlySlug && onSlugChange && (
                    <div>
                      <label className="block font-semibold text-[#1d2327] mb-1">Slug</label>
                      <div className="flex items-center border border-[#8c8f94] rounded-sm bg-white overflow-hidden">
                        <span className="px-2.5 py-2 bg-[#f6f7f7] border-r border-[#dcdcde] text-[11px] text-[#646970] font-mono">
                          {cleanPrefix}
                        </span>
                        <input
                          type="text"
                          value={cleanSlug}
                          onChange={(e) => onSlugChange(e.target.value)}
                          className="w-full px-3 py-2 font-mono text-xs text-[#1d2327] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-[#1d2327]">Meta description</label>
                      <span className="text-[11px] text-[#646970] tabular-nums">
                        {descLen} / 160 chars
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={metaDesc}
                      onChange={(e) => onMetaDescChange(e.target.value)}
                      placeholder="Modify your meta description by editing it right here..."
                      className="w-full bg-white border border-[#8c8f94] rounded-sm px-3 py-2 text-xs text-[#1d2327] leading-relaxed focus:border-[#2271b1] focus:outline-none"
                    />
                    <div className="w-full h-1.5 bg-[#f0f0f1] rounded-full overflow-hidden mt-1.5">
                      <div
                        className={`h-full transition-all ${descBarColor}`}
                        style={{ width: `${Math.min(100, (descLen / 165) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 4. SEO Analysis Checklist */}
                <div className="border-t border-[#dcdcde] pt-3">
                  <button
                    type="button"
                    onClick={() => setAnalysisOpen((o) => !o)}
                    className="w-full flex items-center justify-between py-1.5 text-left font-semibold text-[#1d2327] cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full inline-block ${
                          overallTraffic === "good"
                            ? "bg-[#7ad03a]"
                            : overallTraffic === "ok"
                            ? "bg-[#ee7c1b]"
                            : "bg-[#dc3232]"
                        }`}
                      />
                      <span>SEO analysis</span>
                    </span>
                    {analysisOpen ? <ChevronUp className="w-4 h-4 text-[#646970]" /> : <ChevronDown className="w-4 h-4 text-[#646970]" />}
                  </button>

                  {analysisOpen && (
                    <ul className="mt-2 space-y-2 pl-1">
                      {checks.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs text-[#3c434a]">
                          <span
                            className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${
                              item.status === "good"
                                ? "bg-[#7ad03a]"
                                : item.status === "ok"
                                ? "bg-[#ee7c1b]"
                                : "bg-[#dc3232]"
                            }`}
                          />
                          <span>{item.label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}

            {activeTab === "schema" && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block font-semibold text-[#1d2327] mb-1.5">
                      Schema Page Type
                    </label>
                    <select
                      value={activeSchemaType}
                      onChange={(e) => onSchemaTypeChange?.(e.target.value)}
                      className="w-full bg-white border border-[#8c8f94] rounded-sm px-3 py-2 text-xs text-[#1d2327] focus:border-[#2271b1] focus:outline-none"
                    >
                      {SCHEMA_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={generateDefaultSchema}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#f6f7f7] hover:bg-[#f0f0f1] border border-[#2271b1] text-[#2271b1] font-semibold rounded-sm text-xs cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generate Schema JSON-LD</span>
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-[#1d2327]">
                      Structured Data (JSON-LD)
                    </label>
                    {schemaMarkup.trim() && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          schemaValid ? "text-emerald-700" : "text-red-600"
                        }`}
                      >
                        {schemaValid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        <span>{schemaValid ? "Valid JSON-LD" : "Invalid JSON syntax"}</span>
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={8}
                    value={schemaMarkup}
                    onChange={(e) => onSchemaMarkupChange(e.target.value)}
                    placeholder={`{\n  "@context": "https://schema.org",\n  "@type": "${activeSchemaType}",\n  "name": "${effectiveTitle}"\n}`}
                    className="w-full bg-[#1e1e1e] text-[#9cdcfe] font-mono text-[11px] rounded-sm p-3 leading-relaxed focus:outline-none"
                  />
                </div>
              </div>
            )}

            {activeTab === "social" && (
              <div className="space-y-4">
                <p className="text-xs text-[#50575e]">
                  Preview how this page appears when shared on Facebook, LinkedIn, WhatsApp, or X. Social appearance pulls from your Featured Image, SEO Title, and Meta Description automatically.
                </p>
                <div className="max-w-md border border-[#dcdcde] rounded-md overflow-hidden bg-white shadow-2xs">
                  <div className="aspect-[1200/630] bg-[#f0f0f1] flex items-center justify-center overflow-hidden border-b border-[#dcdcde]">
                    {featuredImageUrl ? (
                      <img
                        src={featuredImageUrl}
                        alt={featuredImageAlt || effectiveTitle}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs text-[#646970]">Set Featured Image on right sidebar to preview share card</span>
                    )}
                  </div>
                  <div className="p-3.5 bg-[#f2f3f5] space-y-1">
                    <div className="text-[11px] uppercase text-[#606770]">beyondbookpublishing.com</div>
                    <div className="font-bold text-sm text-[#1d2129] line-clamp-1">{effectiveTitle}</div>
                    <div className="text-xs text-[#606770] line-clamp-2">{effectiveDesc}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "advanced" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-[#1d2327] mb-1.5">
                    Allow search engines to show this in search results?
                  </label>
                  <select
                    value={noindex ? "no" : "yes"}
                    onChange={(e) => onNoindexChange?.(e.target.value === "no")}
                    className="w-full sm:w-80 bg-white border border-[#8c8f94] rounded-sm px-3 py-2 text-xs text-[#1d2327] focus:border-[#2271b1] focus:outline-none"
                  >
                    <option value="yes">Yes (index, follow — Default)</option>
                    <option value="no">No (noindex, nofollow — Hide from Google)</option>
                  </select>
                </div>
                <div className="text-[11px] text-[#50575e] bg-[#f6f7f7] p-3 rounded-sm border border-[#dcdcde]">
                  Canonical URL: <span className="font-mono text-[#1d2327]">{fullPreviewUrl}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
