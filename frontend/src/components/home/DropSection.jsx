import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Package, ShoppingCart, Sparkles, Truck, ShieldCheck } from 'lucide-react';
import { products } from '../../data/products.js';
import { useCart } from '../../context/CartContext.jsx';
import toast from 'react-hot-toast';

export default function DropSection() {
  const { addItem, setDrawerOpen } = useCart();
  const [bookmarked, setBookmarked] = useState(false);
  const [added, setAdded] = useState(false);

  // The 3 signature sock pairs in this single bundle card
  const trioSocks = [
    { ...products[0], pairNumber: '01', sublabel: 'Ivory / Navy / Multi' },
    { ...products[1], pairNumber: '02', sublabel: 'Vintage Cream / Royal' },
    { ...products[2], pairNumber: '03', sublabel: 'Crimson Red / Cream' },
  ];

  const bundlePrice = 1999;
  const originalPrice = 2397;
  const savings = originalPrice - bundlePrice;

  const handleAddBundle = () => {
    trioSocks.forEach((p) => addItem(p.id, 'One Size', 1));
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
      className="relative w-full pb-14 sm:pb-18 md:pb-22 bg-[#7CC5BE] text-[#04161d] font-sans overflow-hidden"
      id="signature-trio"
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Full-Width Trio Collection Card (Clean Minimal Luxury Container) */}
        <div className="relative bg-white border border-[#04161d]/15 rounded-3xl p-6 sm:p-8 md:p-12 shadow-xl overflow-hidden">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            
            {/* Left Column: Clean, Minimal Bundle Information */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                {/* Header Badges */}
                <div className="flex items-center gap-2 flex-wrap mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#04161d] text-white text-[11px] font-sans font-black uppercase tracking-wider shadow-xs">
                    04 // Curated Trio Box
                  </span>
                  <span className="text-[11px] font-sans font-extrabold px-2.5 py-0.5 rounded-full bg-[#7CC5BE]/25 text-[#068F8F] border border-[#7CC5BE]/40 tracking-wide">
                    3-Pack Bundle
                  </span>
                  <span className="text-[11px] font-sans font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 tracking-wide">
                    Save ₹{savings}
                  </span>
                </div>

                <h3 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-[#0f172a] leading-[1.05] m-0 font-sans">
                  THE 3-PAIR<br />COLLECTION.
                </h3>

                <p className="text-gray-500 text-sm sm:text-base leading-relaxed mt-4 mb-6 font-sans">
                  Three signature jacquard graphic crews engineered for the daily rotation. Stay-up arch compression, seamless toe construction, and high-density combed cotton.
                </p>

                {/* Minimal Feature Pills */}
                <div className="flex flex-wrap items-center gap-2 mb-8">
                  <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700">
                    Combed Cotton
                  </span>
                  <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700">
                    100-Wash Elastic
                  </span>
                  <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-gray-100 text-gray-700">
                    Magnetic Box Included
                  </span>
                </div>
              </div>

              {/* Price & CTA Button */}
              <div className="pt-6 border-t border-gray-100">
                <div className="flex items-baseline gap-3 mb-4">
                  <span className="text-3xl sm:text-4xl font-black text-[#0f172a] font-sans">
                    ₹{bundlePrice}
                  </span>
                  <span className="text-base text-gray-400 line-through font-sans">
                    ₹{originalPrice}
                  </span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Save ₹{savings}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAddBundle}
                    className={`flex-1 py-4 px-6 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-lg active:scale-98 cursor-pointer ${
                      added
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0f172a] hover:bg-[#068F8F] text-white hover:shadow-xl'
                    }`}
                  >
                    {added ? <Check size={18} strokeWidth={2.5} /> : <ShoppingCart size={17} />}
                    <span>{added ? 'Bundle Added to Bag!' : `Add All 3 Pairs to Bag • ₹${bundlePrice}`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBookmark}
                    className={`w-13 h-13 rounded-2xl border flex items-center justify-center transition-all ${
                      bookmarked
                        ? 'border-[#068F8F] bg-[#068F8F] text-white shadow-xs'
                        : 'border-gray-200 hover:border-black text-gray-600 hover:text-black bg-white shadow-xs'
                    }`}
                    aria-label={bookmarked ? 'Remove pack from wishlist' : 'Save pack to wishlist'}
                  >
                    <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} strokeWidth={2.2} />
                  </button>
                </div>

                <div className="flex items-center gap-5 text-xs text-gray-500 mt-4">
                  <span className="flex items-center gap-1.5">
                    <Truck size={14} className="text-[#068F8F]" />
                    Free Express Delivery
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Package size={14} className="text-[#068F8F]" />
                    Custom Gift Box
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: BIG, PROMINENT, CLEAN 3-SOCKS SHOWCASE */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-5">
                {trioSocks.map((sock) => (
                  <Link
                    key={sock.id}
                    to={`/product/${sock.slug}`}
                    className="group relative rounded-2xl bg-[#f8fafc] hover:bg-white border border-gray-200/90 hover:border-[#04161d] p-3 sm:p-5 flex flex-col items-center justify-between transition-all duration-300 hover:-translate-y-2 hover:shadow-xl no-underline"
                  >
                    {/* Top Pair Pill */}
                    <div className="w-full flex items-center justify-between mb-2">
                      <span className="text-[10px] sm:text-[11px] font-sans font-bold text-[#068F8F] bg-[#7CC5BE]/15 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Pair {sock.pairNumber}
                      </span>
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest hidden sm:inline">
                        In Box
                      </span>
                    </div>

                    {/* BIG Hero Product Image */}
                    <div className="w-full h-[220px] sm:h-[280px] md:h-[320px] flex items-center justify-center p-2 overflow-hidden my-1">
                      <img
                        src={sock.image}
                        alt={sock.name}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain group-hover:scale-110 transition-transform duration-500 ease-out drop-shadow-sm"
                      />
                    </div>

                    {/* Product Name & Sublabel */}
                    <div className="w-full text-center mt-2 pt-2 border-t border-gray-200/60">
                      <span className="block text-xs sm:text-sm font-extrabold text-[#0f172a] group-hover:text-[#068F8F] transition-colors truncate">
                        {sock.name}
                      </span>
                      <span className="block text-[10px] sm:text-[11px] text-gray-500 truncate mt-0.5">
                        {sock.sublabel}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
