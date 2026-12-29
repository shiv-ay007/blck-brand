import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Minus, Plus, X } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import {
  useCreateShopfloSessionMutation,
  useGetCheckoutModeQuery,
} from '../../store/api/orderApi.js';
import { formatINR } from '../../utils/currency.js';
import { launchShopfloCheckout } from '../../utils/shopfloCheckout.js';
import SelectedSocksChips from '../cart/SelectedSocksChips.jsx';

export default function CartDrawer() {
  const {
    drawerOpen,
    setDrawerOpen,
    lines,
    itemCount,
    subtotal,
    appliedCoupon,
    couponEligible,
    finalTotal,
    updateQty,
    removeItem,
  } = useCart();
  const { data: checkoutModeRes } = useGetCheckoutModeQuery();
  const [createShopfloSession] = useCreateShopfloSessionMutation();
  const [isLaunchingCheckout, setIsLaunchingCheckout] = useState(false);
  const shopfloEnabled = Boolean(checkoutModeRes?.data?.shopfloEnabled);

  const handleDrawerCheckout = async () => {
    if (!lines.length || isLaunchingCheckout) return;
    setIsLaunchingCheckout(true);
    try {
      await launchShopfloCheckout({
        lines,
        couponCode: couponEligible ? appliedCoupon?.code : '',
        createShopfloSession,
        backUrl: `${window.location.origin}/cart`,
        total: finalTotal ?? subtotal,
        itemCount,
      });
    } finally {
      setIsLaunchingCheckout(false);
    }
  };

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onEscape = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200 select-none"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setDrawerOpen(false);
      }}
    >
      <aside
        className="w-full max-w-[480px] h-full bg-[#f7f7f4] text-[#111] flex flex-col justify-between shadow-2xl overflow-hidden font-sans border-l border-gray-200"
        role="dialog"
        aria-label="Shopping bag"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 md:p-7 border-b border-[#deded8] flex items-center justify-between bg-white/70 backdrop-blur-sm">
          <div>
            <span className="block text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-neutral-500">
              THE GOOD STUFF
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#112340] font-serif m-0 mt-0.5">
              YOUR BAG <span className="text-[#068F8F]">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            className="w-9 h-9 rounded-full border border-gray-300 hover:border-black flex items-center justify-center transition-colors bg-white text-black cursor-pointer shadow-xs active:scale-95"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close bag"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items List */}
        {lines.length ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 md:p-7 flex flex-col gap-4 divide-y divide-gray-200/80">
            {lines.map((line) => {
              const rowCustomKey = line.customKey || line.product?.customKey || '';
              const itemHref = line.product.detailPath || `/product/${line.product.slug}`;
              return (
              <div key={`${line.id}-${line.size}-${rowCustomKey}`} className="flex gap-4 pt-4 first:pt-0">
                <img
                  src={line.product.image}
                  alt={line.product.name}
                  className="w-20 h-20 rounded-xl bg-white border border-gray-200 object-contain p-2 flex-shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      to={itemHref}
                      onClick={() => setDrawerOpen(false)}
                      className="text-sm font-bold text-[#0f172a] hover:text-[#068F8F] transition-colors truncate block no-underline"
                    >
                      {line.product.name}
                    </Link>
                    <small className="text-xs text-gray-500 block mt-0.5 font-mono">
                      {line.size} / {formatINR(line.product.samplePrice)}
                    </small>
                    {Array.isArray(line.product.selectedSocks) &&
                    line.product.selectedSocks.length > 0 ? (
                      <SelectedSocksChips socks={line.product.selectedSocks} compact />
                    ) : (
                      line.product.customSelectionText && (
                        <small className="text-[11px] text-[#068F8F] font-semibold block mt-1 leading-snug">
                          Picks: {line.product.customSelectionText}
                        </small>
                      )
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-1">
                    <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white shadow-2xs">
                      <button
                        type="button"
                        onClick={() => updateQty(line.id, line.size, line.qty - 1, rowCustomKey)}
                        className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors border-none cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-8 text-center text-xs font-bold font-mono text-gray-900">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(line.id, line.size, line.qty + 1, rowCustomKey)}
                        className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-colors border-none cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="text-[11px] text-red-500 hover:text-red-700 font-medium underline border-none bg-transparent cursor-pointer p-0"
                      onClick={() => removeItem(line.id, line.size, rowCustomKey)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
            <img src="/assets/blck-monogram.png" alt="" className="w-16 h-16 opacity-40 object-contain" />
            <p className="font-mono text-xs font-bold tracking-wider text-gray-500 uppercase m-0">
              NOTHING IN THE BAG. YET.
            </p>
            <Link
              to="/shop"
              onClick={() => setDrawerOpen(false)}
              className="mt-2 inline-flex items-center gap-3 px-6 py-3.5 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono font-bold text-xs uppercase tracking-wider transition-all no-underline shadow-md"
            >
              <span className="text-white">SHOP THE DROP</span>
              <ArrowRight size={15} className="text-white" />
            </Link>
          </div>
        )}

        {/* Footer */}
        {lines.length > 0 && (
          <div className="p-5 sm:p-6 md:p-7 border-t border-[#deded8] bg-white flex flex-col gap-3 shadow-sm">
            <div className="flex justify-between items-center text-sm font-bold tracking-wider">
              <span className="font-mono text-xs text-gray-500 uppercase">SUBTOTAL</span>
              <strong className="text-lg font-black text-[#0f172a]">{formatINR(subtotal)}</strong>
            </div>
            <p className="text-[11px] font-mono text-gray-500 m-0">
              Inclusive of all taxes · Free Pan-India delivery
            </p>
            {shopfloEnabled ? (
              <button
                type="button"
                onClick={handleDrawerCheckout}
                disabled={isLaunchingCheckout}
                className="w-full min-h-[50px] bg-[#041a20] hover:bg-[#068F8F] disabled:opacity-60 text-white rounded-xl font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-between px-6 transition-all duration-200 shadow-md cursor-pointer mt-1 border-0"
              >
                <span className="text-white inline-flex items-center gap-2">
                  {isLaunchingCheckout && <Loader2 size={15} className="animate-spin" />}
                  {isLaunchingCheckout ? 'OPENING CHECKOUT...' : 'GO TO CHECKOUT'}
                </span>
                <ArrowRight size={16} className="text-white" />
              </button>
            ) : (
              <Link
                to="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="w-full min-h-[50px] bg-[#041a20] hover:bg-[#068F8F] text-white rounded-xl font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-between px-6 transition-all duration-200 no-underline shadow-md cursor-pointer mt-1"
              >
                <span className="text-white">GO TO CHECKOUT</span>
                <ArrowRight size={16} className="text-white" />
              </Link>
            )}
            <Link
              to="/cart"
              onClick={() => setDrawerOpen(false)}
              className="text-center text-xs font-mono font-bold uppercase tracking-wider text-[#112340] hover:text-[#068F8F] border border-[#deded8] hover:border-[#068F8F] rounded-xl py-3 transition-colors no-underline"
            >
              VIEW BAG
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
