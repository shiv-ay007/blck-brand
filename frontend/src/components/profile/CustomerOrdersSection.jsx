import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Copy,
  History,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useGetMyOrdersQuery, useTrackMyOrderMutation } from '../../store/api/orderApi.js';
import {
  useCreateReturnRequestMutation,
  useGetMyReturnsQuery,
  useTrackMyReturnMutation,
} from '../../store/api/returnApi.js';
import { formatINR } from '../../utils/currency.js';
import SelectedSocksChips from '../cart/SelectedSocksChips.jsx';

const DELIVERY_STEPS = ['Confirmed', 'Shipped', 'In Transit', 'Out for Delivery', 'Delivered'];
const ACTIVE_STATUSES = new Set(['Confirmed', 'Processing', 'Shipped', 'In Transit', 'Out for Delivery']);

function getStepIndex(orderStatus) {
  if (orderStatus === 'Processing') return 0;
  const idx = DELIVERY_STEPS.indexOf(orderStatus);
  return idx >= 0 ? idx : 0;
}

function getStatusPillClasses(status) {
  switch (status) {
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Out for Delivery':
    case 'In Transit':
    case 'Shipped':
      return 'bg-[#7CC5BE]/20 text-[#041a20] border-[#068F8F]/40';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200';
  }
}

