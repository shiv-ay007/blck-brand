import { Check, ArrowRight, PackageCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currency.js';

export default function ConfirmationSection() {
  let order = null;
  try {
    order = JSON.parse(sessionStorage.getItem('blck_demo_last_order') || 'null');
  } catch {
    order = null;
  }

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[104px] sm:pt-[118px] pb-24 min-h-[70vh] flex items-center justify-center">
      <div className="max-w-[720px] mx-auto rounded-3xl bg-white border border-[#e5e5e0] shadow-sm p-8 sm:p-12 text-center w-full">
        <div className="w-20 h-20 bg-[#041a20] text-[#7CC5BE] rounded-full grid place-items-center mx-auto mb-6 shadow-md">
          <Check size={36} strokeWidth={2.6} />
        </div>
        <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F]">
          BLCK / VERIFIED PREPAID ORDER
        </span>
        <h1 className="whitespace-pre-line font-serif text-[clamp(36px,6vw,64px)] font-bold leading-[0.98] text-[#112340] my-4 tracking-tight">
          {order ? 'ORDER\nCONFIRMED.' : 'NO RECENT\nORDER FOUND.'}
        </h1>
        {order ? (
          <>
            <p className="leading-[1.8] text-gray-500 text-sm sm:text-[15px] max-w-[520px] mx-auto">
              Thank you, <strong className="text-[#112340]">{order.name}</strong>. Your prepaid order
              {order.city ? ` for ${order.city}${order.state ? `, ${order.state}` : ''} (${order.pincode})` : ''}{' '}
              is confirmed via{' '}
              <strong className="text-[#068F8F]">{order.paymentMethod || 'Razorpay Prepaid'}</strong>. Once our studio dispatches it with Delhivery, your live AWB tracking code will appear in your Profile.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#ecece6] py-6 my-8">
              <div className="flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.08em] text-gray-400 uppercase">
                <span>ORDER NO.</span>
                <strong className="text-xs text-[#112340] font-bold">{order.id}</strong>
              </div>
              <div className="flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.08em] text-gray-400 uppercase">
                <span>ITEMS · WEIGHT</span>
                <strong className="text-xs text-[#112340] font-bold">
                  {order.count} · {order.totalWeightGrams || 100}g
                </strong>
              </div>
              <div className="flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.08em] text-gray-400 uppercase">
                <span>PAYMENT ID</span>
                <strong className="text-xs text-[#112340] font-bold truncate">
                  {order.razorpayPaymentId || 'Verified'}
                </strong>
              </div>
              <div className="flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.08em] text-gray-400 uppercase">
                <span>TOTAL PAID</span>
                <strong className="text-xs text-[#068F8F] font-bold">{formatINR(order.subtotal)}</strong>
                {order.shippingFee > 0 && (
                  <span className="text-[10px] text-gray-500 font-semibold">
                    Incl. Shipping {formatINR(order.shippingFee)}
                  </span>
                )}
                {order.discountAmount > 0 && (
                  <span className="text-[10px] text-emerald-600 font-bold">
                    {order.discountCode}: -{formatINR(order.discountAmount)}
                  </span>
                )}
              </div>
            </div>
          </>
        ) : (
          <p className="leading-[1.8] text-gray-500 text-sm sm:text-[15px] mb-8">
            Start with any sock in the shop to see your checkout summary here.
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
          {order && (
            <Link
              to="/profile"
              className="h-[52px] w-full sm:w-auto rounded-xl inline-flex items-center justify-center gap-3 px-7 transition-all duration-200 font-mono text-xs font-bold tracking-[0.08em] uppercase bg-[#068F8F] hover:bg-[#041a20] text-white no-underline shadow-sm"
            >
              <PackageCheck size={17} className="text-white" />
              <span className="text-white">TRACK IN MY PROFILE</span>
            </Link>
          )}
          <Link
            to="/shop"
            className="h-[52px] w-full sm:w-auto rounded-xl inline-flex items-center justify-center gap-3 px-7 transition-all duration-200 font-mono text-xs font-bold tracking-[0.08em] uppercase bg-[#041a20] hover:bg-[#068F8F] text-white no-underline shadow-sm"
          >
            <span className="text-white">CONTINUE SHOPPING</span>
            <ArrowRight size={17} className="text-white" />
          </Link>
        </div>
      </div>
    </section>
  );
}
