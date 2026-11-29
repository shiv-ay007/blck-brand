import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import ProductCard from './ProductCard.jsx';
import { products } from '../../data/products.js';

export default function ProductCardsSection({
  title = 'Featured Signature Series',
  subtitle = 'BLCK 2026 Archive',
  viewAllLink = '/shop',
  className = '',
}) {
  const scrollRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Check scroll boundary
  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  // Scroll by direction
  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const card = scrollRef.current.firstElementChild;
    const cardWidth = card ? card.getBoundingClientRect().width : 300;
    const gap = 20;
    const offset = direction === 'left' ? -(cardWidth + gap) : (cardWidth + gap);
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    setTimeout(checkScroll, 350);
  };

  // Auto-Slide effect (every 3.5 seconds)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      if (!scrollRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      
      // If reached the end, smoothly scroll back to start
      if (scrollLeft >= scrollWidth - clientWidth - 25) {
        scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const card = scrollRef.current.firstElementChild;
        const cardWidth = card ? card.getBoundingClientRect().width : 300;
        const gap = 20;
        scrollRef.current.scrollBy({ left: cardWidth + gap, behavior: 'smooth' });
      }
      setTimeout(checkScroll, 350);
    }, 3500);

    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <section
      className={`py-14 sm:py-18 md:py-24 bg-[#FAF8F5] border-t border-[#ede8e1] overflow-hidden ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12 pb-4 border-b border-[#e2ded6]">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0f172a] font-sans m-0">
                {title}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#068F8F] bg-[#7CC5BE]/15 border border-[#7CC5BE]/30 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                <Sparkles size={11} />
                {products.length} PRODUCTS
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 font-sans mt-1">
              Curated daily rotation with stay-up arch compression and premium combed cotton.
            </p>
          </div>

          {/* Action Links & Auto-Slide Navigation */}
          <div className="flex items-center gap-4 self-end sm:self-auto">
            <Link
              to={viewAllLink}
              className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#0f172a] hover:text-[#068F8F] flex items-center gap-1.5 transition-colors"
            >
              <span>Discover All</span>
              <ArrowRight size={15} />
            </Link>

            {/* Carousel Nav Chevrons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  scroll('left');
                  setIsPaused(true);
                  setTimeout(() => setIsPaused(false), 5000);
                }}
                disabled={!canScrollLeft}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all ${
                  canScrollLeft
                    ? 'border-gray-300 text-gray-800 hover:border-[#068F8F] hover:bg-white shadow-xs'
                    : 'border-gray-200 text-gray-300 opacity-40 cursor-not-allowed'
                }`}
                aria-label="Scroll left"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => {
                  scroll('right');
                  setIsPaused(true);
                  setTimeout(() => setIsPaused(false), 5000);
                }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-gray-300 text-gray-800 hover:border-[#068F8F] hover:bg-white shadow-xs flex items-center justify-center transition-all hover:scale-105"
                aria-label="Scroll right"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Product Cards Track with Auto-Slide */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-4 sm:gap-5 md:gap-6 overflow-x-auto pb-8 pt-2 scrollbar-none snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[260px] sm:w-[290px] md:w-[320px] lg:w-[330px] flex-shrink-0 snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