export default function CustomerOrdersSection({ mode = 'active' }) {
  const { data: ordersRes, isLoading, isError, refetch } = useGetMyOrdersQuery(undefined, {
    pollingInterval: 30000,
  });
  const { data: returnsRes } = useGetMyReturnsQuery(undefined, { pollingInterval: 30000 });
  const [trackMyOrder] = useTrackMyOrderMutation();
  const [createReturnRequest, { isLoading: isSubmittingReturn }] = useCreateReturnRequestMutation();
  const [trackMyReturn] = useTrackMyReturnMutation();

  const [searchQuery, setSearchQuery] = useState('');
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const [expandedTimelineIds, setExpandedTimelineIds] = useState({});
  const [returnFormOrderId, setReturnFormOrderId] = useState(null);
  const [returnDraft, setReturnDraft] = useState({ itemKey: '', qty: 1, reason: '' });
  const [trackingReturnId, setTrackingReturnId] = useState(null);

  const allOrders = ordersRes?.data || [];
  const returnRequests = returnsRes?.data || [];

  const { activeOrders, pastOrders } = useMemo(() => {
    const active = [];
    const past = [];
    allOrders.forEach((order) => {
      if (ACTIVE_STATUSES.has(order.orderStatus)) {
        active.push(order);
      } else {
        past.push(order);
      }
    });
    return { activeOrders: active, pastOrders: past };
  }, [allOrders]);

  const listToShow = useMemo(() => {
    const source = mode === 'history' ? pastOrders : activeOrders;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter((order) => {
      const awb = (order.delhivery?.awb || '').toLowerCase();
      const num = (order.orderNumber || '').toLowerCase();
      const itemNames = (order.items || []).map((i) => i.name.toLowerCase()).join(' ');
      return num.includes(q) || awb.includes(q) || itemNames.includes(q);
    });
  }, [mode, activeOrders, pastOrders, searchQuery]);

  const handleCopyAwb = async (awb) => {
    try {
      await navigator.clipboard.writeText(awb);
      toast.success(`AWB ${awb} copied`);
    } catch {
      toast.success(`AWB: ${awb}`);
    }
  };

  const handleTrackOrder = async (orderId) => {
    setTrackingOrderId(orderId);
    try {
      const res = await trackMyOrder(orderId).unwrap();
      setExpandedTimelineIds((prev) => ({ ...prev, [orderId]: true }));
      toast.success(res.message || 'Tracking updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not sync Delhivery tracking');
    } finally {
      setTrackingOrderId(null);
    }
  };

  const toggleTimeline = (orderId) => {
    setExpandedTimelineIds((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const submitReturnRequest = async (order) => {
    const [itemType, itemId, ...sizeParts] = returnDraft.itemKey.split('|');
    const size = sizeParts.join('|');
    if (!itemId || !returnDraft.reason.trim()) {
      toast.error('Select an item and add a return reason');
      return;
    }
    try {
      const response = await createReturnRequest({
        orderId: order._id,
        items: [{ itemType, itemId, size, qty: Number(returnDraft.qty) }],
        reason: returnDraft.reason.trim(),
      }).unwrap();
      toast.success(response.message || 'Return request submitted');
      setReturnFormOrderId(null);
      setReturnDraft({ itemKey: '', qty: 1, reason: '' });
    } catch (error) {
      toast.error(error?.data?.message || 'Could not submit return request');
    }
  };

  const handleTrackReturn = async (returnId) => {
    setTrackingReturnId(returnId);
    try {
      const response = await trackMyReturn(returnId).unwrap();
      toast.success(response.message || 'Return tracking updated');
    } catch (error) {
      toast.error(error?.data?.message || 'Could not sync return tracking');
    } finally {
      setTrackingReturnId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white border border-[#e5e5e0] py-16 flex items-center justify-center gap-3 text-xs font-mono uppercase tracking-widest text-[#112340]">
        <Loader2 size={18} className="animate-spin text-[#068F8F]" />
        <span>Loading your orders...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl bg-white border border-[#e5e5e0] py-14 px-6 text-center">
        <p className="text-sm font-mono text-gray-600 mb-4">Unable to load your orders right now.</p>
        <button
          type="button"
          onClick={refetch}
          className="h-10 px-5 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#112340] m-0 flex items-center gap-2.5">
            {mode === 'history' ? (
              <>
                <History size={22} className="text-[#068F8F]" />
                <span>Order History ({pastOrders.length})</span>
              </>
            ) : (
              <>
                <Truck size={22} className="text-[#068F8F]" />
                <span>Active Orders &amp; Tracking ({activeOrders.length})</span>
              </>
            )}
          </h2>
          <p className="text-xs text-gray-500 mt-1 mb-0">
            {mode === 'history'
              ? 'Delivered and completed prepaid orders with full AWB history.'
              : 'Live dispatch status and Delhivery AWB tracking for your active prepaid orders.'}
          </p>
        </div>

        <div className="relative sm:w-72">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order No. or AWB..."
            className="w-full h-10 pl-9 pr-4 rounded-xl bg-white border border-[#deded8] focus:border-[#068F8F] text-xs font-mono text-[#112340] outline-none"
          />
        </div>
      </div>

      {listToShow.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#e5e5e0] py-16 px-6 text-center">
          <Package size={32} className="mx-auto text-gray-300 mb-3" />
          <h3 className="font-serif text-2xl font-bold text-[#112340] m-0 mb-2">
            {mode === 'history' ? 'No Past Orders Yet' : 'No Active Orders Right Now'}
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mb-6 max-w-md mx-auto">
            {searchQuery
              ? 'No orders matched your search query.'
              : mode === 'history'
                ? 'Once your active shipments are delivered, they will appear in your order history.'
                : 'Orders confirmed with Razorpay appear here immediately for live Delhivery tracking.'}
          </p>
          <Link
            to="/shop"
            className="h-11 px-6 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 no-underline transition-colors"
          >
            <ShoppingBag size={14} className="text-white" />
            <span className="text-white">Explore Drops</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {listToShow.map((order) => {
            const currentStepIdx = getStepIndex(order.orderStatus);
            const isCancelled = order.orderStatus === 'Cancelled';
            const isShipped = Boolean(order.delhivery?.isShipped && order.delhivery?.awb);
            const isExpanded = Boolean(expandedTimelineIds[order._id]);
            const isSyncing = trackingOrderId === order._id;
            const scans = [...(order.delhivery?.trackingHistory || [])].reverse();
            const orderReturns = returnRequests.filter((request) =>
              String(request.order?._id || request.order) === String(order._id)
            );
            const activeReturnExists = orderReturns.some(
              (request) => !['Rejected', 'Refunded'].includes(request.status)
            );
            const deliveredEvent = [...(order.delhivery?.trackingHistory || [])]
              .reverse()
              .find((event) => /delivered/i.test(event.status));
            const deliveredAt = new Date(
              order.deliveredAt || deliveredEvent?.timestamp || order.updatedAt || order.createdAt
            );
            const canRequestReturn =
              order.orderStatus === 'Delivered' &&
              !activeReturnExists &&
              !Number.isNaN(deliveredAt.getTime()) &&
              Date.now() - deliveredAt.getTime() <= 7 * 24 * 60 * 60 * 1000;
            const remainingReturnQty = (item) => {
              const returnedQty = orderReturns
                .filter((request) => request.status !== 'Rejected')
                .flatMap((request) => request.items || [])
                .filter((returnedItem) =>
                  returnedItem.itemId === item.itemId &&
                  returnedItem.itemType === item.itemType &&
                  (returnedItem.size || 'Free Size') === (item.size || 'Free Size')
                )
                .reduce((sum, returnedItem) => sum + Number(returnedItem.qty || 0), 0);
              return Math.max(0, Number(item.qty || 0) - returnedQty);
            };
            const hasReturnableQty = (order.items || []).some(
              (item) => remainingReturnQty(item) > 0
            );
            const selectedReturnItem = (order.items || []).find((item) =>
              `${item.itemType}|${item.itemId}|${item.size || 'Free Size'}` === returnDraft.itemKey
            );

            return (
              <article
                key={order._id}
                className="rounded-2xl bg-white border border-[#e5e5e0] shadow-2xs overflow-hidden"
              >
                {/* Order Summary Top Header */}
                <div className="px-5 sm:px-6 py-4 bg-[#f7f7f4] border-b border-[#ecece6] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                    <div>
                      <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                        ORDER NO.
                      </span>
                      <strong className="font-mono text-sm sm:text-base font-extrabold text-[#112340]">
                        {order.orderNumber}
                      </strong>
                    </div>

                    <div className="hidden sm:block h-7 w-px bg-[#deded8]" />

                    <div>
                      <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                        PLACED ON
                      </span>
                      <span className="text-xs font-mono font-semibold text-[#112340]">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="hidden sm:block h-7 w-px bg-[#deded8]" />

                    <div>
                      <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                        PAID TOTAL
                      </span>
                      <strong className="text-sm font-sans font-black text-[#068F8F]">
                        {formatINR(order.pricing?.total || 0)}
                      </strong>
                    </div>

                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[10px] font-bold uppercase">
                      <ShieldCheck size={11} /> Razorpay Paid
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-mono text-gray-500">
                      {order.totalWeightGrams || 100}g
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider border ${getStatusPillClasses(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-6">
                  {/* Visual 5-Step Delivery Progress Stepper */}
                  {!isCancelled ? (
                    <div className="overflow-x-auto pb-1">
                      <div className="min-w-[460px] grid grid-cols-5 gap-2">
                        {DELIVERY_STEPS.map((step, idx) => {
                          const completed = idx <= currentStepIdx;
                          const isCurrent = idx === currentStepIdx;
                          return (
                            <div key={step} className="flex flex-col items-center text-center relative">
                              {idx > 0 && (
                                <div
                                  className={`absolute top-3.5 -left-1/2 w-full h-0.5 ${
                                    idx <= currentStepIdx ? 'bg-[#068F8F]' : 'bg-[#e5e5e0]'
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-mono font-bold border transition-colors ${
                                  completed
                                    ? 'bg-[#068F8F] border-[#068F8F] text-white'
                                    : 'bg-white border-[#d6d6d0] text-gray-400'
                                } ${isCurrent ? 'ring-4 ring-[#7CC5BE]/30' : ''}`}
                              >
                                {completed ? <CheckCircle2 size={14} /> : idx + 1}
                              </span>
                              <span
                                className={`text-[10px] font-mono font-bold uppercase tracking-wider mt-1.5 ${
                                  completed ? 'text-[#112340]' : 'text-gray-400'
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono">
                      <XCircle size={16} />
                      <span>This order was cancelled. Contact support for refund queries.</span>
                    </div>
                  )}

                  {/* Delhivery AWB Tracking Panel */}
                  <div className="rounded-xl bg-[#041a20] text-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {isShipped ? (
                      <>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#7CC5BE]">
                              DELHIVERY EXPRESS AWB
                            </span>
                            {order.delhivery?.expectedDelivery && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/85">
                                ETA: {order.delhivery.expectedDelivery}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5">
                            <strong className="font-mono text-base sm:text-lg tracking-wider text-white">
                              {order.delhivery.awb}
                            </strong>
                            <button
                              type="button"
                              onClick={() => handleCopyAwb(order.delhivery.awb)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-mono uppercase text-white cursor-pointer"
                            >
                              <Copy size={11} /> Copy
                            </button>
                          </div>
                          <p className="text-xs text-white/75 m-0">
                            Latest Status:{' '}
                            <strong className="text-[#7CC5BE]">{order.delhivery.status}</strong>
                            {order.delhivery.location ? ` · ${order.delhivery.location}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTrackOrder(order._id)}
                            disabled={isSyncing}
                            className="h-10 px-4 rounded-xl bg-[#7CC5BE] hover:bg-white text-[#041a20] font-mono text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
                            <span>{isSyncing ? 'Syncing...' : 'Track Live'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleTimeline(order._id)}
                            className="h-10 px-4 rounded-xl border border-white/20 hover:border-white text-white font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            {isExpanded ? 'Hide Timeline' : `Timeline (${scans.length})`}
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-start gap-3">
                        <PackageCheck size={18} className="text-[#7CC5BE] mt-0.5 shrink-0" />
                        <div>
                          <span className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#7CC5BE]">
                            STUDIO DISPATCH QUEUE
                          </span>
                          <p className="text-xs text-white/85 m-0 mt-0.5">
                            Order confirmed &amp; paid. Our studio is packing your items — your Delhivery AWB tracking number will appear here as soon as shipped.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Expandable Delhivery Scan History Timeline */}
                  {isExpanded && scans.length > 0 && (
                    <div className="rounded-xl bg-[#f7f7f4] border border-[#deded8] p-4 sm:p-5">
                      <span className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340] mb-3.5">
                        DELHIVERY SHIPMENT ACTIVITY
                      </span>
                      <div className="space-y-3.5">
                        {scans.map((scan, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <span
                              className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                                idx === 0 ? 'bg-[#068F8F] ring-4 ring-[#7CC5BE]/30' : 'bg-gray-300'
                              }`}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <strong className="text-xs font-mono font-bold uppercase text-[#112340]">
                                  {scan.status}
                                </strong>
                                <span className="text-[10px] font-mono text-gray-500 inline-flex items-center gap-1">
                                  <Clock size={10} />
                                  {new Date(scan.timestamp).toLocaleString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              {scan.location && (
                                <span className="block text-xs font-medium text-[#068F8F]">
                                  {scan.location}
                                </span>
                              )}
                              {scan.remarks && (
                                <p className="text-xs text-gray-500 m-0 mt-0.5">{scan.remarks}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {order.orderStatus === 'Delivered' && ((canRequestReturn && hasReturnableQty) || orderReturns.length > 0) && (
                    <section className="rounded-xl border border-[#deded8] bg-white p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="block text-[10px] font-mono font-bold uppercase tracking-widest text-[#068F8F]">
                            RETURNS &amp; REFUNDS
                          </span>
                          <p className="text-xs text-gray-500 m-0 mt-1">
                            Submit within 7 days of delivery. Refund begins after the returned items are received and inspected.
                          </p>
                        </div>
                        {canRequestReturn && hasReturnableQty && (
                          <button
                            type="button"
                            onClick={() => {
                              const firstReturnableItem = order.items.find(
                                (item) => remainingReturnQty(item) > 0
                              );
                              setReturnFormOrderId(returnFormOrderId === order._id ? null : order._id);
                              setReturnDraft({
                                itemKey: firstReturnableItem
                                  ? `${firstReturnableItem.itemType}|${firstReturnableItem.itemId}|${firstReturnableItem.size || 'Free Size'}`
                                  : '',
                                qty: 1,
                                reason: '',
                              });
                            }}
                            className="h-9 px-3 rounded-lg border border-[#068F8F]/40 text-[#041a20] hover:bg-[#7CC5BE]/15 font-mono text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw size={13} />
                            Request Return
                          </button>
                        )}
                      </div>

                      {returnFormOrderId === order._id && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500">
                            Item
                            <select
                              value={returnDraft.itemKey}
                              onChange={(event) => {
                                setReturnDraft((draft) => ({
                                  ...draft,
                                  itemKey: event.target.value,
                                  qty: 1,
                                }));
                              }}
                              className="mt-1 block w-full h-10 px-2 rounded-lg border border-[#deded8] bg-white text-xs font-sans normal-case"
                            >
                              {(order.items || []).filter((item) => remainingReturnQty(item) > 0).map((item) => {
                                const itemKey = `${item.itemType}|${item.itemId}|${item.size || 'Free Size'}`;
                                return (
                                  <option key={itemKey} value={itemKey}>
                                    {item.name} · {item.size || 'Free Size'}
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500">
                            Quantity
                            <select
                              value={returnDraft.qty}
                              onChange={(event) =>
                                setReturnDraft((draft) => ({ ...draft, qty: Number(event.target.value) }))
                              }
                              className="mt-1 block w-full h-10 px-2 rounded-lg border border-[#deded8] bg-white text-xs font-sans normal-case"
                            >
                              {Array.from({ length: Math.max(1, selectedReturnItem ? remainingReturnQty(selectedReturnItem) : 1) }, (_, index) => index + 1).map((qty) => (
                                <option key={qty} value={qty}>{qty}</option>
                              ))}
                            </select>
                          </label>
                          <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-500">
                            Reason
                            <input
                              value={returnDraft.reason}
                              onChange={(event) =>
                                setReturnDraft((draft) => ({ ...draft, reason: event.target.value }))
                              }
                              maxLength={500}
                              placeholder="Describe the issue"
                              className="mt-1 block w-full h-10 px-3 rounded-lg border border-[#deded8] bg-white text-xs font-sans normal-case"
                            />
                          </label>
                          <div className="sm:col-span-3 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReturnFormOrderId(null)}
                              className="h-9 px-3 rounded-lg text-gray-500 font-mono text-[10px] font-bold uppercase cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => submitReturnRequest(order)}
                              disabled={isSubmittingReturn}
                              className="h-9 px-4 rounded-lg bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-[10px] font-bold uppercase cursor-pointer disabled:opacity-60"
                            >
                              {isSubmittingReturn ? 'Submitting...' : 'Submit Request'}
                            </button>
                          </div>
                        </div>
                      )}

                      {orderReturns.length > 0 && (
                        <div className="space-y-2 border-t border-[#ecece6] pt-3">
                          {orderReturns.map((request) => (
                            <div
                              key={request._id}
                              className="rounded-lg bg-[#f7f7f4] px-3 py-2 space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs">
                                  <strong className="font-mono text-[#112340]">{request.returnNumber}</strong>
                                  <span className="mx-2 text-gray-300">·</span>
                                  <span className="font-semibold text-[#112340]">{request.status}</span>
                                  {request.refund?.status !== 'Not Initiated' && (
                                    <span className="ml-2 text-[#068F8F]">
                                      Refund: {request.refund.status} · {formatINR(request.refund.amount)}
                                    </span>
                                  )}
                                  {request.delhivery?.awb && (
                                    <span className="ml-2 text-gray-500 font-mono">
                                      Return AWB {request.delhivery.awb}
                                    </span>
                                  )}
                                </div>
                                {request.delhivery?.awb && (
                                  <button
                                    type="button"
                                    onClick={() => handleTrackReturn(request._id)}
                                    disabled={trackingReturnId === request._id}
                                    className="h-8 px-3 rounded-lg border border-[#deded8] bg-white text-[#112340] font-mono text-[10px] font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                                  >
                                    <RefreshCw size={11} className={trackingReturnId === request._id ? 'animate-spin' : ''} />
                                    {trackingReturnId === request._id ? 'Syncing' : 'Track Return'}
                                  </button>
                                )}
                              </div>
                              {request.adminNote && (
                                <p className="text-xs text-rose-700 m-0">{request.adminNote}</p>
                              )}
                              {request.refund?.failureReason && (
                                <p className="text-xs text-rose-700 m-0">
                                  Refund update: {request.refund.failureReason}
                                </p>
                              )}
                              {(request.delhivery?.trackingHistory || []).length > 0 && (
                                <div className="border-t border-[#deded8] pt-2 space-y-1">
                                  {[...request.delhivery.trackingHistory].slice(-3).reverse().map((event, index) => (
                                    <div key={`${event.status}-${event.timestamp}-${index}`} className="flex flex-wrap justify-between gap-1 text-[10px] text-gray-600">
                                      <span>
                                        <strong className="text-[#112340]">{event.status}</strong>
                                        {event.location ? ` · ${event.location}` : ''}
                                      </span>
                                      <span>{new Date(event.timestamp).toLocaleString('en-IN')}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  )}

                  {/* Items & Shipping Address Split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#ecece6]">
                    <div className="lg:col-span-7 space-y-2.5">
                      <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                        ITEMS ({order.items?.length || 0})
                      </span>
                      <div className="space-y-2">
                        {(order.items || []).map((item, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-[#f7f7f4]/70 border border-[#ecece6] space-y-2"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {item.image && (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-11 h-11 rounded-lg bg-white border border-[#e5e5e0] object-contain p-1 shrink-0"
                                  />
                                )}
                                <div className="min-w-0">
                                  <strong className="block text-xs sm:text-sm font-serif text-[#112340] truncate">
                                    {item.name}
                                  </strong>
                                  <span className="text-[11px] font-mono text-gray-500">
                                    Size: {item.size} · Qty: {item.qty} · {item.weightGrams}g
                                  </span>
                                </div>
                              </div>
                              <strong className="text-xs sm:text-sm font-mono text-[#112340] shrink-0">
                                {formatINR(item.lineTotal)}
                              </strong>
                            </div>
                            {Array.isArray(item.selectedItems) && item.selectedItems.length > 0 && (
                              <SelectedSocksChips socks={item.selectedItems} compact />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 rounded-xl bg-[#f7f7f4]/70 border border-[#ecece6] p-4 flex flex-col justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#068F8F] mb-2">
                          <MapPin size={12} /> Delivery Address
                        </span>
                        <p className="text-xs sm:text-sm font-semibold text-[#112340] m-0">
                          {order.shippingAddress?.address}
                        </p>
                        {order.shippingAddress?.apartment && (
                          <p className="text-xs text-gray-500 mt-0.5 mb-0">
                            {order.shippingAddress.apartment}
                          </p>
                        )}
                        <p className="text-xs font-mono text-gray-600 mt-1 mb-0">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                          {order.shippingAddress?.pincode}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[#e5e5e0] text-[11px] font-mono text-gray-500 space-y-1">
                        {order.pricing?.discountAmount > 0 && (
                          <div className="flex justify-between text-emerald-700 font-bold">
                            <span>Coupon ({order.pricing.discountCode}):</span>
                            <span>-{formatINR(order.pricing.discountAmount)}</span>
                          </div>
                        )}
                        {Number(order.pricing?.shippingFee || 0) > 0 && (
                          <div className="flex justify-between text-[#112340]">
                            <span>Shipping:</span>
                            <span>{formatINR(order.pricing.shippingFee)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>Razorpay Ref:</span>
                          <span className="text-[#112340] font-semibold">
                            {order.payment?.razorpayPaymentId}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
