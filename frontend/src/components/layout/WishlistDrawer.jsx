import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, ShoppingBag, Trash2, X } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatINR } from '../../utils/currency.js';

const SIZES = ['S', 'M', 'L'];

export default function WishlistDrawer() {
  const {
    wishlistDrawerOpen,
    setWishlistDrawerOpen,
    wishlistItems,
    wishlistCount,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  const { addItem, addItems } = useCart();
  const [selectedSizes, setSelectedSizes] = useState({});

  useEffect(() => {
    if (!wishlistDrawerOpen) return undefined;
    const onEscape = (event) => {
      if (event.key === 'Escape') setWishlistDrawerOpen(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [wishlistDrawerOpen, setWishlistDrawerOpen]);

  if (!wishlistDrawerOpen) return null;

  const getSize = (id) => selectedSizes[id] || 'M';

  const handleMoveProductToBag = (product) => {
    const size = getSize(product.id);
    addItem(product.id, size, 1);
    removeFromWishlist(product.id);
  };

  const handleMoveComboToBag = (combo) => {
    const itemsToAdd = combo.socks.map((s) => ({
      id: s.id,
      size: 'M',
      qty: 1,
    }));
    addItems(itemsToAdd, `${combo.name} (${combo.socks.length} Socks)`);
    removeFromWishlist(combo.id);
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200 select-none"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setWishlistDrawerOpen(false);
      }}
    >
      <aside
        className="w-full max-w-[480px] h-full bg-[#f7f7f4] text-[#111] flex flex-col justify-between shadow-2xl overflow-hidden font-sans border-l border-gray-200"
        role="dialog"
        aria-label="Saved wishlist"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 md:p-7 border-b border-[#deded8] flex items-center justify-between bg-white/80 backdrop-blur-sm">
          <div>
            <span className="block text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-neutral-500">
              SAVED FOR LATER
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#112340] font-serif m-0 mt-0.5">
              YOUR WISHLIST <span className="text-[#068F8F]">({wishlistCount})</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {wishlistCount > 0 && (
              <button
                type="button"
                onClick={clearWishlist}
                className="text-[11px] font-mono font-bold uppercase tracking-wider text-gray-500 hover:text-red-600 px-2 py-1 transition-colors cursor-pointer bg-transparent border-0"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="w-9 h-9 rounded-full border border-gray-300 hover:border-black flex items-center justify-center transition-colors bg-white text-black cursor-pointer shadow-xs active:scale-95"
              onClick={() => setWishlistDrawerOpen(false)}
              aria-label="Close wishlist"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Saved Items List */}
        {wishlistItems.length ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-3.5">
            {wishlistItems.map((entry) => {
              if (entry.type === 'combo') {
                const combo = entry.data;
                return (
                  <div
                    key={combo.id}
                    className="rounded-2xl bg-white border border-[#e5e5e0] p-4 flex flex-col gap-3 shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-20 h-20 rounded-xl bg-[#f7f7f4] border border-[#ecece6] p-1.5 grid grid-cols-3 gap-0.5 items-center shrink-0">
                        {combo.socks.slice(0, 3).map((s) => (
                          <img
                            key={s.id}
                            src={s.image}
                            alt={s.name}
                            className="max-h-full max-w-full object-contain mx-auto"
                          />
                        ))}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-[#068F8F]">
                          {combo.packLabel || '3-Pack Combo'}
                        </span>
                        <h3 className="font-serif text-sm font-bold text-[#112340] truncate m-0 mt-0.5">
                          {combo.name}
                        </h3>
                        <p className="text-xs font-mono font-bold text-[#112340] mt-1 mb-0">
                          {formatINR(combo.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(combo.id)}
                        aria-label={`Remove ${combo.name}`}
                        className="w-8 h-8 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-600 grid place-items-center transition-colors cursor-pointer bg-transparent border-0 shrink-0"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMoveComboToBag(combo)}
                      className="w-full h-10 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer border-0"
                    >
                      <ShoppingBag size={14} />
                      <span>MOVE COMBO TO BAG</span>
                    </button>
                  </div>
                );
              }

              const product = entry.data;
              const chosenSize = getSize(product.id);

              return (
                <div
                  key={product.id}
                  className="rounded-2xl bg-white border border-[#e5e5e0] p-3.5 sm:p-4 flex flex-col gap-3 shadow-2xs"
                >
                  <div className="flex items-center gap-3.5">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={() => setWishlistDrawerOpen(false)}
                      className="w-20 h-20 rounded-xl bg-[#f7f7f4] border border-[#ecece6] p-2 flex items-center justify-center shrink-0"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400 truncate">
                        {product.category}
                      </span>
                      <Link
                        to={`/product/${product.slug}`}
                        onClick={() => setWishlistDrawerOpen(false)}
                        className="block font-serif text-sm font-bold text-[#112340] hover:text-[#068F8F] transition-colors truncate mt-0.5 no-underline"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs font-mono font-bold text-[#112340] mt-1 mb-0">
                        {formatINR(product.samplePrice)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="w-8 h-8 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-600 grid place-items-center transition-colors cursor-pointer bg-transparent border-0 shrink-0"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* Quick Size Picker + Move to Bag */}
                  <div className="flex items-center gap-2.5 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                      {SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [product.id]: sz }))
                          }
                          className={`w-8 h-9 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                            chosenSize === sz
                              ? 'bg-[#041a20] text-white border-[#041a20]'
                              : 'bg-[#f7f7f4] text-[#112340] border-[#deded8] hover:border-[#068F8F]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleMoveProductToBag(product)}
                      className="flex-1 h-9 rounded-lg bg-[#041a20] hover:bg-[#068F8F] text-white font-mono font-bold text-[11px] tracking-wider uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-0"
                    >
                      <ShoppingBag size={13} />
                      <span>MOVE TO BAG</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white border border-[#deded8] flex items-center justify-center text-[#068F8F]">
              <Bookmark size={26} strokeWidth={1.8} />
            </div>
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-[#112340] uppercase m-0">
                YOUR WISHLIST IS EMPTY.
              </p>
              <p className="text-xs text-gray-500 mt-1.5 mb-0">
                Tap the bookmark icon on any sock or combo to save it here.
              </p>
            </div>
            <Link
              to="/shop"
              onClick={() => setWishlistDrawerOpen(false)}
              className="mt-2 inline-flex items-center gap-3 px-6 py-3.5 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono font-bold text-xs uppercase tracking-wider transition-all no-underline shadow-md"
            >
              <span className="text-white">EXPLORE SHOP</span>
              <ArrowRight size={15} className="text-white" />
            </Link>
          </div>
        )}

        {/* Footer */}
        {wishlistItems.length > 0 && (
          <div className="p-5 sm:p-6 border-t border-[#deded8] bg-white">
            <Link
              to="/shop"
              onClick={() => setWishlistDrawerOpen(false)}
              className="w-full min-h-[48px] bg-[#041a20] hover:bg-[#068F8F] text-white rounded-xl font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-between px-6 transition-all duration-200 no-underline shadow-sm"
            >
              <span className="text-white">CONTINUE BROWSING</span>
              <ArrowRight size={16} className="text-white" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
