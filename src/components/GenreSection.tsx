import React, { useState, useMemo } from "react";
import { Link } from "wouter";
import { QuoteModal } from "./QuoteModal";
import { useCMS } from "./CMSContext";
import { PORTFOLIO_BOOKS } from "../data/websiteData";
import { Maximize2, X, Star, ArrowRight } from "lucide-react";

interface GenreTab {
  name: string;
  tagline: string;
  serviceMatch: string;
}

const GENRE_TABS: GenreTab[] = [
  { name: "Children's Books", tagline: "Enchanting illustrated stories & adventures for young readers", serviceMatch: "Children's Book Writing" },
  { name: "Memoir & Biography", tagline: "Your life story & family legacy crafted with authenticity", serviceMatch: "Memoir Writing" },
  { name: "Romance", tagline: "Emotionally captivating love stories readers can't put down", serviceMatch: "Ghost Writing" },
  { name: "Fantasy", tagline: "Immersive realms, magic, and epic worldbuilding", serviceMatch: "Book Writing" },
  { name: "Sci-Fi", tagline: "Visionary futures, new worlds, and speculative fiction", serviceMatch: "Book Writing" },
  { name: "Non-Fiction", tagline: "Leadership, liberty, wellness, HR & real estate authority", serviceMatch: "Book Writing" },
  { name: "Biblical", tagline: "Faith, hope, scripture & spiritually uplifting messages", serviceMatch: "Ghost Writing" },
  { name: "Illustration", tagline: "Custom full-color spreads & expressive picture-book artistry", serviceMatch: "Children's Book Writing" },
  { name: "True Crime", tagline: "Gripping real-life investigations, suspense & thrillers", serviceMatch: "Ghost Writing" }
];

export const GenreSection: React.FC = () => {
  const { data: cms } = useCMS();
  const [activeGenre, setActiveGenre] = useState<string>(GENRE_TABS[0].name);
  const [modalOpen, setModalOpen] = useState(false);
  const [zoomBook, setZoomBook] = useState<{ img: string; title: string; author: string; genre: string } | null>(null);

  const allBooks = cms.portfolioBooks && cms.portfolioBooks.length > 0 ? cms.portfolioBooks : PORTFOLIO_BOOKS;
  const activeTabMeta = GENRE_TABS.find((t) => t.name === activeGenre) || GENRE_TABS[0];

  const genreBooks = useMemo(() => {
    const matched = allBooks.filter(
      (b) => b.genre.toLowerCase() === activeGenre.toLowerCase()
    );
    return matched.length > 0 ? matched : PORTFOLIO_BOOKS.filter((b) => b.genre.toLowerCase() === activeGenre.toLowerCase());
  }, [activeGenre, allBooks]);

  return (
    <section
      className="relative py-20 md:py-24 overflow-hidden bg-navy text-white font-sans"
      style={{
        backgroundImage: "url('/bg-steps.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center"
      }}
      id="home-genres-section"
    >
      <div className="absolute inset-0 bg-[#07082a]/95 z-0" />

      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-7xl">
        {/* Header Text */}
        <div className="text-center mb-10 md:mb-12">
          <span className="inline-block text-gold text-xs md:text-sm font-bold uppercase tracking-[0.2em] mb-3">
            Every Voice Has a Genre
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-white leading-tight">
            We Write &amp; Publish Across Every Genre
          </h2>
          <p className="text-gray-300 text-sm md:text-lg mt-4 max-w-2xl mx-auto leading-relaxed">
            Click any genre tab below to explore real book covers and custom illustrations crafted specifically for that category.
          </p>
        </div>

        {/* Interactive Genre Selector Tabs */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 md:gap-2.5 mb-8"
          role="tablist"
          aria-label="Book Publishing Genres"
        >
          {GENRE_TABS.map((genre) => {
            const isActive = activeGenre === genre.name;
            return (
              <button
                key={genre.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveGenre(genre.name)}
                id={`genre-tab-${genre.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className={`px-4 py-2.5 rounded-md text-xs md:text-sm font-bold transition-all cursor-pointer border ${
                  isActive
                    ? "bg-gold text-navy border-gold shadow-lg"
                    : "bg-white/5 text-gray-200 border-white/15 hover:border-gold/70 hover:text-gold"
                }`}
              >
                {genre.name}
              </button>
            );
          })}
        </div>

        {/* Active Genre Tagline Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/15 pb-4 mb-8">
          <div>
            <h3 className="text-xl md:text-2xl font-serif font-bold text-gold">
              {activeTabMeta.name}
            </h3>
            <p className="text-gray-300 text-xs md:text-sm mt-0.5">
              {activeTabMeta.tagline}
            </p>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-gray-300">
            Showing {genreBooks.length} {genreBooks.length === 1 ? "Title" : "Titles"}
          </span>
        </div>

        {/* Dynamic Genre-Specific Book Covers Grid */}
        <div
          key={activeGenre}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6 animate-in fade-in duration-200"
        >
          {genreBooks.slice(0, 8).map((book, idx) => (
            <div
              key={`${activeGenre}-${book.img}-${idx}`}
              className="group bg-white/[0.06] border border-white/10 rounded-xl overflow-hidden hover:border-gold/60 transition-all duration-300 flex flex-col justify-between shadow-lg"
              id={`genre-book-card-${idx}`}
            >
              <div
                onClick={() => setZoomBook(book)}
                className="relative aspect-[3/4] overflow-hidden bg-[#0c1038] cursor-pointer"
              >
                <img
                  src={book.img}
                  alt={`${book.title} by ${book.author}`}
                  loading="lazy"
                  decoding="async"
                  width={360}
                  height={480}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.fallback) {
                      target.dataset.fallback = "1";
                      target.src = "/book-cover-1.webp";
                    }
                  }}
                />
                <div className="absolute inset-0 bg-navy/75 opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex flex-col items-center justify-center gap-2 p-3">
                  <span className="w-10 h-10 rounded-full bg-gold text-navy flex items-center justify-center shadow-lg">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Inspect Cover
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-serif font-bold text-white text-sm md:text-base leading-snug line-clamp-2 group-hover:text-gold transition-colors">
                    {book.title}
                  </h4>
                  <p className="text-gray-400 text-xs mt-1 italic truncate">
                    By {book.author}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-gold font-bold">
                    <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                    {book.rating}
                  </span>
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="text-gray-200 hover:text-gold font-bold uppercase tracking-wider text-[11px] cursor-pointer transition-colors"
                  >
                    Start Similar &rarr;
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="bg-gold hover:bg-yellow-400 text-navy font-bold px-8 h-13 text-sm md:text-base rounded-md shadow-lg transition-transform hover:scale-102 cursor-pointer active:scale-98"
          >
            Start Your {activeTabMeta.name} Project
          </button>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 border border-white/30 hover:border-gold text-white hover:text-gold font-bold px-7 h-13 text-sm md:text-base rounded-md transition-colors"
          >
            <span>View Full Portfolio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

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
              <p className="text-gold text-xs font-bold uppercase tracking-widest">{zoomBook.genre}</p>
              <h4 className="text-white font-serif font-bold text-xl mt-1">{zoomBook.title}</h4>
              <p className="text-gray-300 text-sm italic">By {zoomBook.author}</p>
            </div>
          </div>
        </div>
      )}

      <QuoteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        source={`genre-section-${activeGenre.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
        defaultService={activeTabMeta.serviceMatch}
        title={`Start Your ${activeTabMeta.name} Book`}
        subtitle={`Connect with our specialized ${activeTabMeta.name} writers, illustrators, and publishers.`}
      />
    </section>
  );
};
