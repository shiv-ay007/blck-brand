import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import {
  useCreateShopfloSessionMutation,
  useGetCheckoutModeQuery,
  useValidateCouponMutation,
} from '../../store/api/orderApi.js';
import { formatINR } from '../../utils/currency.js';
import { launchShopfloCheckout } from '../../utils/shopfloCheckout.js';
import { showSweetToast } from '../../utils/sweetToast.jsx';
import SelectedSocksChips from './SelectedSocksChips.jsx';

export default function CartDetailsSection() {
  const {
    lines,
    itemCount,
    subtotal,
    appliedCoupon,
    setAppliedCoupon,
    clearCoupon,
    couponEligible,
    couponShortfall,
    discountAmount,
    finalTotal,
    updateQty,
    removeItem,
  } = useCart();
  const { data: checkoutModeRes } = useGetCheckoutModeQuery();
  const [createShopfloSession] = useCreateShopfloSessionMutation();
  const [isLaunchingCheckout, setIsLaunchingCheckout] = useState(false);
  const shopfloEnabled = Boolean(checkoutModeRes?.data?.shopfloEnabled);

  const handleCartCheckout = async () => {
    if (!lines.length || isLaunchingCheckout) return;
    setIsLaunchingCheckout(true);
    try {
      await launchShopfloCheckout({
        lines,
        couponCode: couponEligible ? appliedCoupon?.code : '',
        createShopfloSession,
        backUrl: `${window.location.origin}/cart`,
        total: finalTotal,
        itemCount,
      });
    } finally {
      setIsLaunchingCheckout(false);
    }
  };

  const [validateCoupon, { isLoading: isValidatingCoupon }] = useValidateCouponMutation();
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [couponError, setCouponError] = useState('');

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponError('Please enter a promo code');
      return;
    }
    setCouponError('');
    try {
      const res = await validateCoupon({ code: clean, subtotal }).unwrap();
      setAppliedCoupon(res.data);
      setCouponInput(res.data.code);
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: res.data.code,
        title: `Saved ${formatINR(res.data.discountAmount)}!`,
        subtitle: 'Coupon applied to your order total',
        variant: 'cart',
      });
    } catch (err) {
      clearCoupon();
      setCouponError(err?.data?.message || 'Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    clearCoupon();
    setCouponInput('');
    setCouponError('');
  };

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[104px] sm:pt-[118px] pb-24 min-h-[70vh]">
      {/* Page Header */}
      <div className="pb-6 sm:pb-8 border-b border-[#deded8] mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F] mb-2">
            WHAT YOU PICKED
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold leading-none tracking-tight text-[#112340] m-0">
            YOUR BAG{' '}
            <span className="text-2xl sm:text-3xl text-[#068F8F] font-mono font-bold align-middle">
              ({itemCount})
            </span>
          </h1>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#112340] hover:text-[#068F8F] transition-colors"
        >
          <ArrowLeft size={14} /> CONTINUE SHOPPING
        </Link>
      </div>

      {lines.length ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Items List */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {lines.map((line) => (
              <div
                className="rounded-2xl bg-white border border-[#e5e5e0] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 shadow-2xs hover:border-[#7CC5BE] transition-colors"
                key={`${line.id}-${line.size}-${line.customKey || line.product?.customKey || ''}`}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <Link
                    to={line.product.detailPath || `/product/${line.product.slug}`}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-[#f7f7f4] border border-[#ecece6] p-2.5 flex items-center justify-center shrink-0 overflow-hidden"
                  >
                    <img
                      src={line.product.image}
                      alt={line.product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                      {line.product.category}
                    </span>
                    <Link
                      to={line.product.detailPath || `/product/${line.product.slug}`}
                      className="block font-serif text-lg sm:text-xl font-bold tracking-tight text-[#112340] hover:text-[#068F8F] transition-colors truncate mt-0.5"
                    >
                      {line.product.name}
                    </Link>
                    <p className="text-xs font-mono text-gray-500 mt-1 mb-0">
                      Size: <strong className="text-[#112340]">{line.size}</strong> · {formatINR(line.product.samplePrice)} each
                    </p>
                    {Array.isArray(line.product.selectedSocks) &&
                    line.product.selectedSocks.length > 0 ? (
                      <SelectedSocksChips socks={line.product.selectedSocks} />
                    ) : (
                      line.product.customSelectionText && (
                        <p className="text-xs font-semibold text-[#068F8F] mt-1 mb-0">
                          Custom 3-Pair Picks: {line.product.customSelectionText}
                        </p>
                      )
                    )}
                  </div>
                </div>

                {/* Controls + Line Total */}
                <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                  <div className="inline-flex items-center border border-[#d6d6d0] rounded-xl h-10 bg-[#f7f7f4] px-1">
                    <button
                      type="button"
                      className="w-8 h-full grid place-items-center text-[#112340] hover:text-[#068F8F] transition-colors cursor-pointer bg-transparent border-0"
                      onClick={() =>
                        updateQty(
                          line.id,
                          line.size,
                          line.qty - 1,
                          line.customKey || line.product?.customKey || ''
                        )
                      }
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="min-w-[28px] text-center text-xs font-mono font-bold text-[#112340]">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      className="w-8 h-full grid place-items-center text-[#112340] hover:text-[#068F8F] transition-colors cursor-pointer bg-transparent border-0"
                      onClick={() =>
                        updateQty(
                          line.id,
                          line.size,
                          line.qty + 1,
                          line.customKey || line.product?.customKey || ''
                        )
                      }
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <strong className="font-sans text-base sm:text-lg font-extrabold text-[#112340] min-w-[68px] text-right">
                      {formatINR(line.product.samplePrice * line.qty)}
                    </strong>
                    <button
                      type="button"
                      className="w-8 h-8 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors grid place-items-center cursor-pointer bg-transparent border-0"
                      onClick={() =>
                        removeItem(
                          line.id,
                          line.size,
                          line.customKey || line.product?.customKey || ''
                        )
                      }
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-4 rounded-2xl bg-white border border-[#e5e5e0] shadow-sm p-6 sm:p-7 lg:sticky lg:top-[110px]">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#112340] mb-6 pb-4 border-b border-[#ecece6]">
              ORDER SUMMARY
            </h2>

            {/* Promo / Coupon Code Input */}
            <div className="mb-5 pb-5 border-b border-[#ecece6]">
              <label className="block text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#112340] mb-2">
                Promo / Discount Code
              </label>
              {appliedCoupon ? (
                <div
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-mono ${
                    couponEligible
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <Tag size={13} />
                    {couponEligible
                      ? `${appliedCoupon.code} (-${formatINR(discountAmount)})`
                      : `${appliedCoupon.code} (Add ${formatINR(couponShortfall)} more)`}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-current hover:text-rose-600 p-0.5 cursor-pointer"
                    aria-label="Remove coupon"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex items-stretch gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    placeholder="ENTER PROMO CODE"
                    className="flex-1 min-w-0 h-10 px-3.5 rounded-xl bg-[#f7f7f4] border border-[#deded8] focus:border-[#068F8F] text-xs font-mono uppercase text-[#112340] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isValidatingCoupon}
                    className="h-10 px-4 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    {isValidatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponError && (
                <p className="text-[11px] text-red-600 font-mono mt-1.5 mb-0 flex items-center gap-1">
                  <AlertCircle size={12} /> {couponError}
                </p>
              )}
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">SUBTOTAL ({itemCount} ITEMS)</span>
                <strong className="text-sm font-sans font-extrabold">{formatINR(subtotal)}</strong>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600">
                  <span className="font-bold uppercase tracking-wider">
                    DISCOUNT ({appliedCoupon?.code})
                  </span>
                  <strong className="text-sm font-sans font-extrabold">
                    -{formatINR(discountAmount)}
                  </strong>
                </div>
              )}
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">DELIVERY</span>
                <span className="font-bold text-[#068F8F]">FREE PAN-INDIA</span>
              </div>
            </div>

            <div className="my-6 py-4 border-y border-[#ecece6] flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#112340]">
                ORDER TOTAL
              </span>
              <strong className="font-sans text-xl font-black text-[#112340]">
                {formatINR(finalTotal)}
              </strong>
            </div>

            {shopfloEnabled ? (
              <button
                type="button"
                onClick={handleCartCheckout}
                disabled={isLaunchingCheckout}
                className="h-[52px] w-full rounded-xl inline-flex justify-between items-center px-6 transition-all duration-200 font-mono text-xs font-bold tracking-[0.08em] uppercase whitespace-nowrap bg-[#041a20] hover:bg-[#068F8F] disabled:opacity-60 text-white shadow-sm hover:shadow-md border-0 cursor-pointer"
              >
                <span className="text-white inline-flex items-center gap-2">
                  {isLaunchingCheckout && <Loader2 size={16} className="animate-spin" />}
                  {isLaunchingCheckout ? 'OPENING SMART CHECKOUT...' : 'CONTINUE TO CHECKOUT'}
                </span>
                <ArrowRight size={17} className="text-white" />
              </button>
            ) : (
              <Link
                className="h-[52px] w-full rounded-xl inline-flex justify-between items-center px-6 transition-all duration-200 font-mono text-xs font-bold tracking-[0.08em] uppercase whitespace-nowrap bg-[#041a20] hover:bg-[#068F8F] text-white shadow-sm hover:shadow-md no-underline"
                to="/checkout"
              >
                <span className="text-white">CONTINUE TO CHECKOUT</span>
                <ArrowRight size={17} className="text-white" />
              </Link>
            )}

            <div className="mt-5 pt-5 border-t border-[#ecece6] grid grid-cols-1 gap-2.5 text-[11px] font-mono text-gray-500">
              <div className="flex items-center gap-2">
                <Truck size={14} className="text-[#068F8F] shrink-0" />
                <span>Same day dispatch across India</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw size={14} className="text-[#068F8F] shrink-0" />
                <span>7-day easy returns &amp; exchanges</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className="text-[#068F8F] shrink-0" />
                <span>100% Secure Razorpay Prepaid Checkout</span>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#e5e5e0] py-16 sm:py-24 px-6 flex flex-col items-center text-center">
          <h2 className="font-serif text-[clamp(34px,5vw,60px)] text-[#112340] tracking-tight mt-0 mb-3 font-bold">
            YOUR BAG IS EMPTY.
          </h2>
          <p className="text-gray-500 mb-7 text-sm">
            There is always room for something different.
          </p>
          <Link
            className="h-[52px] rounded-xl inline-flex items-center gap-4 px-7 transition-all duration-200 font-mono text-xs font-bold tracking-[0.08em] uppercase bg-[#041a20] hover:bg-[#068F8F] text-white shadow-sm no-underline"
            to="/shop"
          >
            <span className="text-white">SHOP THE DROP</span>
            <ArrowRight size={17} className="text-white" />
          </Link>
        </div>
      )}
    </section>
  );
}
