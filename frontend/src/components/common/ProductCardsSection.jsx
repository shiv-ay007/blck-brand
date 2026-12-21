import { useRef, useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Loader2, Sparkles } from 'lucide-react';
import ProductCard from './ProductCard.jsx';
// import { products } from '../../data/products.js';
import { useGetAllActiveProductsQuery } from '../../store/api/catalogApi.js';
import { normalizeProduct } from '../../utils/normalizeProduct.js';

export default function ProductCardsSection({
  title = 'All Products',
  subtitle = 'BLCK 2026 Master Archive',
  viewAllLink = '/shop',
  className = '',
}) {
  const scrollRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const { data: productsRes, isLoading } = useGetAllActiveProductsQuery();
  const products = useMemo(
    () => (productsRes?.data || []).map(normalizeProduct).filter(Boolean),
    [productsRes]
  );

  // Drag-to-slide state
  const isDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);

  // Scroll by direction with seamless looping
  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const cardWidth = card ? card.getBoundingClientRect().width : 300;
    const gap = parseFloat(getComputedStyle(el).gap) || 16;
    const offset = cardWidth + gap;
    const { scrollLeft, scrollWidth, clientWidth } = el;

    if (direction === 'right') {
      if (scrollLeft >= scrollWidth - clientWidth - 25) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: offset, behavior: 'smooth' });
      }
    } else {
      if (scrollLeft <= 25) {
        el.scrollTo({ left: scrollWidth - clientWidth, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: -offset, behavior: 'smooth' });
      }
    }
  };

  // Auto-Slide effect (every 3.5 seconds)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const el = scrollRef.current;
      if (!el || isDownRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = el;
      
      // If reached the end, smoothly scroll back to start
      if (scrollLeft >= scrollWidth - clientWidth - 25) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const card = el.firstElementChild;
        const cardWidth = card ? card.getBoundingClientRect().width : 300;
        const gap = parseFloat(getComputedStyle(el).gap) || 16;
        el.scrollBy({ left: cardWidth + gap, behavior: 'smooth' });
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Mouse Drag to Slide Handlers
  const handleMouseDown = (e) => {
    if (!scrollRef.current) return;
    isDownRef.current = true;
    setIsPaused(true);
    startXRef.current = e.pageX - scrollRef.current.offsetLeft;
    scrollLeftStartRef.current = scrollRef.current.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDownRef.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    scrollRef.current.scrollLeft = scrollLeftStartRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (isDownRef.current) {
      isDownRef.current = false;
      setTimeout(() => setIsPaused(false), 2500);
    }
  };

  return (
    <section
      className={`py-14 sm:py-18 md:py-24 bg-[#7CC5BE] text-[#04161d] border-t border-[#04161d]/15 overflow-hidden ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12 pb-4 border-b border-[#04161d]/15">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#04161d] font-serif m-0">
                {title}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#04161d] bg-white/80 border border-[#04161d]/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs">
                <Sparkles size={11} className="text-[#04161d]" />
                {products.length} PRODUCTS
              </span>
            </div>
            <p className="text-sm sm:text-base text-[#04161d]/95 font-['Outfit',sans-serif] font-semibold mt-1.5 tracking-[-0.005em]">
              Curated daily rotation with stay-up arch compression and premium combed cotton.
            </p>
          </div>

          {/* Action Links & Auto-Slide Navigation */}
          <div className="flex items-center gap-3 sm:gap-4 self-end sm:self-auto">
            <Link
              to={viewAllLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#04161d] hover:bg-black active:scale-95 text-white font-extrabold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm border border-[#04161d] cursor-pointer no-underline"
            >
              <span className="text-white font-extrabold">VIEW ALL</span>
              <ArrowUpRight size={14} className="text-white stroke-[2.5]" />
            </Link>

            {/* Carousel Nav Chevrons (Both always active and loop smoothly) */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  scroll('left');
                  setIsPaused(true);
                  setTimeout(() => setIsPaused(false), 4000);
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#04161d]/20 hover:border-[#04161d] bg-white/90 hover:bg-white text-[#04161d] shadow-xs flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95"
                aria-label="Scroll left"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  scroll('right');
                  setIsPaused(true);
                  setTimeout(() => setIsPaused(false), 4000);
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#04161d]/20 hover:border-[#04161d] bg-white/90 hover:bg-white text-[#04161d] shadow-xs flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95"
                aria-label="Scroll right"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Product Cards Track with Auto-Slide & Drag-to-Slide */}
        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-[#04161d]/70">
            <Loader2 size={18} className="animate-spin" />
            <span>Loading products...</span>
          </div>
        ) : (
          <div
            ref={scrollRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="flex gap-4 sm:gap-5 md:gap-6 overflow-x-auto pb-8 pt-2 scrollbar-none snap-x snap-mandatory scroll-smooth cursor-grab active:cursor-grabbing select-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="w-full sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2*1.5rem)/3)] lg:w-[calc((100%-3*1.5rem)/4)] flex-shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
