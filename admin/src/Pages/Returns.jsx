import { useState } from 'react';
import {
  CheckCircle2,
  IndianRupee,
  Loader2,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Truck,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../Components/StatusBadge.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import {
  useApproveReturnMutation,
  useGetAdminReturnsQuery,
  useInitiateReturnRefundMutation,
  useMarkReturnReceivedMutation,
  useRejectReturnMutation,
  useTrackAdminReturnMutation,
} from '../store/api/returnApi';

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Returns() {
  const { data: returnsRes, isLoading, isError, refetch } = useGetAdminReturnsQuery(undefined, {
    pollingInterval: 30000,
  });
  const [approveReturn, { isLoading: isApproving }] = useApproveReturnMutation();
  const [rejectReturn, { isLoading: isRejecting }] = useRejectReturnMutation();
  const [markReceived, { isLoading: isMarkingReceived }] = useMarkReturnReceivedMutation();
  const [initiateRefund, { isLoading: isRefunding }] = useInitiateReturnRefundMutation();
  const [trackReturn] = useTrackAdminReturnMutation();
  const [busyReturnId, setBusyReturnId] = useState(null);
  const returns = returnsRes?.data || [];

  const runAction = async (returnRequest, action, confirmOptions) => {
    const confirmation = await Swal.fire({
      showCancelButton: true,
      confirmButtonColor: '#040d12',
      ...confirmOptions,
    });
    if (!confirmation.isConfirmed) return;

    setBusyReturnId(returnRequest._id);
    try {
      const response = await action(returnRequest._id).unwrap();
      toast.success(response.message || 'Return updated');
    } catch (error) {
      toast.error(error?.data?.message || 'Could not update return');
    } finally {
      setBusyReturnId(null);
    }
  };

  const handleReject = async (returnRequest) => {
    const confirmation = await Swal.fire({
      title: 'Reject return request?',
      input: 'text',
      inputLabel: 'Reason (shown to customer)',
      inputPlaceholder: 'Add a short reason',
      showCancelButton: true,
      confirmButtonColor: '#040d12',
      confirmButtonText: 'Reject Request',
    });
    if (!confirmation.isConfirmed) return;
    setBusyReturnId(returnRequest._id);
    try {
      const response = await rejectReturn({
        id: returnRequest._id,
        adminNote: confirmation.value || 'Return request rejected by admin',
      }).unwrap();
      toast.success(response.message || 'Return rejected');
    } catch (error) {
      toast.error(error?.data?.message || 'Could not reject return');
    } finally {
      setBusyReturnId(null);
    }
  };

  const handleTrack = async (returnRequest) => {
    setBusyReturnId(returnRequest._id);
    try {
      const response = await trackReturn(returnRequest._id).unwrap();
      toast.success(response.message || 'Return tracking synced');
    } catch (error) {
      toast.error(error?.data?.message || 'Could not sync Delhivery return tracking');
    } finally {
      setBusyReturnId(null);
    }
  };

  const handleReceived = (returnRequest) =>
    runAction(returnRequest, (id) => markReceived({ id }), {
      title: 'Confirm returned items received?',
      text: 'Confirm only after the parcel has arrived and the items have been inspected.',
      icon: 'question',
      confirmButtonText: 'Mark Received',
    });

  const handleApprove = (returnRequest) =>
    runAction(returnRequest, (id) => approveReturn(id), {
      title: returnRequest.status === 'Pickup Failed' ? 'Retry Delhivery pickup?' : 'Approve return & schedule pickup?',
      text: 'This will create a Delhivery reverse pickup using your configured return warehouse address.',
      icon: 'question',
      confirmButtonText: returnRequest.status === 'Pickup Failed' ? 'Retry Pickup' : 'Approve & Schedule',
    });

  const handleRefund = (returnRequest) =>
    runAction(returnRequest, (id) => initiateRefund(id), {
      title: 'Initiate Razorpay refund?',
      text: `Refund ${formatINR(returnRequest.amount)} to the original payment method. This cannot be undone.`,
      icon: 'warning',
      confirmButtonText: 'Initiate Refund',
    });

  const busy = isApproving || isRejecting || isMarkingReceived || isRefunding;

  return (
    <div className="space-y-8 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#deded8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              POST-PURCHASE &amp; SUPPORT
            </span>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-widest">
              RETURNS &amp; REFUNDS
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            RETURN MANAGEMENT
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            Approve to schedule Delhivery pickup, inspect receipt, then initiate the Razorpay refund.
          </p>
        </div>
        <button
          type="button"
          onClick={refetch}
          className="inline-flex items-center gap-2 self-start px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-xs font-mono font-bold uppercase"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-[#deded8] flex items-center justify-between">
          <h2 className="text-base font-bold font-heading uppercase tracking-wider text-neutral-900">
            Customer Return Requests
          </h2>
          <span className="text-xs font-mono text-neutral-500">
            {returns.filter((item) => !['Refunded', 'Rejected'].includes(item.status)).length} active
          </span>
        </div>

        {isError && (
          <div className="p-5 flex items-center justify-between text-sm text-rose-700">
            Unable to load return requests.
            <button type="button" onClick={refetch} className="underline">Retry</button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7f7f4] text-neutral-500 font-mono text-xs uppercase tracking-wider border-b border-[#deded8]">
              <tr>
                <th className="py-4 px-5">Return / Date</th>
                <th className="py-4 px-5">Order</th>
                <th className="py-4 px-5">Customer &amp; Items</th>
                <th className="py-4 px-5">Reason / Pickup AWB</th>
                <th className="py-4 px-5">Refund</th>
                <th className="py-4 px-5">Status</th>
                <th className="py-4 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#deded8]/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-neutral-500">
                    <Loader2 className="inline animate-spin mr-2" size={16} /> Loading return requests...
                  </td>
                </tr>
              ) : returns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-neutral-400 font-mono">
                    No return requests yet.
                  </td>
                </tr>
              ) : returns.map((request) => {
                const isBusy = busyReturnId === request._id || (busy && busyReturnId === request._id);
                return (
                  <tr key={request._id} className="align-top hover:bg-[#f7f7f4]/60">
                    <td className="py-4 px-5 font-mono font-bold text-neutral-900">
                      {request.returnNumber}
                      <div className="text-xs text-neutral-400 font-normal mt-1">
                        {new Date(request.createdAt).toLocaleDateString('en-IN')}
                      </div>
                    </td>
                    <td className="py-4 px-5 font-mono text-[#028f99] font-bold">
                      {request.orderNumber}
                    </td>
                    <td className="py-4 px-5 min-w-48">
                      <div className="font-bold text-neutral-900">
                        {request.customerSnapshot?.name || 'Customer'}
                      </div>
                      <div className="text-xs text-neutral-500 mt-1">
                        {request.items?.map((item) => `${item.name} ×${item.qty}`).join(', ')}
                      </div>
                    </td>
                    <td className="py-4 px-5 min-w-56">
                      <div className="text-xs text-neutral-700 bg-[#f7f7f4] p-2 rounded-lg border border-[#deded8]/70">
                        {request.reason}
                      </div>
                      {request.delhivery?.awb && (
                        <div className="mt-2 text-[11px] font-mono text-neutral-500">
                          AWB: <strong className="text-neutral-800">{request.delhivery.awb}</strong>
                          <span className="ml-1">· {request.delhivery.status}</span>
                          {request.delhivery.trackingHistory?.length > 0 && (
                            <div className="mt-1 text-[10px] text-neutral-600">
                              {request.delhivery.trackingHistory[request.delhivery.trackingHistory.length - 1].remarks}
                            </div>
                          )}
                        </div>
                      )}
                      {request.adminNote && (
                        <div className="mt-1 text-[11px] text-rose-700">{request.adminNote}</div>
                      )}
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <div className="font-mono font-bold text-neutral-900">{formatINR(request.amount)}</div>
                      <div className="text-xs text-neutral-500 mt-1">
                        {request.refund?.status === 'Not Initiated'
                          ? 'Awaiting return receipt'
                          : `Razorpay: ${request.refund?.status}`}
                      </div>
                      {request.refund?.gatewayRefundId && (
                        <div className="text-[10px] font-mono text-neutral-400 mt-1">
                          {request.refund.gatewayRefundId}
                        </div>
                      )}
                      {request.refund?.failureReason && (
                        <div className="text-[10px] text-rose-700 mt-1 whitespace-normal">
                          {request.refund.failureReason}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="py-4 px-5 text-right min-w-48">
                      <div className="flex flex-wrap justify-end gap-2">
                        {['Requested', 'Pickup Failed'].includes(request.status) && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleApprove(request)}
                              className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase bg-neutral-900 text-white rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <CheckCircle2 size={12} />
                              {request.status === 'Pickup Failed' ? 'Retry Pickup' : 'Approve & Pickup'}
                            </button>
                            {request.status === 'Requested' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReject(request)}
                                className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase text-rose-700 border border-rose-200 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                              >
                                <XCircle size={12} /> Reject
                              </button>
                            )}
                          </>
                        )}
                        {['Pickup Scheduled', 'In Transit'].includes(request.status) && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleTrack(request)}
                              className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase border border-neutral-300 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <Truck size={12} /> Track
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleReceived(request)}
                              className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <PackageCheck size={12} /> Mark Received
                            </button>
                          </>
                        )}
                        {request.status === 'Received' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRefund(request)}
                            className="px-3 py-1.5 text-[10px] font-mono font-bold uppercase bg-neutral-900 text-white rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                          >
                            <IndianRupee size={12} /> Initiate Refund
                          </button>
                        )}
                        {request.status === 'Refund Processing' && (
                          <span className="text-[10px] font-mono uppercase text-amber-700 inline-flex items-center gap-1.5">
                            <Loader2 size={12} className="animate-spin" /> Awaiting Razorpay
                          </span>
                        )}
                        {['Refunded', 'Rejected'].includes(request.status) && (
                          <span className="text-[10px] font-mono font-bold uppercase text-neutral-400 inline-flex items-center gap-1">
                            <RotateCcw size={12} /> Closed
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
