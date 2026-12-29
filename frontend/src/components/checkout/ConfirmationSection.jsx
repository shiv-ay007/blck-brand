import { useEffect } from 'react';
import { Check, ArrowRight, Loader2, PackageCheck } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { useGetPublicOrderSummaryQuery } from '../../store/api/orderApi.js';
import { formatINR } from '../../utils/currency.js';
import { trackPurchase } from '../../utils/metaPixel.js';

export default function ConfirmationSection() {
  const { orderNumber: paramOrderNumber } = useParams();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const routeOrderNumber = (paramOrderNumber || searchParams.get('order') || '').trim();

  const { data: remoteSummaryRes, isLoading: isFetchingRemote } =
    useGetPublicOrderSummaryQuery(routeOrderNumber, {
      skip: !routeOrderNumber,
    });

  let localOrder = null;
  try {
    localOrder = JSON.parse(sessionStorage.getItem('blck_demo_last_order') || 'null');
  } catch {
    localOrder = null;
  }

  const order = remoteSummaryRes?.data || localOrder;

  useEffect(() => {
    const remoteOrder = remoteSummaryRes?.data;
    if (!remoteOrder?.id) return;

    sessionStorage.setItem('blck_demo_last_order', JSON.stringify(remoteOrder));

    const trackedKey = `blck_purchase_tracked_${remoteOrder.id}`;
    if (!sessionStorage.getItem(trackedKey)) {
      sessionStorage.setItem(trackedKey, '1');
      trackPurchase({
        orderId: remoteOrder.id,
        items: remoteOrder.items || [],
        total: remoteOrder.subtotal || 0,
      });
      clearCart();
    }
  }, [remoteSummaryRes, clearCart]);

  const isCod =
    String(order?.paymentStatus || '').toUpperCase() === 'COD' ||
    String(order?.paymentMethod || '').toUpperCase() === 'COD';

  if (routeOrderNumber && isFetchingRemote && !order) {
    return (
      <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[104px] sm:pt-[118px] pb-24 min-h-[70vh] flex items-center justify-center">
        <div className="max-w-[720px] mx-auto rounded-3xl bg-white border border-[#e5e5e0] shadow-sm p-8 sm:p-12 text-center w-full">
          <div className="w-20 h-20 bg-[#041a20] text-[#7CC5BE] rounded-full grid place-items-center mx-auto mb-6 shadow-md">
            <Loader2 size={34} className="animate-spin" />
          </div>
          <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F]">
            BLCK / LOADING ORDER SUMMARY
          </span>
          <h1 className="font-serif text-[clamp(32px,5vw,52px)] font-bold leading-[1.02] text-[#112340] my-4 tracking-tight">
            CONFIRMING ORDER {routeOrderNumber}...
          </h1>
        </div>
      </section>
    );
  }

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[104px] sm:pt-[118px] pb-24 min-h-[70vh] flex items-center justify-center">
      <div className="max-w-[720px] mx-auto rounded-3xl bg-white border border-[#e5e5e0] shadow-sm p-8 sm:p-12 text-center w-full">
        <div className="w-20 h-20 bg-[#041a20] text-[#7CC5BE] rounded-full grid place-items-center mx-auto mb-6 shadow-md">
          <Check size={36} strokeWidth={2.6} />
        </div>
        <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F]">
          {isCod ? 'BLCK / CONFIRMED COD ORDER' : 'BLCK / VERIFIED PREPAID ORDER'}
        </span>
        <h1 className="whitespace-pre-line font-serif text-[clamp(36px,6vw,64px)] font-bold leading-[0.98] text-[#112340] my-4 tracking-tight">
          {order ? 'ORDER\nCONFIRMED.' : 'NO RECENT\nORDER FOUND.'}
        </h1>
        {order ? (
          <>
            <p className="leading-[1.8] text-gray-500 text-sm sm:text-[15px] max-w-[520px] mx-auto">
              Thank you, <strong className="text-[#112340]">{order.name}</strong>. Your{' '}
              {isCod ? 'Cash on Delivery' : 'prepaid'} order
              {order.city ? ` for ${order.city}${order.state ? `, ${order.state}` : ''} (${order.pincode})` : ''}{' '}
              is confirmed via{' '}
              <strong className="text-[#068F8F]">
                {order.paymentMethod || (isCod ? 'Cash on Delivery (COD)' : 'Razorpay Prepaid')}
              </strong>
              . Once our studio dispatches it with Delhivery, your live AWB tracking code will appear in your Profile.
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
                <span>PAYMENT</span>
                <strong className="text-xs text-[#112340] font-bold truncate">
                  {order.razorpayPaymentId || (isCod ? 'COD' : 'Verified')}
                </strong>
              </div>
              <div className="flex flex-col gap-1.5 font-mono text-[10px] tracking-[0.08em] text-gray-400 uppercase">
                <span>{isCod ? 'PAY ON DELIVERY' : 'TOTAL PAID'}</span>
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
