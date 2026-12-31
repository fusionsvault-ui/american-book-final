import React from "react";
import { useCMS } from "./CMSContext";
import { ArticleRenderer } from "./ArticleRenderer";

interface ExtraPageContentProps {
  pageKey: string;
}

export const ExtraPageContent: React.FC<ExtraPageContentProps> = ({ pageKey }) => {
  const { data: cms } = useCMS();
  const rawContent = cms.page_extra_sections?.[pageKey];

  if (!rawContent || !rawContent.trim()) return null;

  // Strip empty HTML tags (like "<p><br></p>") so deleting text in visual editor renders zero whitespace
  const visibleText = rawContent
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, "")
    .trim();

  if (!visibleText && !rawContent.includes("<img")) return null;

  return (
    <section
      className="py-12 md:py-16 bg-white border-t border-gray-100"
      id={`extra-page-content-${pageKey}`}
    >
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <ArticleRenderer content={rawContent} />
      </div>
    </section>
  );
};
