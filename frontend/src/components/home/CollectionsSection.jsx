import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, ShoppingCart, Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { collections, products } from '../../data/products.js';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';

export default function CollectionsSection() {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [addedId, setAddedId] = useState(null);
  const [pausedColId, setPausedColId] = useState(null);
  const scrollRefs = useRef({});

  const handleQuickAdd = (p, e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(p.id, 'One Size', 1);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1800);
  };

  const handleScroll = (colId, direction) => {
    const el = scrollRefs.current[colId];
    if (!el) return;
    const card = el.firstElementChild;
    const cardWidth = card ? card.getBoundingClientRect().width : 280;
    const gap = parseFloat(getComputedStyle(el).gap) || 16;
    const distance = direction === 'left' ? -(cardWidth + gap) : (cardWidth + gap);
    el.scrollBy({ left: distance, behavior: 'smooth' });

    // Pause auto-slide briefly after manual click
    setPausedColId(colId);
    setTimeout(() => setPausedColId(null), 5000);
  };

  // Auto-Slide Effect for all 3 collections
  useEffect(() => {
    const interval = setInterval(() => {
      collections.forEach((col) => {
        // Skip if user is hovering this collection
        if (pausedColId === col.id) return;

        const el = scrollRefs.current[col.id];
        if (!el) return;

        const { scrollLeft, scrollWidth, clientWidth } = el;
        // Loop back to start if at the end
        if (scrollLeft >= scrollWidth - clientWidth - 25) {
          el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          const card = el.firstElementChild;
          const cardWidth = card ? card.getBoundingClientRect().width : 280;
          const gap = parseFloat(getComputedStyle(el).gap) || 16;
          el.scrollBy({ left: cardWidth + gap, behavior: 'smooth' });
        }
      });
    }, 3800);

    return () => clearInterval(interval);
  }, [pausedColId]);

  return (
    <section className="relative w-full py-14 sm:py-18 md:py-22 bg-[#7CC5BE] text-[#04161d] font-sans border-t border-black/10">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Main Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#04161d]/15 mb-10 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#04161d]/80 mb-2.5">
              <Sparkles size={13} className="text-[#04161d]" />
              Official Drops // 2026 Archive
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#04161d] m-0 font-serif">
              COLLECTIONS
            </h2>
          </div>
          <p className="text-[#04161d]/85 text-xs sm:text-sm font-sans max-w-md m-0 leading-relaxed font-medium">
            Three signature series crafted with premium combed cotton, high-density jacquard graphics, and organic bamboo fiber.
          </p>
        </div>

        {/* 3 Collections Rows */}
        <div className="space-y-12 sm:space-y-16 md:space-y-20">
          {collections.map((col, colIdx) => {
            const colProducts = products.filter((p) => p.collectionId === col.id);

            return (
              <div
                key={col.id}
                id={col.id}
                className="relative"
                onMouseEnter={() => setPausedColId(col.id)}
                onMouseLeave={() => setPausedColId(null)}
                onTouchStart={() => setPausedColId(col.id)}
                onTouchEnd={() => setPausedColId(null)}
              >
                {/* Collection Row Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 sm:pb-5 border-b border-[#04161d]/15 mb-6">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#04161d] text-white font-sans font-black text-xs shadow-sm">
                      0{colIdx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-tight text-[#04161d] m-0 font-serif">
                          {col.name}
                        </h3>
                        <span className="text-[10px] sm:text-[11px] font-sans font-bold px-2.5 py-0.5 rounded-full bg-white/80 text-[#04161d] border border-[#04161d]/20 shadow-xs">
                          {col.count} PRODUCTS
                        </span>
                      </div>
                      <p className="text-[#04161d]/80 text-xs font-sans mt-0.5 mb-0 font-medium">
                        {col.categoryName} — {col.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Header Actions: Navigation Chevrons + High-Contrast VIEW ALL Button */}
                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleScroll(col.id, 'left')}
                        className="w-8 h-8 rounded-full border border-[#04161d]/20 hover:border-[#04161d] bg-white/90 hover:bg-white text-[#04161d] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                        aria-label={`Scroll ${col.name} left`}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleScroll(col.id, 'right')}
                        className="w-8 h-8 rounded-full border border-[#04161d]/20 hover:border-[#04161d] bg-white/90 hover:bg-white text-[#04161d] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                        aria-label={`Scroll ${col.name} right`}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>

                    {/* Bulletproof High-Contrast VIEW ALL Button */}
                    <Link
                      to={`/shop?cat=${col.id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#04161d] hover:bg-black active:scale-95 text-white font-extrabold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm border border-[#04161d] cursor-pointer no-underline"
                    >
                      <span className="text-white font-extrabold">VIEW ALL</span>
                      <ArrowUpRight size={14} className="text-white stroke-[2.5]" />
                    </Link>
                  </div>
                </div>

                {/* Horizontal Product Track (1 Full Card Mobile / 2 Tablet / 3 Md / 4 Desktop without Cutoff) */}
                <div
                  ref={(el) => (scrollRefs.current[col.id] = el)}
                  className="flex gap-4 sm:gap-5 md:gap-6 overflow-x-auto py-3 scrollbar-none scroll-smooth snap-x snap-mandatory"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {colProducts.map((p) => {
                    const isAdded = addedId === p.id;
                    const bookmarked = isWishlisted(p.id);

                    return (
                      <div
                        key={p.id}
                        className="w-full sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2*1.5rem)/3)] lg:w-[calc((100%-3*1.5rem)/4)] flex-shrink-0 snap-start group relative rounded-2xl bg-white border border-gray-200 hover:border-[#04161d] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl flex flex-col justify-between p-4"
                      >
                        {/* 1:1 Clean Image Box */}
                        <div className="relative aspect-square w-full rounded-xl bg-gray-50 flex items-center justify-center p-3 overflow-hidden">
                          {/* Top-left Product Code Badge */}
                          <span className="absolute top-2 left-2 z-10 text-[9px] font-sans font-bold bg-white text-gray-800 px-2 py-0.5 rounded shadow-xs border border-gray-100 uppercase tracking-wider">
                            {p.productCode || p.id.toUpperCase()}
                          </span>

                          {/* Top-right Wishlist Bookmark Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleWishlist(p, 'product');
                            }}
                            aria-label={bookmarked ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
                            className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                              bookmarked
                                ? 'bg-[#068F8F] text-white shadow-sm scale-105'
                                : 'bg-white/90 hover:bg-white text-gray-600 hover:text-black shadow-xs hover:scale-105'
                            }`}
                          >
                            <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} strokeWidth={2.2} />
                          </button>

                          <Link
                            to={`/product/${p.slug}`}
                            className="w-full h-full flex items-center justify-center"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-500 ease-out"
                            />
                          </Link>
                        </div>

                        {/* Product Info */}
                        <div className="pt-3.5 flex flex-col justify-between flex-1">
                          <div>
                            <Link
                              to={`/product/${p.slug}`}
                              className="text-xs sm:text-sm font-bold text-[#0f172a] hover:text-[#068F8F] transition-colors truncate block"
                            >
                              {p.name}
                            </Link>
                            <p className="text-[11px] text-gray-500 truncate mt-0.5">
                              {p.color}
                            </p>
                          </div>

                          {/* Price & Add to Cart Action */}
                          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
                            <div className="flex items-baseline gap-1.5">
                              <span className="text-xs sm:text-sm font-extrabold text-[#0f172a]">
                                ₹{p.samplePrice}
                              </span>
                              {p.compareAt && (
                                <span className="text-[10px] text-gray-400 line-through">
                                  ₹{p.compareAt}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={(e) => handleQuickAdd(p, e)}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                isAdded
                                  ? 'bg-[#068F8F] text-white scale-105'
                                  : 'bg-gray-100 hover:bg-[#068F8F] text-gray-700 hover:text-white shadow-xs active:scale-95'
                              }`}
                              aria-label={`Add ${p.name} to cart`}
                              title="Add to cart"
                            >
                              {isAdded ? <Check size={14} strokeWidth={2.5} /> : <ShoppingCart size={13} strokeWidth={2.2} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
