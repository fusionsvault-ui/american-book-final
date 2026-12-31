import React, { useState, useMemo } from "react";
import { useCMS } from "./CMSContext";
import { QuoteModal } from "./QuoteModal";
import { PORTFOLIO_BOOKS, PORTFOLIO_FILTERS } from "../data/websiteData";
import { Maximize2, X, Star, BookOpen, Globe } from "lucide-react";

interface PortfolioShowcaseProps {
  initialFilter?: string;
  serviceTitle?: string;
  heading?: string;
  eyebrow?: string;
  description?: string;
  sectionId?: string;
  showPlatforms?: boolean;
}

export const PortfolioShowcase: React.FC<PortfolioShowcaseProps> = ({
  initialFilter = "All",
  serviceTitle,
  heading = "Books We've Created",
  eyebrow = "Published Portfolio",
  description = "Explore our published books and custom illustrations across every genre. Select any genre tab to inspect unique titles created by our team.",
  sectionId = "portfolio-showcase-section",
  showPlatforms = true,
}) => {
  const { data: cms } = useCMS();
  const [selectedFilter, setSelectedFilter] = useState(initialFilter);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedModalService, setSelectedModalService] = useState<string>(serviceTitle || "");
  const [zoomBook, setZoomBook] = useState<{ img: string; title: string; author: string; genre: string; year: string } | null>(null);

  const allBooks = useMemo(() => {
    const raw = cms.portfolioBooks && cms.portfolioBooks.length > 0 ? cms.portfolioBooks : PORTFOLIO_BOOKS;
    return raw;
  }, [cms.portfolioBooks]);

  const availableFilters = useMemo(() => {
    const existingGenres = new Set(allBooks.map((b) => b.genre));
    const ordered = PORTFOLIO_FILTERS.filter((f) => f === "All" || existingGenres.has(f));
    allBooks.forEach((b) => {
      if (!ordered.includes(b.genre)) ordered.push(b.genre);
    });
    return ordered;
  }, [allBooks]);

  const filteredBooks = useMemo(() => {
    if (selectedFilter === "All") return allBooks;
    return allBooks.filter(
      (b) => b.genre.toLowerCase() === selectedFilter.toLowerCase()
    );
  }, [selectedFilter, allBooks]);

  const openEnquiry = (genre: string) => {
    const derivedService =
      serviceTitle ||
      (genre === "Children's Books" || genre === "Illustration"
        ? "Children's Book Writing"
        : genre === "Memoir & Biography"
        ? "Memoir Writing"
        : "Self Publishing");
    setSelectedModalService(derivedService);
    setModalOpen(true);
  };

  return (
    <>
      <section className="py-16 md:py-20 bg-cream/60 border-y border-gray-200/70" id={sectionId}>
        <div className="container mx-auto px-4 md:px-6 max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="inline-block text-gold font-bold uppercase tracking-[0.2em] text-xs md:text-sm mb-2">
              {eyebrow}
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-black text-navy leading-tight">
              {heading}
            </h2>
            <p className="text-slate-600 text-sm md:text-base mt-3 leading-relaxed">
              {description}
            </p>
          </div>

          {showPlatforms && (
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-bold uppercase tracking-widest text-navy/65 pb-8 mb-8 border-b border-gray-200/80">
              <span className="inline-flex items-center gap-1.5 text-navy">
                <Globe className="w-3.5 h-3.5 text-gold" />
                Distributed Worldwide On:
              </span>
              <span>Amazon KDP</span>
              <span>Barnes &amp; Noble</span>
              <span>IngramSpark</span>
              <span>Apple Books</span>
              <span>Audible &amp; ACX</span>
              <span>Kobo</span>
            </div>
          )}

          {/* Genre Filter Tabs */}
          <div className="flex flex-wrap gap-2 justify-center mb-10" role="tablist" aria-label="Portfolio genre filters">
            {availableFilters.map((fName) => {
              const isSelected = selectedFilter === fName;
              const count =
                fName === "All"
                  ? allBooks.length
                  : allBooks.filter((b) => b.genre.toLowerCase() === fName.toLowerCase()).length;
              return (
                <button
                  key={fName}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedFilter(fName)}
                  className={`px-4 py-2 rounded-md text-xs md:text-sm font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-navy text-gold border-navy shadow-md"
                      : "bg-white text-slate-700 border-gray-200 hover:border-gold hover:text-navy"
                  }`}
                >
                  {fName} <span className={isSelected ? "text-white/80 ml-1" : "text-gray-400 ml-1"}>({count})</span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Book Grid */}
          {filteredBooks.length > 0 ? (
            <div
              key={selectedFilter}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 md:gap-6 animate-in fade-in duration-200"
            >
              {filteredBooks.map((book, idx) => (
                <div
                  key={`${selectedFilter}-${book.img}-${idx}`}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200/80 flex flex-col justify-between"
                  id={`portfolio-item-${idx}`}
                >
                  <div
                    onClick={() => setZoomBook(book)}
                    className="relative aspect-[2/3] overflow-hidden bg-slate-100 cursor-pointer"
                  >
                    <img
                      src={book.img}
                      alt={`${book.title} by ${book.author}`}
                      loading="lazy"
                      decoding="async"
                      width={320}
                      height={480}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallback) {
                          target.dataset.fallback = "1";
                          target.src = "/book-cover-1.webp";
                        }
                      }}
                    />
                    <div className="absolute inset-0 bg-navy/80 opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex flex-col items-center justify-center p-3 text-center">
                      <span className="w-10 h-10 rounded-full bg-gold flex items-center justify-center shadow-lg">
                        <Maximize2 className="w-4 h-4 text-navy" />
                      </span>
                      <span className="text-white text-[11px] font-bold mt-2 uppercase tracking-wider">
                        View Full Cover
                      </span>
                      <span className="text-gold text-[10px] font-semibold mt-0.5">
                        Published {book.year}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between bg-white">
                    <div>
                      <span className="text-[10px] text-amber-700 font-bold uppercase tracking-wider block">
                        {book.genre}
                      </span>
                      <h3 className="font-serif font-bold text-navy text-sm leading-snug mt-1 line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-slate-500 text-xs mt-1 italic truncate">
                        By {book.author}
                      </p>
                    </div>

                    <div className="pt-2.5 mt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[11px] text-navy font-bold">
                        <Star className="w-3 h-3 fill-gold text-gold" />
                        {book.rating}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEnquiry(book.genre)}
                        className="text-[11px] text-navy font-bold hover:text-amber-700 transition-colors uppercase tracking-wider cursor-pointer"
                      >
                        Enquire &rarr;
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-14 bg-white rounded-xl border border-gray-200 max-w-md mx-auto">
              <BookOpen className="w-8 h-8 text-gold mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No books found in this category.</p>
              <button
                type="button"
                onClick={() => setSelectedFilter("All")}
                className="mt-4 bg-navy text-white text-xs font-bold px-4 py-2 rounded-md cursor-pointer hover:bg-gold hover:text-navy transition-colors"
              >
                Show All Books
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      {zoomBook && (
        <div
          className="fixed inset-0 z-[110] bg-black/92 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setZoomBook(null)}
        >
          <button
            type="button"
            className="absolute top-6 right-6 text-white/80 hover:text-white transition-colors cursor-pointer"
            onClick={() => setZoomBook(null)}
            aria-label="Close expanded cover"
          >
            <X className="w-8 h-8" />
          </button>
          <div className="max-w-2xl w-full flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <img
              src={zoomBook.img}
              alt={zoomBook.title}
              decoding="async"
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl"
            />
            <div className="text-center">
              <p className="text-gold text-xs font-bold uppercase tracking-widest">
                {zoomBook.genre} &middot; {zoomBook.year}
              </p>
              <h4 className="text-white font-serif font-bold text-xl mt-1">{zoomBook.title}</h4>
              <p className="text-gray-300 text-sm italic">By {zoomBook.author}</p>
            </div>
          </div>
        </div>
      )}

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source={`portfolio-${sectionId}`}
        defaultService={selectedModalService}
        title={selectedModalService ? `Get Started with ${selectedModalService}` : "Publish Your Book With Us"}
        subtitle={
          selectedModalService
            ? `Connect with our ${selectedModalService} specialists for a tailored plan.`
            : "Connect with our expert writers, cover designers, and publishing strategists."
        }
      />
    </>
  );
};
