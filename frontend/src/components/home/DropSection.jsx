import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Package,
  ShoppingCart,
  Sparkles,
  Truck,
} from 'lucide-react';
import { products } from '../../data/products.js';
import { useCart } from '../../context/CartContext.jsx';
import toast from 'react-hot-toast';

export default function DropSection() {
  const { addToCart, setDrawerOpen } = useCart();
  const [bookmarked, setBookmarked] = useState(false);
  const [added, setAdded] = useState(false);

  // The 3 signature sock pairs in this single bundle card
  const trioSocks = [
    products[0], // Padres Crew
    products[1], // Wisco Crew
    products[2], // Tejas Crew
  ];

  const bundlePrice = 1999;
  const originalPrice = trioSocks.reduce((sum, p) => sum + p.samplePrice, 0);
  const savings = originalPrice - bundlePrice;

  const handleAddBundle = () => {
    trioSocks.forEach((p) => addToCart(p, 'One Size', 1));
    setAdded(true);
    setDrawerOpen(true);
    toast.success('3-Pair Trio Bundle added to your cart!', {
      duration: 3000,
      icon: '🧦',
    });
    setTimeout(() => setAdded(false), 3000);
  };

  const handleBookmark = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setBookmarked((prev) => !prev);
    toast.success(!bookmarked ? 'Saved 3-Pair Pack to wishlist' : 'Removed from wishlist', {
      duration: 1800,
    });
  };

  return (
    <section
      className="relative w-full pb-14 sm:pb-18 md:pb-20 bg-[#7CC5BE] text-[#04161d] font-sans overflow-hidden"
      id="signature-trio"
    >
      <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-5 md:px-8 relative z-10">
        {/* Full-Width Trio Collection Card (Same style as the 3 collection cards above) */}
        <div className="group relative bg-[#09373f]/95 border border-[#165863]/60 hover:border-[#7CC5BE]/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md transition-all duration-300 shadow-[0_20px_50px_rgba(4,29,35,0.35)] overflow-hidden">
          {/* Card Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-white/15 mb-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#7CC5BE] text-[#09373f] font-sans font-black text-xs shadow-[0_0_12px_rgba(124,197,190,0.45)]">
                04
              </span>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-lg sm:text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-white m-0 font-sans">
                    THE 3-PAIR COLLECTION
                  </h3>
                  <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-[#7CC5BE]/20 text-[#7CC5BE] border border-[#7CC5BE]/30 tracking-wide">
                    3-PACK BUNDLE
                  </span>
                  <span className="text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 tracking-wide">
                    SAVE ₹{savings}
                  </span>
                </div>
                <p className="text-[#7CC5BE]/80 text-[11px] sm:text-xs font-sans mt-0.5 mb-0 font-medium">
                  Signature Trio Pack — Curated daily rotation featuring Padres Crew, Wisco Crew, and Tejas Crew
                </p>
              </div>
            </div>

            {/* Header Right Action */}
            <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-center">
              <button
                type="button"
                onClick={handleBookmark}
                className={`p-2 rounded-full border transition-all cursor-pointer ${
                  bookmarked
                    ? 'bg-[#7CC5BE] border-[#7CC5BE] text-[#09373f]'
                    : 'border-white/20 bg-black/20 hover:bg-white/20 text-white'
                }`}
                aria-label={bookmarked ? 'Remove from wishlist' : 'Save to wishlist'}
                title="Bookmark Trio Pack"
              >
                <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} strokeWidth={2.5} />
              </button>

              <button
                type="button"
                onClick={handleAddBundle}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7CC5BE] hover:bg-white text-[#09373f] hover:text-black text-[11px] font-sans font-black uppercase tracking-wider transition-all duration-300 shadow-md cursor-pointer"
              >
                {added ? (
                  <>
                    <Check size={14} strokeWidth={3} />
                    <span>3 PAIRS IN CART!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart size={14} strokeWidth={2.5} />
                    <span>ADD TRIO · ₹{bundlePrice}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3 Socks Display (Identical Height & Width as Cards Above) */}
          <div className="flex flex-wrap sm:flex-nowrap items-stretch justify-center gap-4 sm:gap-6 my-4 sm:my-6">
            {trioSocks.map((product, idx) => (
              <div
                key={product.id}
                className="group/item relative flex-1 min-w-[200px] max-w-[320px] bg-[#052429]/90 hover:bg-[#072d34] border border-[#14606c]/40 hover:border-[#7CC5BE] p-3 sm:p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-md rounded-xl"
              >
                {/* 1:1 Aspect Ratio Square Image Box */}
                <Link
                  to={`/product/${product.slug}`}
                  className="block relative w-full aspect-square bg-[#fcfcfc] rounded-lg overflow-hidden p-3 mb-3 shadow-sm"
                >
                  <span className="absolute top-2 left-2 z-10 text-[8.5px] font-sans font-bold px-1.5 py-0.5 rounded bg-[#09373f]/90 text-white backdrop-blur-sm border border-white/10 tracking-wider">
                    PAIR 0{idx + 1} // {product.sku}
                  </span>

                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover/item:scale-108 transition-transform duration-500"
                    loading="lazy"
                  />
                </Link>

                {/* Product Info */}
                <div className="flex flex-col justify-between min-h-[68px] gap-1 font-sans">
                  <div>
                    <Link
                      to={`/product/${product.slug}`}
                      className="text-sm font-bold text-white tracking-tight hover:text-[#7CC5BE] transition-colors line-clamp-1 block font-sans"
                      title={product.name}
                    >
                      {product.name}
                    </Link>

                    <span className="text-[11px] font-sans text-[#7CC5BE]/75 line-clamp-1 block font-medium">
                      {product.color}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 mt-1 font-sans">
                    <span className="text-xs text-white/50 uppercase tracking-wider font-semibold">
                      INCLUDED IN PACK
                    </span>
                    <span className="text-xs font-extrabold text-white">
                      ₹{product.samplePrice}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bundle Footer Banner & Value Summary */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-white/15 mt-5">
            <div className="flex items-center gap-4 text-xs font-sans text-white/80 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Truck size={14} className="text-[#7CC5BE]" />
                <span>FREE EXPRESS SHIPPING</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Package size={14} className="text-[#7CC5BE]" />
                <span>SIGNATURE COMMEMORATIVE TRIO BOX</span>
              </span>
              <span className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <Sparkles size={14} />
                <span>SAVE ₹{savings} ON THE PACK</span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] uppercase text-white/50 block tracking-wider font-medium">
                  BUNDLE VALUE ₹{originalPrice}
                </span>
                <span className="text-base sm:text-lg font-black text-white">
                  ₹{bundlePrice}
                </span>
              </div>

              <button
                type="button"
                onClick={handleAddBundle}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7CC5BE] hover:bg-white text-[#09373f] hover:text-black text-xs font-sans font-black uppercase tracking-wider transition-all duration-300 shadow-md cursor-pointer"
              >
                {added ? (
                  <>
                    <Check size={14} strokeWidth={3} />
                    <span>3 PAIRS IN CART!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart size={14} strokeWidth={2.5} />
                    <span>ADD ALL 3 PAIRS TO BAG · ₹{bundlePrice}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
