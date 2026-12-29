import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Check,
  Copy,
  CreditCard,
  Eye,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Truck,
  UploadCloud,
  X,
} from 'lucide-react';
import StatusBadge from '../Components/StatusBadge.jsx';
import ShippingBoxFields from '../Components/ShippingBoxFields.jsx';
import {
  useGetAdminOrdersQuery,
  useShipOrderToDelhiveryMutation,
  useSyncShopfloCatalogMutation,
  useTrackAdminOrderMutation,
  useUpdateAdminOrderStatusMutation,
} from '../store/api/orderApi.js';

const ORDER_TABS = [
  { key: 'all', label: 'All Orders' },
  { key: 'ready_to_ship', label: 'Ready to Ship' },
  { key: 'shipped', label: 'Shipped & Transit' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const ORDER_STATUSES = [
  'Confirmed',
  'Processing',
  'Shipped',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const formatDateTime = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDateShort = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function Orders() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [shipModalOrder, setShipModalOrder] = useState(null);
  const [pickupLocation, setPickupLocation] = useState('');
  const [parcelWeight, setParcelWeight] = useState('100');
  const [boxLength, setBoxLength] = useState('25');
  const [boxWidth, setBoxWidth] = useState('15');
  const [boxHeight, setBoxHeight] = useState('10');
  const [copiedAwb, setCopiedAwb] = useState('');
  const [trackingOrderId, setTrackingOrderId] = useState(null);

  const {
    data: ordersRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetAdminOrdersQuery({
    tab: activeTab,
    search: searchQuery.trim() || undefined,
  }, {
    pollingInterval: 30000,
  });

  const [shipOrderToDelhivery, { isLoading: isShipping }] =
    useShipOrderToDelhiveryMutation();
  const [trackAdminOrder] = useTrackAdminOrderMutation();
  const [updateAdminOrderStatus] = useUpdateAdminOrderStatusMutation();
  const [syncShopfloCatalog, { isLoading: isSyncingShopflo }] =
    useSyncShopfloCatalogMutation();

  const orders = ordersRes?.data || [];
  const stats = ordersRes?.stats || {
    totalPaid: 0,
    readyToShip: 0,
    inTransit: 0,
    delivered: 0,
  };
  const delhiveryConfig = ordersRes?.delhiveryConfig || {};
  const envPickupLocation = delhiveryConfig.defaultPickupLocation || '';

  const activeSelectedOrder = selectedOrder
    ? orders.find((item) => item._id === selectedOrder._id) || selectedOrder
    : null;

  const handleCopyAwb = async (awb) => {
    if (!awb) return;
    try {
      await navigator.clipboard.writeText(awb);
      setCopiedAwb(awb);
      toast.success(`AWB ${awb} copied`);
      setTimeout(() => setCopiedAwb(''), 1800);
    } catch {
      toast.error('Failed to copy AWB');
    }
  };

  const openShipModal = (order) => {
    const dims = order.delhivery?.dimensions || order.shippingDimensions || {};
    setShipModalOrder(order);
    setPickupLocation(order.delhivery?.pickupLocation || envPickupLocation);
    setParcelWeight(String(order.totalWeightGrams || 100));
    setBoxLength(String(dims.lengthCm ?? 25));
    setBoxWidth(String(dims.widthCm ?? 15));
    setBoxHeight(String(dims.heightCm ?? 10));
  };

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    if (!shipModalOrder) return;

    const numericWeight = Math.max(100, Number(parcelWeight) || 100);
    const trimmedPickup = pickupLocation.trim();
    try {
      const response = await shipOrderToDelhivery({
        id: shipModalOrder._id,
        ...(trimmedPickup ? { pickupLocation: trimmedPickup } : {}),
        weightGrams: numericWeight,
        lengthCm: Math.max(1, Number(boxLength) || 25),
        widthCm: Math.max(1, Number(boxWidth) || 15),
        heightCm: Math.max(1, Number(boxHeight) || 10),
      }).unwrap();

      toast.success(
        `Shipped via Delhivery · AWB: ${response?.data?.delhivery?.awb || 'Generated'}`
      );
      setShipModalOrder(null);
      if (activeSelectedOrder?._id === shipModalOrder._id && response?.data) {
        setSelectedOrder(response.data);
      }
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to ship order to Delhivery');
    }
  };

  const handleTrackOrder = async (orderId) => {
    setTrackingOrderId(orderId);
    try {
      const response = await trackAdminOrder(orderId).unwrap();
      const latestStatus =
        response?.data?.delhivery?.status ||
        response?.data?.orderStatus ||
        'Updated';
      toast.success(`Tracking synced: ${latestStatus}`);
      if (activeSelectedOrder?._id === orderId && response?.data) {
        setSelectedOrder(response.data);
      }
    } catch (error) {
      toast.error(error?.data?.message || 'Unable to sync Delhivery tracking');
    } finally {
      setTrackingOrderId(null);
    }
  };

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      const response = await updateAdminOrderStatus({
        id: orderId,
        orderStatus,
      }).unwrap();
      toast.success(`Order status updated to ${orderStatus}`);
      if (activeSelectedOrder?._id === orderId && response?.data) {
        setSelectedOrder(response.data);
      }
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to update order status');
    }
  };

  const handleSyncShopflo = async () => {
    try {
      const response = await syncShopfloCatalog().unwrap();
      toast.success(
        response?.message ||
          `Synced ${response?.data?.synced ?? 0} catalog items to Shopflo`
      );
    } catch (error) {
      toast.error(error?.data?.message || 'Failed to sync catalog to Shopflo');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black tracking-tight text-black">
              Orders &amp; Delhivery Dispatch
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700">
              <ShieldCheck size={13} />
              Confirmed Orders · Prepaid &amp; COD
            </span>
          </div>
          <p className="text-neutral-600 mt-1 text-sm font-medium">
            Confirmed prepaid &amp; COD orders appear here. Manually ship via Delhivery and sync live AWB tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleSyncShopflo}
            disabled={isSyncingShopflo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-700 bg-[#041a20] text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#068F8F] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <UploadCloud size={14} className={isSyncingShopflo ? 'animate-pulse' : ''} />
            {isSyncingShopflo ? 'Syncing Shopflo...' : 'Sync Shopflo Catalog'}
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-100 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            Refresh Orders
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-neutral-500">
            Total Paid Orders
          </p>
          <p className="text-2xl font-black text-black mt-1 font-mono">
            {stats.totalPaid}
          </p>
        </div>
        <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-700">
            Ready to Ship
          </p>
          <p className="text-2xl font-black text-amber-900 mt-1 font-mono">
            {stats.readyToShip}
          </p>
        </div>
        <div className="bg-white border border-sky-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-sky-700">
            In Transit (Delhivery)
          </p>
          <p className="text-2xl font-black text-sky-900 mt-1 font-mono">
            {stats.inTransit}
          </p>
        </div>
        <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-sm">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-700">
            Delivered
          </p>
          <p className="text-2xl font-black text-emerald-900 mt-1 font-mono">
            {stats.delivered}
          </p>
        </div>
      </div>

      {/* Filters (Dropdown DDL) & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
        <div className="flex items-center gap-3">
          <label
            htmlFor="admin-orders-filter-ddl"
            className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap"
          >
            Filter Orders
          </label>
          <select
            id="admin-orders-filter-ddl"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            className="h-10 min-w-[210px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-xs font-mono font-bold uppercase tracking-wider text-black focus:outline-none focus:border-black cursor-pointer"
          >
            {ORDER_TABS.map((tab) => (
              <option key={tab.key} value={tab.key}>
                {tab.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Search Order #, AWB, Customer, PIN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 bg-neutral-50 border border-neutral-300 rounded-xl pl-10 pr-4 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black font-medium transition-colors"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items &amp; Weight</th>
                <th className="p-4">Razorpay Paid</th>
                <th className="p-4">Delhivery AWB</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-sm">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center font-mono text-xs uppercase tracking-wider text-neutral-500"
                  >
                    Loading paid orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-neutral-500">
                    <Package size={28} className="mx-auto mb-2 opacity-40" />
                    <p className="font-bold text-black text-sm">
                      No matching paid orders found
                    </p>
                    <p className="text-xs font-mono text-neutral-500 mt-1">
                      Only Razorpay verified orders appear here — failed payments are automatically excluded.
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const totalUnits = (order.items || []).reduce(
                    (acc, item) => acc + (Number(item.qty) || 0),
                    0
                  );
                  const isShipped = Boolean(order.delhivery?.isShipped);
                  const isCancelled = order.orderStatus === 'Cancelled';
                  const isRowTracking = trackingOrderId === order._id;

                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-neutral-50 transition-colors"
                    >
                      <td className="p-4 align-top">
                        <p className="font-mono text-black font-black tracking-wide">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-neutral-500 font-mono mt-0.5">
                          {formatDateShort(order.createdAt)}
                        </p>
                      </td>

                      <td className="p-4 align-top">
                        <p className="font-bold text-black">
                          {order.customerSnapshot?.name || 'Customer'}
                        </p>
                        <p className="text-xs text-neutral-500 font-mono mt-0.5">
                          {order.shippingAddress?.city}, {order.shippingAddress?.state} ·{' '}
                          {order.shippingAddress?.pincode}
                        </p>
                        <p className="text-xs text-neutral-500 font-mono">
                          {order.customerSnapshot?.phone}
                        </p>
                      </td>

                      <td className="p-4 align-top">
                        <p className="font-semibold text-neutral-800">
                          {totalUnits} {totalUnits === 1 ? 'pack/pair' : 'packs/pairs'}
                        </p>
                        <p className="text-xs font-mono text-neutral-500 mt-0.5">
                          {order.totalWeightGrams || 100}g parcel
                        </p>
                      </td>

                      <td className="p-4 align-top">
                        <p className="font-mono font-black text-black">
                          ₹{Number(order.pricing?.total || 0).toLocaleString('en-IN')}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                              order.payment?.status === 'COD'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            }`}
                          >
                            {order.payment?.status || 'Paid'}
                          </span>
                          {order.shopflo?.shopfloOrderId && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-teal-50 text-teal-800 border border-teal-200">
                              Shopflo
                            </span>
                          )}
                          {order.payment?.isDummyMode && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-neutral-100 text-neutral-600 border border-neutral-200">
                              Test
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4 align-top">
                        {isShipped ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-bold text-black">
                                {order.delhivery.awb}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyAwb(order.delhivery.awb)}
                                title="Copy AWB"
                                className="p-1 rounded-md text-neutral-500 hover:text-black hover:bg-neutral-200 transition-colors cursor-pointer"
                              >
                                {copiedAwb === order.delhivery.awb ? (
                                  <Check size={12} className="text-emerald-600" />
                                ) : (
                                  <Copy size={12} />
                                )}
                              </button>
                            </div>
                            <p className="text-[11px] font-mono text-neutral-500">
                              {order.delhivery.status || 'Manifested'}
                            </p>
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-mono font-bold uppercase bg-amber-50 text-amber-800 border border-amber-200">
                            Not Shipped Yet
                          </span>
                        )}
                      </td>

                      <td className="p-4 align-top">
                        <div className="space-y-1.5">
                          <StatusBadge status={order.orderStatus} />
                          <div>
                            <select
                              value={order.orderStatus}
                              onChange={(e) =>
                                handleStatusChange(order._id, e.target.value)
                              }
                              aria-label={`Change status for ${order.orderNumber}`}
                              className="bg-white border border-neutral-300 text-black font-semibold text-[11px] rounded-lg px-2 py-1 focus:outline-none focus:border-black cursor-pointer"
                            >
                              {ORDER_STATUSES.map((statusOption) => (
                                <option key={statusOption} value={statusOption}>
                                  {statusOption}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 align-top text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {!isShipped && !isCancelled && (
                            <button
                              type="button"
                              onClick={() => openShipModal(order)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black text-white text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors cursor-pointer"
                            >
                              <Truck size={13} />
                              Ship with Delhivery
                            </button>
                          )}

                          {isShipped && (
                            <button
                              type="button"
                              onClick={() => handleTrackOrder(order._id)}
                              disabled={isRowTracking}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-mono font-bold uppercase tracking-wider hover:bg-sky-100 transition-colors disabled:opacity-60 cursor-pointer"
                            >
                              <RefreshCw
                                size={12}
                                className={isRowTracking ? 'animate-spin' : ''}
                              />
                              Track AWB
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="p-2 text-neutral-600 hover:text-black bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors cursor-pointer"
                            title="View Order & Tracking Details"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ship with Delhivery Modal */}
      {shipModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-neutral-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50">
              <div>
                <h2 className="text-lg font-black text-black flex items-center gap-2">
                  <Truck size={18} />
                  Dispatch via Delhivery
                </h2>
                <p className="text-xs font-mono text-neutral-500 mt-0.5">
                  Order {shipModalOrder.orderNumber} · {shipModalOrder.shippingAddress?.city} (
                  {shipModalOrder.shippingAddress?.pincode})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShipModalOrder(null)}
                className="p-2 rounded-xl bg-neutral-200/70 hover:bg-neutral-200 text-neutral-700 hover:text-black transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDispatchSubmit} className="p-5 space-y-4">
              <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3.5 text-xs space-y-1">
                <p className="font-bold text-black">
                  Destination: {shipModalOrder.customerSnapshot?.name}
                </p>
                <p className="text-neutral-600">
                  {shipModalOrder.shippingAddress?.address}
                  {shipModalOrder.shippingAddress?.apartment
                    ? `, ${shipModalOrder.shippingAddress.apartment}`
                    : ''}
                </p>
                <p className="font-mono text-neutral-600">
                  {shipModalOrder.shippingAddress?.city},{' '}
                  {shipModalOrder.shippingAddress?.state} —{' '}
                  {shipModalOrder.shippingAddress?.pincode}
                </p>
              </div>

              {Array.isArray(shipModalOrder.items) && shipModalOrder.items.length > 0 && (
                <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-3.5 text-xs space-y-2 max-h-40 overflow-y-auto">
                  <p className="font-mono font-bold uppercase tracking-wider text-[10px] text-neutral-500">
                    Packing List
                  </p>
                  {shipModalOrder.items.map((item, idx) => (
                    <div key={`${item.itemId || idx}-ship`} className="space-y-1">
                      <p className="font-semibold text-black">
                        {item.name} ×{item.qty}
                      </p>
                      {Array.isArray(item.selectedItems) && item.selectedItems.length > 0 && (
                        <div className="pl-2.5 border-l-2 border-[#028f99]/40 space-y-0.5 text-[11px] text-neutral-600">
                          {item.selectedItems[0]?.categoryName && (
                            <p className="font-mono uppercase text-[10px] font-bold text-[#028f99]">
                              Collection: {item.selectedItems[0].categoryName}
                            </p>
                          )}
                          {item.selectedItems.map((sub, sIdx) => (
                            <p key={`${sub.productId || sIdx}-ship-sub`}>
                              • {sub.name}
                              {sub.skuCode ? ` (${sub.skuCode})` : ''} ×{sub.qty}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                  Delhivery Pickup Warehouse Name
                </label>
                <input
                  type="text"
                  required
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder={envPickupLocation || 'DELHIVERY_PICKUP_LOCATION from .env'}
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm font-medium text-black focus:outline-none focus:border-black"
                />
                <p className="text-[11px] text-neutral-500 mt-1">
                  Loaded from backend <code className="bg-neutral-100 px-1 rounded">.env</code> ({envPickupLocation || 'not set'}). Must match your Delhivery One registered facility name exactly.
                </p>
              </div>

              <ShippingBoxFields
                lengthCm={boxLength}
                widthCm={boxWidth}
                heightCm={boxHeight}
                weightGrams={parcelWeight}
                minWeight={100}
                onChange={(field, value) => {
                  if (field === 'lengthCm') setBoxLength(value);
                  else if (field === 'widthCm') setBoxWidth(value);
                  else if (field === 'heightCm') setBoxHeight(value);
                  else if (field === 'weightGrams') setParcelWeight(value);
                }}
              />

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShipModalOrder(null)}
                  className="px-4 py-2.5 rounded-xl border border-neutral-300 text-xs font-mono font-bold uppercase text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isShipping}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
                >
                  <Send size={14} />
                  {isShipping ? 'Generating AWB...' : 'Create Shipment & AWB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details & Live Tracking Modal */}
      {activeSelectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white border border-neutral-200 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-neutral-200 flex items-center justify-between bg-neutral-50 sticky top-0 z-10">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-black text-black font-mono">
                    {activeSelectedOrder.orderNumber}
                  </h2>
                  <StatusBadge status={activeSelectedOrder.orderStatus} />
                </div>
                <p className="text-xs text-neutral-500 font-mono mt-1">
                  Placed: {formatDateTime(activeSelectedOrder.createdAt)} · Parcel Weight:{' '}
                  {activeSelectedOrder.totalWeightGrams || 100}g · Box:{' '}
                  {(activeSelectedOrder.delhivery?.dimensions?.lengthCm ??
                    activeSelectedOrder.shippingDimensions?.lengthCm ??
                    25)}{' '}
                  ×{' '}
                  {(activeSelectedOrder.delhivery?.dimensions?.widthCm ??
                    activeSelectedOrder.shippingDimensions?.widthCm ??
                    15)}{' '}
                  ×{' '}
                  {(activeSelectedOrder.delhivery?.dimensions?.heightCm ??
                    activeSelectedOrder.shippingDimensions?.heightCm ??
                    10)}{' '}
                  cm
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 bg-neutral-200/70 hover:bg-neutral-200 rounded-xl text-neutral-600 hover:text-black transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Customer & Payment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-1.5">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-2">
                    <MapPin size={13} />
                    Customer &amp; Delivery Address
                  </h3>
                  <p className="text-black font-bold">
                    {activeSelectedOrder.customerSnapshot?.name}
                  </p>
                  <p className="text-neutral-600 text-xs font-mono">
                    {activeSelectedOrder.customerSnapshot?.email}
                  </p>
                  <p className="text-neutral-600 text-xs font-mono">
                    {activeSelectedOrder.customerSnapshot?.phone}
                  </p>
                  <p className="text-neutral-700 text-sm font-medium pt-1">
                    {activeSelectedOrder.shippingAddress?.address}
                    {activeSelectedOrder.shippingAddress?.apartment
                      ? `, ${activeSelectedOrder.shippingAddress.apartment}`
                      : ''}
                  </p>
                  <p className="text-neutral-600 text-xs font-mono">
                    {activeSelectedOrder.shippingAddress?.city},{' '}
                    {activeSelectedOrder.shippingAddress?.state} —{' '}
                    {activeSelectedOrder.shippingAddress?.pincode}
                  </p>
                </div>

                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 space-y-2">
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 mb-2">
                    <CreditCard size={13} />
                    Razorpay Prepaid Summary
                  </h3>
                  <div className="flex justify-between text-xs font-mono text-neutral-600">
                    <span>Gateway Status</span>
                    <span className="font-bold text-emerald-700">
                      {activeSelectedOrder.payment?.status || 'Paid'} ({activeSelectedOrder.payment?.gateway || 'Razorpay'})
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-neutral-600">
                    <span>Payment ID</span>
                    <span className="text-black font-bold">
                      {activeSelectedOrder.payment?.razorpayPaymentId || '—'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-mono text-neutral-600">
                    <span>Razorpay Order ID</span>
                    <span className="text-black">
                      {activeSelectedOrder.payment?.razorpayOrderId || '—'}
                    </span>
                  </div>
                  {activeSelectedOrder.pricing?.discountAmount > 0 && (
                    <div className="flex justify-between text-xs font-mono text-emerald-700">
                      <span>
                        Coupon ({activeSelectedOrder.pricing.discountCode || 'DISCOUNT'})
                      </span>
                      <span>-₹{activeSelectedOrder.pricing.discountAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs font-mono text-neutral-600">
                    <span>Shipping Charge</span>
                    <span className="text-black font-semibold">
                      {Number(activeSelectedOrder.pricing?.shippingFee || 0) > 0
                        ? `₹${activeSelectedOrder.pricing.shippingFee}`
                        : 'Free'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-mono font-black text-black pt-2 border-t border-neutral-200">
                    <span>Total Paid</span>
                    <span>
                      ₹{Number(activeSelectedOrder.pricing?.total || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delhivery Logistics & Scan Timeline */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                      <Truck size={14} />
                      Delhivery AWB &amp; Live Tracking
                    </h3>
                    {activeSelectedOrder.delhivery?.isShipped ? (
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className="font-mono text-sm font-black text-black">
                          AWB: {activeSelectedOrder.delhivery.awb}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyAwb(activeSelectedOrder.delhivery.awb)
                          }
                          className="p-1 rounded-md text-neutral-500 hover:text-black hover:bg-neutral-200 cursor-pointer"
                        >
                          {copiedAwb === activeSelectedOrder.delhivery.awb ? (
                            <Check size={13} className="text-emerald-600" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                        {activeSelectedOrder.delhivery.isDummyMode && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-100 text-amber-800">
                            Sandbox / Dummy AWB
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm font-bold text-amber-800 mt-1">
                        Pending Dispatch — Shipment was not confirmed automatically. You can retry it here.
                      </p>
                    )}
                  </div>

                  {activeSelectedOrder.delhivery?.isShipped ? (
                    <button
                      type="button"
                      onClick={() => handleTrackOrder(activeSelectedOrder._id)}
                      disabled={trackingOrderId === activeSelectedOrder._id}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-60 cursor-pointer self-start"
                    >
                      <RefreshCw
                        size={13}
                        className={
                          trackingOrderId === activeSelectedOrder._id
                            ? 'animate-spin'
                            : ''
                        }
                      />
                      Sync Live Tracking
                    </button>
                  ) : (
                    activeSelectedOrder.orderStatus !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => openShipModal(activeSelectedOrder)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-800 cursor-pointer self-start"
                      >
                        <Truck size={14} />
                        Ship with Delhivery
                      </button>
                    )
                  )}
                </div>

                {activeSelectedOrder.delhivery?.isShipped && (
                  <div className="space-y-3 border-t border-neutral-200 pt-3">
                    <div className="flex flex-wrap gap-4 text-xs font-mono text-neutral-600">
                      <span>
                        Current Hub:{' '}
                        <strong className="text-black">
                          {activeSelectedOrder.delhivery.location || 'Origin Warehouse'}
                        </strong>
                      </span>
                      <span>
                        Courier Status:{' '}
                        <strong className="text-black">
                          {activeSelectedOrder.delhivery.status || 'Manifested'}
                        </strong>
                      </span>
                      <span>
                        Last Synced:{' '}
                        <strong className="text-black">
                          {formatDateTime(activeSelectedOrder.delhivery.lastTrackedAt)}
                        </strong>
                      </span>
                    </div>

                    {Array.isArray(activeSelectedOrder.delhivery.trackingHistory) &&
                      activeSelectedOrder.delhivery.trackingHistory.length > 0 && (
                        <div className="space-y-2.5 pl-2 border-l-2 border-neutral-300">
                          {activeSelectedOrder.delhivery.trackingHistory.map(
                            (event, idx) => (
                              <div key={`${event.timestamp}-${idx}`} className="pl-3">
                                <p className="text-xs font-bold text-black">
                                  {event.status}
                                  {event.location ? ` · ${event.location}` : ''}
                                </p>
                                {event.remarks && (
                                  <p className="text-xs text-neutral-600">
                                    {event.remarks}
                                  </p>
                                )}
                                <p className="text-[11px] font-mono text-neutral-500">
                                  {formatDateTime(event.timestamp)}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 mb-3">
                  Items Ordered ({activeSelectedOrder.items?.length || 0})
                </h3>
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl overflow-hidden">
                  <div className="divide-y divide-neutral-200">
                    {(activeSelectedOrder.items || []).map((item, idx) => (
                      <div
                        key={`${item.itemId || idx}-${item.name}`}
                        className="p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-11 h-11 rounded-lg object-cover border border-neutral-200 bg-white shrink-0"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-lg border border-neutral-200 bg-white flex items-center justify-center shrink-0">
                                <Package size={16} className="text-neutral-400" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-black font-bold text-sm truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-neutral-500 font-mono">
                                Qty: {item.qty} × ₹{item.unitPrice} · {item.size || 'Free Size'} ·{' '}
                                {item.weightGrams || 100}g
                              </p>
                            </div>
                          </div>
                          <p className="font-mono font-bold text-black shrink-0">
                            ₹{Number(item.lineTotal || 0).toLocaleString('en-IN')}
                          </p>
                        </div>

                        {Array.isArray(item.selectedItems) && item.selectedItems.length > 0 && (
                          <div className="ml-0 sm:ml-14 p-3 rounded-xl bg-white border border-neutral-200 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-600">
                                Picked Socks ({item.selectedItems.reduce((s, p) => s + (p.qty || 1), 0)} Pairs / Box)
                              </span>
                              {item.selectedItems[0]?.categoryName && (
                                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#028f99]/10 text-[#028f99] border border-[#028f99]/25">
                                  {item.selectedItems[0].categoryName}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {item.selectedItems.map((sub, sIdx) => (
                                <div
                                  key={`${sub.productId || sIdx}-${sub.name}`}
                                  className="flex items-center gap-2 p-1.5 rounded-lg bg-neutral-50 border border-neutral-200/80 min-w-0"
                                >
                                  {sub.image ? (
                                    <img
                                      src={sub.image}
                                      alt={sub.name}
                                      className="w-8 h-8 rounded object-contain bg-white border border-neutral-200 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-8 h-8 rounded bg-white border border-neutral-200 flex items-center justify-center shrink-0">
                                      <Package size={12} className="text-neutral-400" />
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-neutral-900 truncate">
                                      {sub.name}
                                    </p>
                                    <p className="text-[10px] font-mono text-neutral-500 truncate">
                                      ×{sub.qty}
                                      {item.qty > 1 ? ` (Total ×${sub.qty * item.qty})` : ''}
                                      {sub.skuCode ? ` · ${sub.skuCode}` : ''}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
