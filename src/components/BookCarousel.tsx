import React, { useEffect, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

export interface CarouselBookItem {
  img: string;
  title: string;
  author: string;
  genre: string;
  rating: string;
}

const FIRST_ROW_BOOKS: CarouselBookItem[] = [
  { img: "/books/new-book-3.webp", title: "Coming to Africa", author: "Gbitee Doryen Gbitee", genre: "Biography", rating: "4.9" },
  { img: "/books/romance-book-1.webp", title: "Autumn Letters in Paris", author: "Clara Bell", genre: "Romance", rating: "4.9" },
  { img: "/books/new-book-4.webp", title: "Tomorrow Never Comes", author: "Larry Bynum", genre: "Romance", rating: "4.9" },
  { img: "/books/new-book-5.webp", title: "Colonizing a New World", author: "Edyth Conrad", genre: "Sci-Fi", rating: "4.9" },
  { img: "/books/new-book-6.webp", title: "The Moral Superiority of Liberty", author: "Jim Cardoza", genre: "Non-Fiction", rating: "4.9" },
  { img: "/books/new-book-7.webp", title: "Knowledge to Power", author: "Kal Rissman", genre: "Non-Fiction", rating: "4.9" },
  { img: "/books/new-book-8.webp", title: "Finding Hope and Purpose", author: "Christopher D. Lewis", genre: "Biblical", rating: "4.9" },
  { img: "/assets/hero-2-CMx4LXdS.webp", title: "The Dragon's Blade", author: "Elara Vance", genre: "Fantasy", rating: "4.9" },
  { img: "/assets/literary-BrcDpQdZ.webp", title: "The Quiet Keeper", author: "Elara Vance", genre: "Memoir", rating: "4.9" }
];

const SECOND_ROW_BOOKS: CarouselBookItem[] = [
  { img: "/books/kids-book-7.webp", title: "The Brave Little Explorer", author: "Hannah Brooks", genre: "Children's Books", rating: "4.9" },
  { img: "/books/kids-book-8.webp", title: "Benny's Big Ocean Voyage", author: "Oliver Bennett", genre: "Children's Books", rating: "4.9" },
  { img: "/books/new-book-9.webp", title: "Captain Green and the Plastic Scene", author: "Evelyn Doodles", genre: "Children's Books", rating: "4.9" },
  { img: "/books/new-book-11.webp", title: "The Night Visitor", author: "Susan Martin", genre: "Children's Books", rating: "4.9" },
  { img: "/books/kids-book-1.webp", title: "Goodnight Little Star", author: "Clara Holloway", genre: "Children's Books", rating: "4.9" },
  { img: "/books/kids-book-2.webp", title: "Mia the Forest Explorer", author: "Hannah Brooks", genre: "Children's Books", rating: "4.9" },
  { img: "/books/kids-book-3.webp", title: "Barnaby Blast Off!", author: "Sara Lee & Leo Lynx", genre: "Children's Books", rating: "4.8" },
  { img: "/books/kids-book-4.webp", title: "Coral Reef Wonders", author: "Maya Lin", genre: "Children's Books", rating: "4.9" },
  { img: "/books/kids-book-5.webp", title: "The Secret Oak Treehouse", author: "Oliver Bennett", genre: "Children's Books", rating: "4.9" },
  { img: "/books/kids-book-6.webp", title: "My First Animal Adventure", author: "Emily Parker", genre: "Children's Books", rating: "4.8" }
];

interface SliderProps {
  books: CarouselBookItem[];
  reverse?: boolean;
}

const EmblaSliderRow: React.FC<SliderProps> = ({ books, reverse = false }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    dragFree: true,
  });

  useEffect(() => {
    if (!emblaApi) return;
    let interval: ReturnType<typeof setInterval> | null = null;

    const startTimer = () => {
      if (interval) clearInterval(interval);
      interval = setInterval(() => {
        if (document.hidden) return;
        if (reverse) {
          emblaApi.scrollPrev();
        } else {
          emblaApi.scrollNext();
        }
      }, 4500);
    };

    const stopTimer = () => {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    const node = emblaApi.rootNode();
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        startTimer();
      } else {
        stopTimer();
      }
    }, { threshold: 0.1 });

    if (node) observer.observe(node);

    return () => {
      stopTimer();
      observer.disconnect();
    };
  }, [emblaApi, reverse]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <div className="relative group px-1 md:px-4" id={`embla-track-${reverse ? 'reverse' : 'forward'}`}>
      <button
        type="button"
        onClick={scrollPrev}
        className="absolute left-1 md:left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-navy/90 border border-white/10 text-white flex items-center justify-center shadow-2xl hover:bg-gold hover:text-navy transition-all duration-200 opacity-60 group-hover:opacity-100 cursor-pointer"
        aria-label="Scroll left"
        id={`scroll-prev-btn-${reverse ? 'reverse' : 'forward'}`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={scrollNext}
        className="absolute right-1 md:right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-navy/90 border border-white/10 text-white flex items-center justify-center shadow-2xl hover:bg-gold hover:text-navy transition-all duration-200 opacity-60 group-hover:opacity-100 cursor-pointer"
        aria-label="Scroll right"
        id={`scroll-next-btn-${reverse ? 'reverse' : 'forward'}`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-cream/90 to-transparent z-10 pointer-events-none md:block hidden" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-cream/90 to-transparent z-10 pointer-events-none md:block hidden" />

      <div className="overflow-hidden mx-6 md:mx-12" ref={emblaRef}>
        <div className="flex py-4">
          {books.map((book, index) => (
            <div
              key={`${book.title}-${index}`}
              className="flex-[0_0_80%] sm:flex-[0_0_45%] md:flex-[0_0_30%] lg:flex-[0_0_22%] xl:flex-[0_0_18%] min-w-0 px-3 flex-shrink-0"
              id={`book-slide-${index}`}
            >
              <div className="group/card bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                <div className="relative aspect-[3/4] overflow-hidden bg-navy">
                  <img
                    src={book.img}
                    alt={`${book.title} cover`}
                    loading="lazy"
                    decoding="async"
                    width={300}
                    height={400}
                    className="w-full h-full object-cover group-hover/card:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.fallback) {
                        target.dataset.fallback = "1";
                        target.src = "/book-cover-1.webp";
                      }
                    }}
                  />
                  <div className="absolute top-3 left-3 z-10">
                    <span className="bg-navy/85 text-gold border border-gold/30 text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm tracking-wide">
                      {book.genre}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/75 text-white text-xs px-2 py-1 rounded border border-white/10">
                    <Star className="w-3 h-3 fill-gold text-gold" />
                    <span className="font-bold">{book.rating}</span>
                  </div>
                </div>

                <div className="p-4 text-center">
                  <h3 className="font-serif font-bold text-gray-900 text-sm md:text-base line-clamp-1 leading-tight mb-1 group-hover/card:text-gold transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-gray-500 text-xs md:text-sm italic truncate">
                    By {book.author}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const BookCarousel: React.FC = () => {
  return (
    <section className="py-24 bg-cream overflow-hidden border-t border-b border-gray-100" id="book-carousel-section">
      <div className="container mx-auto px-4 md:px-6 mb-12 text-center">
        <span className="inline-block text-gold text-sm font-bold uppercase tracking-widest mb-3">
          Our Portfolio Showcase
        </span>
        <h2 className="text-3xl md:text-5xl font-serif font-black text-navy tracking-tight leading-tight">
          Discover The Many Manuscripts From Thriving Publishing Authors
        </h2>
        <p className="text-gray-500 text-sm md:text-lg mt-4 max-w-2xl mx-auto leading-relaxed">
          Hundreds of books published across every genre — including new fiction, memoirs, non-fiction, and illustrated children&apos;s titles crafted with Beyond Book Publishing.
        </p>
      </div>

      <div className="space-y-6 max-w-[100vw]">
        <EmblaSliderRow books={FIRST_ROW_BOOKS} reverse={false} />
        <EmblaSliderRow books={SECOND_ROW_BOOKS} reverse={true} />
      </div>
    </section>
  );
};
