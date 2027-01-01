import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Image as ImageIcon,
  Quote,
  Undo2,
  Redo2,
  RemoveFormatting,
  Minus,
  Plus,
  Code2,
  Eye,
  Sparkles,
  Columns2,
  CheckSquare,
  Megaphone,
  X,
} from "lucide-react";

interface VisualEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  label?: string;
  onRequestMedia?: (insertCb: (url: string, alt: string) => void) => void;
}

const INTERNAL_PAGE_SUGGESTIONS = [
  { label: "Contact / Free Quote", href: "/contact" },
  { label: "Pricing Packages", href: "/pricing" },
  { label: "All Publishing Services", href: "/services" },
  { label: "Ghostwriting", href: "/services/ghost-writing" },
  { label: "Book Editing", href: "/services/book-editing-and-proofreading" },
  { label: "Self Publishing", href: "/services/self-publishing" },
  { label: "Cover Design", href: "/services/book-cover-design" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "FAQ", href: "/faq" },
];

export function sanitizeEditorHtml(rawHtml: string): string {
  if (!rawHtml) return "";
  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

export const VisualEditor: React.FC<VisualEditorProps> = ({
  value,
  onChange,
  placeholder = "Start writing or choose a block...",
  minHeight = 360,
  label,
  onRequestMedia,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("/contact");
  const [linkText, setLinkText] = useState("");
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const savedRangeRef = useRef<Range | null>(null);
  const lastHtmlRef = useRef<string>(value || "");

  // Sync external value changes (switching pages/posts, reset, or HTML tab edits) into contentEditable
  useEffect(() => {
    if (mode !== "visual") return;
    const el = editorRef.current;
    if (!el) return;
    const safeVal = value || "";
    if (el.innerHTML !== safeVal && lastHtmlRef.current !== safeVal) {
      el.innerHTML = safeVal;
      lastHtmlRef.current = safeVal;
    } else if (!el.innerHTML && safeVal) {
      el.innerHTML = safeVal;
      lastHtmlRef.current = safeVal;
    }
  }, [value, mode]);

  const stats = useMemo(() => {
    const plain = (value || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    return { words, chars: plain.length };
  }, [value]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = sanitizeEditorHtml(el.innerHTML);
    lastHtmlRef.current = html;
    onChange(html);
  };

  const runCmd = (command: string, commandVal?: string) => {
    if (mode !== "visual") return;
    restoreSelection();
    try {
      document.execCommand(command, false, commandVal);
    } catch {
      // ignore unsupported command
    }
    emitChange();
    saveSelection();
  };

  const insertHtmlSnippet = (htmlSnippet: string) => {
    if (mode === "html") {
      onChange(`${value || ""}\n${htmlSnippet}`);
      setBlockMenuOpen(false);
      return;
    }
    restoreSelection();
    try {
      document.execCommand("insertHTML", false, htmlSnippet);
    } catch {
      if (editorRef.current) {
        editorRef.current.innerHTML += htmlSnippet;
      }
    }
    emitChange();
    setBlockMenuOpen(false);
  };

  const openLinkDialog = () => {
    saveSelection();
    const sel = window.getSelection();
    const selectedText = sel ? sel.toString().trim() : "";
    setLinkText(selectedText);
    setLinkUrl("/contact");
    setLinkModalOpen(true);
    setImageModalOpen(false);
    setBlockMenuOpen(false);
  };

  const applyLink = () => {
    const cleanUrl = linkUrl.trim();
    if (!cleanUrl) return;
    if (mode === "html") {
      const anchor = `<a href="${cleanUrl}">${linkText.trim() || cleanUrl}</a>`;
      onChange(`${value || ""}${anchor}`);
      setLinkModalOpen(false);
      return;
    }
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.toString().trim()) {
      document.execCommand("createLink", false, cleanUrl);
    } else {
      const labelText = linkText.trim() || cleanUrl;
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${cleanUrl}" style="color:#07082a;font-weight:600;text-decoration:underline;">${labelText}</a>`
      );
    }
    emitChange();
    setLinkModalOpen(false);
  };

  const applyImage = () => {
    const cleanSrc = imageUrl.trim();
    if (!cleanSrc) return;
    const alt = (imageAlt || "Beyond Book Publishing illustration").replace(/"/g, "&quot;");
    const html = `<figure class="my-6"><img src="${cleanSrc}" alt="${alt}" loading="lazy" decoding="async" class="w-full rounded-xl border border-gray-200 shadow-xs" /><figcaption class="text-xs text-gray-500 mt-2 text-center">${alt}</figcaption></figure><p><br/></p>`;
    insertHtmlSnippet(html);
    setImageModalOpen(false);
    setImageUrl("");
    setImageAlt("");
  };

  const handleModeSwitch = (nextMode: "visual" | "html") => {
    if (nextMode === mode) return;
    if (nextMode === "html" && editorRef.current) {
      const html = sanitizeEditorHtml(editorRef.current.innerHTML);
      lastHtmlRef.current = html;
      onChange(html);
    } else if (nextMode === "visual") {
      lastHtmlRef.current = "";
    }
    setMode(nextMode);
  };

  return (
    <div className="border border-[#c3c4c7] rounded-sm bg-white overflow-hidden shadow-2xs">
      {/* Top Classic Editor Bar: Add Media + Visual / Code Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#f6f7f7] border-b border-[#dcdcde]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              saveSelection();
              if (onRequestMedia) {
                onRequestMedia((url, alt) => {
                  const safeAlt = (alt || "Beyond Book Publishing illustration").replace(/"/g, "&quot;");
                  insertHtmlSnippet(
                    `<figure class="my-5"><img src="${url}" alt="${safeAlt}" loading="lazy" decoding="async" class="w-full rounded-lg border border-gray-200" /><figcaption class="text-xs text-gray-500 mt-1.5 text-center">${safeAlt}</figcaption></figure><p><br/></p>`
                  );
                });
              } else {
                setImageModalOpen((o) => !o);
                setLinkModalOpen(false);
                setBlockMenuOpen(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-[#f0f0f1] border border-[#2271b1] text-[#2271b1] rounded-sm text-xs font-semibold cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Add Media</span>
          </button>
          {label && (
            <span className="text-xs font-semibold text-[#1d2327]">{label}</span>
          )}
          <span className="text-[11px] text-[#646970] tabular-nums">
            {stats.words} words
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleModeSwitch("visual")}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-t border text-xs font-semibold cursor-pointer transition-colors ${
              mode === "visual"
                ? "bg-white text-[#1d2327] border-[#c3c4c7]"
                : "bg-[#ebebeb] text-[#50575e] border-[#dcdcde] hover:text-[#1d2327]"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Visual</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch("html")}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-t border text-xs font-semibold cursor-pointer transition-colors ${
              mode === "html"
                ? "bg-white text-[#1d2327] border-[#c3c4c7]"
                : "bg-[#ebebeb] text-[#50575e] border-[#dcdcde] hover:text-[#1d2327]"
            }`}
          >
            <Code2 className="w-3 h-3" />
            <span>Code</span>
          </button>
        </div>
      </div>

      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-[#f0f0f1] border-b border-[#dcdcde]">
        {/* Insert Content Block */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              saveSelection();
              setBlockMenuOpen((o) => !o);
              setLinkModalOpen(false);
              setImageModalOpen(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[#2271b1] hover:bg-[#135e96] text-white text-[11px] font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Block</span>
          </button>

          {blockMenuOpen && (
            <div className="absolute left-0 top-full mt-1 w-64 bg-white border border-[#c3c4c7] rounded-sm shadow-lg z-30 p-1.5 space-y-1">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#646970]">
                Content Blocks
              </div>
              <button
                type="button"
                onClick={() =>
                  insertHtmlSnippet(
                    `<div class="bg-amber-50 border border-amber-300 p-5 rounded-lg my-5"><p class="font-bold text-[#07082a] mb-1">Key Author Takeaway</p><p class="text-sm text-gray-700 m-0">Share your core publishing insight or editorial tip here.</p></div><p><br/></p>`
                  )
                }
                className="w-full text-left px-2.5 py-2 rounded hover:bg-[#f0f6fc] text-xs font-medium text-[#1d2327] flex items-center gap-2 cursor-pointer"
              >
                <Quote className="w-3.5 h-3.5 text-amber-600" />
                Key Takeaway Callout Box
              </button>
              <button
                type="button"
                onClick={() =>
                  insertHtmlSnippet(
                    `<div class="wp-cta-banner bg-[#07082a] text-white p-6 rounded-xl my-6"><h3 class="text-xl font-bold text-white mb-2">Ready to Publish With 100% Royalties?</h3><p class="text-sm text-gray-300 mb-4">Speak directly with our senior publishing consultants for a custom manuscript plan.</p><p class="m-0"><a href="/contact" class="inline-block bg-[#f5c518] text-[#07082a] font-bold px-4 py-2 rounded-lg text-xs">Request Free Consultation</a></p></div><p><br/></p>`
                  )
                }
                className="w-full text-left px-2.5 py-2 rounded hover:bg-[#f0f6fc] text-xs font-medium text-[#1d2327] flex items-center gap-2 cursor-pointer"
              >
                <Megaphone className="w-3.5 h-3.5 text-[#2271b1]" />
                Navy &amp; Gold CTA Banner
              </button>
              <button
                type="button"
                onClick={() =>
                  insertHtmlSnippet(
                    `<div class="wp-two-col grid grid-cols-1 md:grid-cols-2 gap-4 my-6"><div class="p-4 bg-[#faf9f6] border border-gray-200 rounded-xl"><h4 class="font-bold text-[#07082a] mb-1">100% Rights &amp; Ownership</h4><p class="text-sm text-gray-600 m-0">You retain every single cent of your royalties and full creative copyright.</p></div><div class="p-4 bg-[#faf9f6] border border-gray-200 rounded-xl"><h4 class="font-bold text-[#07082a] mb-1">Dedicated Publishing Team</h4><p class="text-sm text-gray-600 m-0">Work closely with veteran writers, editors, designers, and publicists.</p></div></div><p><br/></p>`
                  )
                }
                className="w-full text-left px-2.5 py-2 rounded hover:bg-[#f0f6fc] text-xs font-medium text-[#1d2327] flex items-center gap-2 cursor-pointer"
              >
                <Columns2 className="w-3.5 h-3.5 text-[#2271b1]" />
                2-Column Feature Grid
              </button>
              <button
                type="button"
                onClick={() =>
                  insertHtmlSnippet(
                    `<ul class="my-4 space-y-2"><li><strong>Complete Manuscript Assessment:</strong> Comprehensive structural and editorial review.</li><li><strong>Custom Jacket &amp; Interior Layout:</strong> Print-ready and eBook formatting included.</li><li><strong>Global Distribution:</strong> Reach Amazon, Barnes &amp; Noble, IngramSpark, and 40,000+ retailers.</li></ul><p><br/></p>`
                  )
                }
                className="w-full text-left px-2.5 py-2 rounded hover:bg-[#f0f6fc] text-xs font-medium text-[#1d2327] flex items-center gap-2 cursor-pointer"
              >
                <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                Publishing Checklist
              </button>
            </div>
          )}
        </div>

        <span className="h-5 w-px bg-[#dcdcde] mx-1" />

        {/* Block Type Selector */}
        <select
          aria-label="Block Format"
          disabled={mode !== "visual"}
          onChange={(e) => {
            const val = e.target.value;
            if (val) runCmd("formatBlock", val);
            e.target.value = "";
          }}
          defaultValue=""
          className="h-7 px-2 bg-white border border-[#8c8f94] rounded text-[11px] font-medium text-[#1d2327] disabled:opacity-50"
        >
          <option value="" disabled>
            Format Block
          </option>
          <option value="P">Paragraph</option>
          <option value="H1">Heading 1</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
          <option value="H4">Heading 4</option>
          <option value="BLOCKQUOTE">Blockquote</option>
        </select>

        <span className="h-5 w-px bg-[#dcdcde] mx-1" />

        {/* Inline formatting */}
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("bold")}
          title="Bold"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("italic")}
          title="Italic"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("underline")}
          title="Underline"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("strikeThrough")}
          title="Strikethrough"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        {/* Quick Color Swatches */}
        <div className="flex items-center gap-1 px-1" title="Text Color">
          {[
            { color: "#07082a", name: "Brand Navy" },
            { color: "#1e293b", name: "Body Slate" },
            { color: "#b45309", name: "Gold Accent" },
            { color: "#2271b1", name: "Link Blue" },
          ].map((sw) => (
            <button
              key={sw.color}
              type="button"
              disabled={mode !== "visual"}
              onClick={() => runCmd("foreColor", sw.color)}
              title={`Text Color: ${sw.name}`}
              className="w-4 h-4 rounded-full border border-white shadow-2xs cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: sw.color }}
            />
          ))}
        </div>

        <span className="h-5 w-px bg-[#dcdcde] mx-1" />

        {/* Lists & Align */}
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("insertUnorderedList")}
          title="Bulleted List"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("insertOrderedList")}
          title="Numbered List"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("justifyLeft")}
          title="Align Left"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("justifyCenter")}
          title="Align Center"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("justifyRight")}
          title="Align Right"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <span className="h-5 w-px bg-[#dcdcde] mx-1" />

        {/* Link, Image, Divider */}
        <button
          type="button"
          onClick={openLinkDialog}
          title="Insert / Edit Link"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            saveSelection();
            setImageModalOpen((o) => !o);
            setLinkModalOpen(false);
            setBlockMenuOpen(false);
          }}
          title="Insert Image"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] cursor-pointer"
        >
          <ImageIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("insertHorizontalRule")}
          title="Horizontal Divider"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <span className="h-5 w-px bg-[#dcdcde] mx-1" />

        {/* Undo / Redo / Clear Format */}
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("undo")}
          title="Undo"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("redo")}
          title="Redo"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          disabled={mode !== "visual"}
          onClick={() => runCmd("removeFormat")}
          title="Clear Formatting"
          className="p-1.5 rounded hover:bg-white text-[#1d2327] disabled:opacity-40 cursor-pointer"
        >
          <RemoveFormatting className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Inline Insert Link Bar */}
      {linkModalOpen && (
        <div className="p-3 bg-[#f0f6fc] border-b border-[#c3c4c7] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1d2327]">Insert Internal / External Link</span>
            <button type="button" onClick={() => setLinkModalOpen(false)} className="text-[#50575e] hover:text-black cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="URL (e.g. /contact or https://...)"
              className="px-2.5 py-1.5 bg-white border border-[#8c8f94] rounded text-xs"
            />
            <input
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="Anchor text (optional if text selected)"
              className="px-2.5 py-1.5 bg-white border border-[#8c8f94] rounded text-xs"
            />
            <button
              type="button"
              onClick={applyLink}
              className="px-3 py-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white font-semibold rounded text-xs cursor-pointer"
            >
              Apply Link
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1 pt-1">
            <span className="text-[10px] text-[#50575e] mr-1">Quick Internal Links:</span>
            {INTERNAL_PAGE_SUGGESTIONS.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  setLinkUrl(item.href);
                  if (!linkText) setLinkText(item.label);
                }}
                className="text-[10px] bg-white hover:bg-[#2271b1] hover:text-white border border-[#c3c4c7] px-2 py-0.5 rounded text-[#2271b1] font-medium cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Inline Insert Image Bar */}
      {imageModalOpen && (
        <div className="p-3 bg-[#f0f6fc] border-b border-[#c3c4c7] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1d2327]">Insert Image Block</span>
            <button type="button" onClick={() => setImageModalOpen(false)} className="text-[#50575e] hover:text-black cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Image URL (e.g. /images/svc-ghostwriting.webp)"
              className="px-2.5 py-1.5 bg-white border border-[#8c8f94] rounded text-xs"
            />
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="SEO Alt Text"
              className="px-2.5 py-1.5 bg-white border border-[#8c8f94] rounded text-xs"
            />
            <button
              type="button"
              onClick={applyImage}
              className="px-3 py-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white font-semibold rounded text-xs cursor-pointer"
            >
              Insert Image
            </button>
          </div>
        </div>
      )}

      {/* Canvas: Visual Mode or Raw HTML Code Mode */}
      {mode === "visual" ? (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={() => {
            saveSelection();
            emitChange();
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          data-placeholder={placeholder}
          style={{ minHeight: `${minHeight}px` }}
          className="p-5 bg-white text-[#1e293b] text-sm md:text-base leading-relaxed focus:outline-none overflow-y-auto [&_h1]:text-3xl [&_h1]:font-serif [&_h1]:font-black [&_h1]:text-[#07082a] [&_h1]:mb-3 [&_h2]:text-2xl [&_h2]:font-serif [&_h2]:font-bold [&_h2]:text-[#07082a] [&_h2]:mt-5 [&_h2]:mb-2.5 [&_h3]:text-xl [&_h3]:font-serif [&_h3]:font-bold [&_h3]:text-[#07082a] [&_h3]:mt-4 [&_h3]:mb-2 [&_h4]:text-lg [&_h4]:font-bold [&_h4]:text-[#07082a] [&_h4]:mb-1.5 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_blockquote]:border [&_blockquote]:border-amber-300 [&_blockquote]:bg-amber-50/70 [&_blockquote]:rounded [&_blockquote]:p-4 [&_blockquote]:my-4 [&_blockquote]:italic [&_a]:text-[#2271b1] [&_a]:underline empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400"
        />
      ) : (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight: `${minHeight}px` }}
          placeholder={placeholder}
          className="w-full p-4 bg-[#1e1e1e] text-[#d4d4d4] font-mono text-xs leading-relaxed focus:outline-none resize-y"
        />
      )}
    </div>
  );
};
