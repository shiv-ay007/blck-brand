import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShoppingCart, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { collections, products } from '../../data/products.js';
import { useCart } from '../../context/CartContext.jsx';

export default function CollectionsSection() {
  const { addToCart, setDrawerOpen } = useCart();
  const [addedId, setAddedId] = useState(null);
  const scrollRefs = useRef({});

  const handleQuickAdd = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 'One Size', 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1800);
    setDrawerOpen(true);
  };

  const handleScroll = (colId, distance) => {
    const el = scrollRefs.current[colId];
    if (el) {
      el.scrollBy({ left: distance, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full py-14 sm:py-18 md:py-20 bg-[#7CC5BE] text-[#04161d] overflow-hidden border-t border-black/10">
      <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-5 md:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#04161d]/15 mb-8 sm:mb-12">
          <div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight text-[#04161d] m-0">
              COLLECTIONS
            </h2>
          </div>
          <p className="text-[#04161d]/85 text-xs sm:text-sm font-mono max-w-md m-0 leading-relaxed font-medium">
            Three signature series crafted with premium combed cotton, high-density jacquard graphics, and organic bamboo fiber.
          </p>
        </div>

        {/* 3 Full-Width Collection Cards */}
        <div className="flex flex-col gap-8 sm:gap-10 md:gap-12">
          {collections.map((col, colIdx) => {
            const colProducts = products.filter((p) => p.collectionId === col.id);

            return (
              <div
                key={col.id}
                id={col.id}
                className="group relative bg-[#09373f]/95 border border-[#165863]/60 hover:border-[#7CC5BE]/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md transition-all duration-300 shadow-[0_20px_50px_rgba(4,29,35,0.35)] overflow-hidden"
              >
                {/* Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-white/15 mb-5 sm:mb-6">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#7CC5BE] text-[#09373f] font-mono font-black text-xs shadow-[0_0_12px_rgba(124,197,190,0.45)]">
                      0{colIdx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-lg sm:text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-white m-0">
                          {col.name}
                        </h3>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#7CC5BE]/20 text-[#7CC5BE] border border-[#7CC5BE]/30">
                          {col.count} PRODUCTS
                        </span>
                      </div>
                      <p className="text-[#7CC5BE]/80 text-[11px] sm:text-xs font-mono mt-0.5 mb-0">
                        {col.categoryName} — {col.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Header Actions: Slider navigation arrows + View All */}
                  <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-center">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleScroll(col.id, -320)}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/20 bg-black/20 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer active:scale-95"
                        aria-label={`Scroll ${col.name} left`}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleScroll(col.id, 320)}
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/20 bg-black/20 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer active:scale-95"
                        aria-label={`Scroll ${col.name} right`}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>

                    <Link
                      to="/shop"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#7CC5BE]/60 bg-[#7CC5BE]/20 hover:bg-[#7CC5BE] text-white hover:text-[#09373f] text-[11px] font-mono font-bold uppercase tracking-wider transition-all duration-300 shadow-sm"
                    >
                      <span>VIEW ALL</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>

                {/* Uniform Product Scroll Track — full-bleed so cards don't cut on right */}
                <div
                  ref={(el) => (scrollRefs.current[col.id] = el)}
                  className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1 -mx-4 sm:-mx-6 md:-mx-8 px-4 sm:px-6 md:px-8 pr-8 sm:pr-10 md:pr-12"
                >
                  {colProducts.map((product) => (
                    <div
                      key={product.id}
                      className="group/item relative flex-shrink-0 w-[180px] sm:w-[210px] md:w-[230px] bg-[#052429]/90 hover:bg-[#072d34] border border-[#14606c]/40 hover:border-[#7CC5BE] p-3 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-md"
                    >
                      {/* 1:1 Aspect Ratio Square Image Box */}
                      <Link
                        to={`/product/${product.slug}`}
                        className="block relative w-full aspect-square bg-[#fcfcfc] rounded-lg overflow-hidden p-2.5 mb-2.5 shadow-sm"
                      >
                        <span className="absolute top-2 left-2 z-10 text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#09373f]/90 text-white backdrop-blur-sm border border-white/10">
                          {product.sku}
                        </span>

                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain group-hover/item:scale-108 transition-transform duration-500"
                          loading="lazy"
                        />
                      </Link>

                      {/* Product Info - Fixed Uniform Height Container */}
                      <div className="flex flex-col justify-between min-h-[68px] gap-1">
                        <div>
                          <Link
                            to={`/product/${product.slug}`}
                            className="text-xs sm:text-[13px] font-bold text-white tracking-tight hover:text-[#7CC5BE] transition-colors line-clamp-1 block"
                            title={product.name}
                          >
                            {product.name}
                          </Link>

                          <span className="text-[10px] font-mono text-[#7CC5BE]/70 line-clamp-1 block">
                            {product.color}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-white/10 mt-0.5">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xs sm:text-[13px] font-extrabold text-white">
                              ₹{product.samplePrice}
                            </span>
                            <span className="text-[10px] text-white/40 line-through">
                              ₹{product.compareAt}
                            </span>
                          </div>

                          {/* Quick Add Button */}
                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(product, e)}
                            className={`p-1.5 rounded-full border transition-all duration-300 cursor-pointer ${
                              addedId === product.id
                                ? 'bg-emerald-400 border-emerald-300 text-black scale-110'
                                : 'bg-[#7CC5BE] border-[#7CC5BE] text-[#09373f] hover:bg-white hover:text-black hover:scale-110 shadow-sm'
                            }`}
                            aria-label={`Add ${product.name} to cart`}
                            title="Add to cart"
                          >
                            {addedId === product.id ? (
                              <Check size={12} strokeWidth={3} />
                            ) : (
                              <ShoppingCart size={12} strokeWidth={2.5} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}