import React, { useEffect, useRef, useState } from "react";
import { MediaItem, CustomFieldPair } from "../types";
import {
  Upload,
  Image as ImageIcon,
  X,
  Check,
  Plus,
  Trash2,
  Link2,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export async function uploadImageFile(
  file: File,
  authToken: string,
  altText?: string
): Promise<MediaItem> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });

  // Optimize oversized raster images client-side (> 1.2 MB) while preserving crisp quality
  let finalDataUrl = dataUrl;
  let finalMime = file.type || "image/webp";
  if (
    file.size > 1024 * 1024 &&
    file.type.startsWith("image/") &&
    !file.type.includes("svg") &&
    !file.type.includes("gif")
  ) {
    try {
      const img = await new Promise<HTMLImageElement>((res, rej) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = rej;
        el.src = dataUrl;
      });
      const maxDim = 1800;
      const scale = img.width > maxDim ? maxDim / img.width : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        finalDataUrl = canvas.toDataURL("image/webp", 0.86);
        finalMime = "image/webp";
      }
    } catch {
      // keep original dataUrl
    }
  }

  const res = await fetch("/api/admin/upload-media", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    },
    body: JSON.stringify({
      filename: file.name,
      mimeType: finalMime,
      dataBase64: finalDataUrl,
      alt: altText || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
    }),
  });

  const json = await res.json();
  if (!res.ok || !json?.item) {
    throw new Error(json?.error || "Upload failed");
  }
  return json.item as MediaItem;
}

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (result: { url: string; alt: string; title?: string }) => void;
  authToken: string;
  initialUrl?: string;
  initialAlt?: string;
  savedMedia?: MediaItem[];
  onMediaUploaded?: (item: MediaItem) => void;
  actionLabel?: string;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  onSelect,
  authToken,
  initialUrl = "",
  initialAlt = "",
  savedMedia = [],
  onMediaUploaded,
  actionLabel = "Select Image",
}) => {
  const [tab, setTab] = useState<"upload" | "library" | "url">("library");
  const [items, setItems] = useState<MediaItem[]>(savedMedia);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [selectedUrl, setSelectedUrl] = useState(initialUrl);
  const [selectedAlt, setSelectedAlt] = useState(initialAlt);
  const [selectedTitle, setSelectedTitle] = useState("");
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setSelectedUrl(initialUrl);
    setSelectedAlt(initialAlt);
    setUploadError("");
    setLoading(true);
    fetch("/api/admin/media", {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.items) {
          const merged = [...savedMedia];
          const seen = new Set(merged.map((m) => m.url));
          for (const it of json.items as MediaItem[]) {
            if (!seen.has(it.url)) {
              seen.add(it.url);
              merged.push(it);
            }
          }
          setItems(merged);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, authToken]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const uploaded = await uploadImageFile(file, authToken, selectedAlt);
      setItems((prev) => [uploaded, ...prev.filter((i) => i.url !== uploaded.url)]);
      setSelectedUrl(uploaded.url);
      setSelectedAlt(uploaded.alt || uploaded.title);
      setSelectedTitle(uploaded.title);
      onMediaUploaded?.(uploaded);
      setTab("library");
    } catch (err: any) {
      setUploadError(err?.message || "Failed to upload image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const filteredItems = items.filter(
    (m) =>
      !search ||
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.url.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl rounded-sm shadow-2xl border border-[#c3c4c7] flex flex-col max-h-[88vh] overflow-hidden">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dcdcde] bg-[#fcfcfc]">
          <h3 className="text-base font-semibold text-[#1d2327]">Featured Image &amp; Media</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#50575e] hover:text-[#1d2327] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex items-center gap-1 px-5 pt-2 bg-[#f6f7f7] border-b border-[#dcdcde] text-xs">
          {[
            { id: "upload", label: "Upload files" },
            { id: "library", label: "Media Library" },
            { id: "url", label: "Insert from URL" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as any)}
              className={`px-4 py-2 font-semibold rounded-t border-t border-l border-r cursor-pointer ${
                tab === t.id
                  ? "bg-white text-[#1d2327] border-[#dcdcde] -mb-px pb-2.5"
                  : "bg-transparent border-transparent text-[#2271b1] hover:text-[#135e96]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Modal Body */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-[360px] overflow-hidden">
          <div className="md:col-span-8 p-5 overflow-y-auto bg-white">
            {tab === "upload" && (
              <div className="h-full min-h-[280px] border-2 border-dashed border-[#c3c4c7] rounded-sm flex flex-col items-center justify-center p-8 text-center space-y-3 bg-[#f6f7f7]">
                <Upload className="w-10 h-10 text-[#646970]" />
                <p className="text-sm font-medium text-[#1d2327]">
                  Drop files or select an image to upload
                </p>
                <p className="text-xs text-[#646970]">
                  Supports WebP, PNG, JPG, GIF, SVG (max 6 MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-[#2271b1] hover:bg-[#135e96] text-white font-semibold text-xs rounded-sm flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>{uploading ? "Uploading..." : "Select Files"}</span>
                </button>
                {uploadError && (
                  <p className="text-xs text-red-600 font-medium">{uploadError}</p>
                )}
              </div>
            )}

            {tab === "library" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search media items..."
                    className="w-full max-w-xs border border-[#8c8f94] rounded-sm px-3 py-1.5 text-xs focus:outline-none focus:border-[#2271b1]"
                  />
                  <button
                    type="button"
                    onClick={() => setTab("upload")}
                    className="text-xs text-[#2271b1] font-semibold hover:underline cursor-pointer whitespace-nowrap"
                  >
                    + Upload New
                  </button>
                </div>

                {loading && items.length === 0 ? (
                  <div className="py-12 text-center text-xs text-[#646970]">Loading media library...</div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {filteredItems.map((item) => {
                      const isSel = selectedUrl === item.url;
                      return (
                        <button
                          key={item.id + item.url}
                          type="button"
                          onClick={() => {
                            setSelectedUrl(item.url);
                            setSelectedAlt(item.alt || item.title || "");
                            setSelectedTitle(item.title || "");
                          }}
                          className={`group relative aspect-square rounded-sm overflow-hidden border-2 bg-[#f0f0f1] cursor-pointer text-left ${
                            isSel ? "border-[#2271b1] ring-2 ring-[#2271b1]/30" : "border-[#dcdcde] hover:border-[#8c8f94]"
                          }`}
                        >
                          <img
                            src={item.url}
                            alt={item.alt || item.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                          {isSel && (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-[#2271b1] text-white rounded-xs flex items-center justify-center shadow">
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          )}
                          <span className="absolute inset-x-0 bottom-0 bg-black/65 text-white text-[10px] px-1.5 py-0.5 truncate">
                            {item.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "url" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1d2327] mb-1">
                    Image URL
                  </label>
                  <div className="flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-[#646970]" />
                    <input
                      type="text"
                      value={selectedUrl}
                      onChange={(e) => setSelectedUrl(e.target.value)}
                      placeholder="/images/svc-ghostwriting.webp or https://..."
                      className="flex-1 border border-[#8c8f94] rounded-sm px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#2271b1]"
                    />
                  </div>
                </div>
                {selectedUrl && (
                  <div className="max-w-sm border border-[#dcdcde] rounded-sm overflow-hidden bg-[#f6f7f7]">
                    <img src={selectedUrl} alt={selectedAlt} className="w-full h-auto max-h-56 object-contain" />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Attachment Details Panel (Just like WordPress Attachment Details) */}
          <div className="md:col-span-4 bg-[#f6f7f7] border-t md:border-t-0 md:border-l border-[#dcdcde] p-4 space-y-4 text-xs overflow-y-auto">
            <h4 className="font-semibold text-[#50575e] uppercase tracking-wider text-[11px]">
              Attachment Details
            </h4>

            {selectedUrl ? (
              <>
                <div className="aspect-video bg-white border border-[#dcdcde] rounded-sm overflow-hidden">
                  <img
                    src={selectedUrl}
                    alt={selectedAlt || "Preview"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1d2327] mb-1">
                    Alt Text
                  </label>
                  <textarea
                    rows={3}
                    value={selectedAlt}
                    onChange={(e) => setSelectedAlt(e.target.value)}
                    placeholder="Describe the purpose of the image (SEO alt tag)..."
                    className="w-full bg-white border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#2271b1]"
                  />
                  <p className="text-[11px] text-[#646970] mt-1">
                    Used by Google Image Search and screen readers.
                  </p>
                </div>
                <div>
                  <label className="block font-semibold text-[#1d2327] mb-1">Title</label>
                  <input
                    type="text"
                    value={selectedTitle}
                    onChange={(e) => setSelectedTitle(e.target.value)}
                    placeholder="Image title"
                    className="w-full bg-white border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#2271b1]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1d2327] mb-1">File URL</label>
                  <input
                    type="text"
                    readOnly
                    value={selectedUrl}
                    className="w-full bg-[#f0f0f1] border border-[#dcdcde] rounded-sm px-2 py-1 text-[11px] font-mono text-[#50575e]"
                  />
                </div>
              </>
            ) : (
              <p className="text-[#646970]">
                Select an image from the library, upload a new file, or paste an image URL to configure its Alt Text.
              </p>
            )}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[#dcdcde] bg-[#fcfcfc]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 border border-[#8c8f94] rounded-sm text-xs font-medium text-[#1d2327] hover:bg-[#f0f0f1] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedUrl}
            onClick={() => {
              onSelect({ url: selectedUrl, alt: selectedAlt, title: selectedTitle });
              onClose();
            }}
            className="px-4 py-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white rounded-sm text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface FeaturedImageBoxProps {
  imageUrl: string;
  altText: string;
  onChangeUrl: (url: string) => void;
  onChangeAlt: (alt: string) => void;
  onOpenPicker: () => void;
  title?: string;
}

export const FeaturedImageBox: React.FC<FeaturedImageBoxProps> = ({
  imageUrl,
  altText,
  onChangeUrl,
  onChangeAlt,
  onOpenPicker,
  title = "Featured image",
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-white border border-[#c3c4c7] rounded-sm shadow-2xs text-xs">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#dcdcde]">
        <h4 className="font-semibold text-[#1d2327] text-xs">{title}</h4>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="text-[#50575e] hover:text-[#1d2327] cursor-pointer"
        >
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-3.5 space-y-3">
          {imageUrl ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onOpenPicker}
                className="block w-full aspect-video rounded-sm overflow-hidden border border-[#dcdcde] bg-[#f6f7f7] cursor-pointer hover:opacity-90"
                title="Click image to edit or replace"
              >
                <img
                  src={imageUrl}
                  alt={altText || "Featured image preview"}
                  className="w-full h-full object-cover"
                />
              </button>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onOpenPicker}
                  className="text-[#2271b1] hover:underline font-medium cursor-pointer"
                >
                  Replace image
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeUrl("");
                    onChangeAlt("");
                  }}
                  className="text-[#b32d2e] hover:underline font-medium cursor-pointer"
                >
                  Remove featured image
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenPicker}
              className="w-full py-6 px-3 bg-[#f0f0f1] hover:bg-[#e5e5e7] border border-dashed border-[#8c8f94] rounded-sm text-[#2271b1] font-semibold flex flex-col items-center justify-center gap-1.5 cursor-pointer"
            >
              <ImageIcon className="w-5 h-5" />
              <span>Set featured image</span>
            </button>
          )}

          <div>
            <label className="block font-semibold text-[#1d2327] mb-1">
              Image Alt Text
            </label>
            <input
              type="text"
              value={altText}
              onChange={(e) => onChangeAlt(e.target.value)}
              placeholder="Describe image for Google & accessibility"
              className="w-full bg-white border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs text-[#1d2327] focus:border-[#2271b1] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface TagsInputBoxProps {
  tags: string[];
  onChange: (nextTags: string[]) => void;
  title?: string;
}

export const TagsInputBox: React.FC<TagsInputBoxProps> = ({
  tags,
  onChange,
  title = "Tags",
}) => {
  const [inputVal, setInputVal] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const commitTags = () => {
    const incoming = inputVal
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    const merged = Array.from(new Set([...(tags || []), ...incoming]));
    onChange(merged);
    setInputVal("");
  };

  return (
    <div className="bg-white border border-[#c3c4c7] rounded-sm shadow-2xs text-xs">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#dcdcde]">
        <h4 className="font-semibold text-[#1d2327] text-xs">{title}</h4>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="text-[#50575e] hover:text-[#1d2327] cursor-pointer"
        >
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-3.5 space-y-2.5">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  commitTags();
                }
              }}
              placeholder="Add new tag"
              className="flex-1 bg-white border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs focus:border-[#2271b1] focus:outline-none"
            />
            <button
              type="button"
              onClick={commitTags}
              className="px-3 py-1.5 bg-[#f6f7f7] hover:bg-[#f0f0f1] border border-[#2271b1] text-[#2271b1] font-semibold rounded-sm cursor-pointer"
            >
              Add
            </button>
          </div>
          <p className="text-[11px] text-[#646970]">Separate tags with commas or press Enter.</p>

          {(tags || []).length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 text-xs text-[#1d2327] bg-[#f6f7f7] border border-[#dcdcde] px-2 py-0.5 rounded-sm"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => onChange(tags.filter((t) => t !== tag))}
                    className="text-[#50575e] hover:text-[#b32d2e] cursor-pointer"
                    title={`Remove tag ${tag}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface CustomFieldsBoxProps {
  fields: CustomFieldPair[];
  onChange: (nextFields: CustomFieldPair[]) => void;
}

export const CustomFieldsBox: React.FC<CustomFieldsBoxProps> = ({ fields, onChange }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");

  const addField = () => {
    const k = newKey.trim();
    if (!k) return;
    onChange([...(fields || []), { key: k, value: newVal }]);
    setNewKey("");
    setNewVal("");
  };

  return (
    <div className="bg-white border border-[#c3c4c7] rounded-sm shadow-2xs text-xs">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#dcdcde]">
        <h3 className="font-semibold text-[#1d2327] text-sm">Custom Fields</h3>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="text-[#50575e] hover:text-[#1d2327] cursor-pointer"
        >
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-4 space-y-4">
          {(fields || []).length > 0 && (
            <div className="border border-[#dcdcde] rounded-sm overflow-hidden">
              <div className="grid grid-cols-12 bg-[#f6f7f7] border-b border-[#dcdcde] font-semibold text-[#1d2327] px-3 py-2">
                <div className="col-span-4">Name</div>
                <div className="col-span-8">Value</div>
              </div>
              <div className="divide-y divide-[#dcdcde]">
                {fields.map((cf, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 p-2.5 items-start bg-white">
                    <div className="col-span-4 space-y-1.5">
                      <input
                        type="text"
                        value={cf.key}
                        onChange={(e) => {
                          const next = [...fields];
                          next[idx] = { ...cf, key: e.target.value };
                          onChange(next);
                        }}
                        className="w-full border border-[#8c8f94] rounded-sm px-2 py-1.5 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => onChange(fields.filter((_, i) => i !== idx))}
                        className="inline-flex items-center gap-1 text-[11px] text-[#b32d2e] hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                    <div className="col-span-8">
                      <textarea
                        rows={2}
                        value={cf.value}
                        onChange={(e) => {
                          const next = [...fields];
                          next[idx] = { ...cf, value: e.target.value };
                          onChange(next);
                        }}
                        className="w-full border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-[#f6f7f7] border border-[#dcdcde] rounded-sm p-3 space-y-2.5">
            <div className="font-semibold text-[#1d2327]">Add New Custom Field:</div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#50575e] mb-1">Name</label>
                <input
                  type="text"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  placeholder="e.g. cta_button_text"
                  className="w-full bg-white border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs font-mono"
                />
              </div>
              <div className="sm:col-span-8">
                <label className="block text-[11px] text-[#50575e] mb-1">Value</label>
                <textarea
                  rows={2}
                  value={newVal}
                  onChange={(e) => setNewVal(e.target.value)}
                  placeholder="Enter custom field value..."
                  className="w-full bg-white border border-[#8c8f94] rounded-sm px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={addField}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-[#f0f0f1] border border-[#2271b1] text-[#2271b1] font-semibold rounded-sm text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Field</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
