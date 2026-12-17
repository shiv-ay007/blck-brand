import { Link } from 'react-router-dom';
import { Bookmark, ShoppingBag } from 'lucide-react';
import { formatINR } from '../../utils/currency.js';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const bookmarked = isWishlisted(product.id);

  const handleBookmark = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product, 'product');
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // addItem(product.id);
    addItem(product);
  };

  return (
    <article className="group flex flex-col w-full h-full select-none">
      {/* Card Media Container (Full-size edge-to-edge fit) */}
      <div className="relative w-full aspect-square rounded-2xl bg-white border border-gray-200/90 group-hover:border-[#7CC5BE] transition-all duration-300 shadow-sm group-hover:shadow-[0_12px_28px_rgba(6,143,143,0.12)] overflow-hidden">

        {/* Top-left: Low Stock Red Badge (only when stock <= 5) */}
        {typeof product.stock === 'number' && product.stock <= 5 && (
          <span className="absolute top-3 left-3 z-10 bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold tracking-wider px-2.5 py-0.5 rounded-full uppercase shadow-xs">
            {product.stock <= 0 ? 'Out of Stock' : `Limited Stock · ${product.stock}`}
          </span>
        )}

        {/* Top-right: Bookmark / Wishlist button */}
        <button
          type="button"
          onClick={handleBookmark}
          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${bookmarked
            ? 'bg-[#068F8F] text-white shadow-sm scale-105'
            : 'bg-gray-100/80 hover:bg-white text-gray-600 hover:text-black shadow-xs hover:scale-105'
            }`}
          aria-label={bookmarked ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} strokeWidth={2.2} />
        </button>

        {/* Product Image Link */}
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={`${product.name} — BLCK Premium Streetwear Socks`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain object-center scale-[1.07] group-hover:scale-[1.13] transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Quick Add To Bag Button (Slides up smoothly on hover) */}
        <div className="absolute inset-x-3 bottom-3 z-20 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full bg-[#0f172a] hover:bg-[#068F8F] text-white text-xs font-bold tracking-wider py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-colors uppercase active:scale-98"
          >
            <ShoppingBag size={14} strokeWidth={2.2} />
            <span>Add to Bag • {formatINR(product.samplePrice)}</span>
          </button>
        </div>
      </div>

      {/* Card Details Below Image */}
      <div className="pt-3.5 pb-2 flex flex-col justify-between flex-1 text-left">
        <div>
          {/* Commented out category label per user request
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 font-sans truncate">
            {product.category || 'Graphic Crew Edition'}
          </div>
          */}

          {/* Product Title */}
          <Link
            to={`/product/${product.slug}`}
            className="block text-sm sm:text-base font-extrabold tracking-tight text-[#0f172a] hover:text-[#068F8F] transition-colors truncate mt-0.5 leading-snug"
          >
            {product.name}
          </Link>

          {/* SubName / Subtitle (Black visible text on teal bg) */}
          <div className="text-xs text-black/85 font-medium font-sans mt-0.5 truncate">
            {product.subName || product.color || 'Signature Combed Cotton'}
          </div>
        </div>

        {/* Price Row */}
        <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-black/15">
          <span className="text-sm sm:text-base font-extrabold text-[#0f172a] font-sans">
            {formatINR(product.samplePrice)}
          </span>
          {product.compareAt > product.samplePrice && (
            <span className="text-xs text-[#04161d]/75 font-semibold line-through font-sans">
              {formatINR(product.compareAt)}
            </span>
          )}
          {product.compareAt > product.samplePrice && (
            <span className="text-[10px] font-bold text-[#04161d] bg-white/85 px-1.5 py-0.5 rounded ml-auto">
              SAVE {formatINR(product.compareAt - product.samplePrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
