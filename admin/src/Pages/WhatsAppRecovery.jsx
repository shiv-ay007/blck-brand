import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  Clock,
  Loader2,
  MessageCircle,
  Play,
  RefreshCw,
  Send,
  ShoppingCart,
  AlertTriangle,
} from 'lucide-react';
import {
  useGetAbandonedCartsQuery,
  useRunDueAbandonedRemindersMutation,
  useSendAbandonedReminderMutation,
  useSendTestWhatsAppMutation,
} from '../store/api/whatsappApi.js';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'reminded', label: 'WhatsApp Sent' },
  { key: 'recovered', label: 'Recovered' },
  { key: 'failed', label: 'Failed' },
];

const formatDateTime = (val) => {
  if (!val) return '—';
  return new Date(val).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function WhatsAppRecovery() {
  const [activeTab, setActiveTab] = useState('all');
  const [testPhone, setTestPhone] = useState('');
  const [testName, setTestName] = useState('Shivam');
  const [testType, setTestType] = useState('abandoned');
  const [remindingId, setRemindingId] = useState(null);

  const { data, isLoading, isFetching, refetch } = useGetAbandonedCartsQuery({
    status: activeTab,
  });
  const [sendReminder] = useSendAbandonedReminderMutation();
  const [runDue, { isLoading: isRunningDue }] = useRunDueAbandonedRemindersMutation();
  const [sendTest, { isLoading: isSendingTest }] = useSendTestWhatsAppMutation();

  const carts = data?.data || [];
  const stats = data?.stats || { pending: 0, reminded: 0, recovered: 0, failed: 0 };
  const cfg = data?.config || {};

  const handleManualRemind = async (id) => {
    setRemindingId(id);
    try {
      const res = await sendReminder(id).unwrap();
      toast.success(res?.message || 'WhatsApp reminder sent!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send WhatsApp reminder');
    } finally {
      setRemindingId(null);
    }
  };

  const handleRunDue = async () => {
    try {
      await runDue().unwrap();
      toast.success('Processed due abandoned cart reminders');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to process due reminders');
    }
  };

  const handleTestSubmit = async (e) => {
    e.preventDefault();
    if (!testPhone.trim()) {
      toast.error('Enter a 10-digit WhatsApp number');
      return;
    }
    try {
      const res = await sendTest({
        phone: testPhone.trim(),
        name: testName.trim() || 'Customer',
        campaignType: testType,
      }).unwrap();
      toast.success(res?.message || 'Test WhatsApp message sent!');
    } catch (err) {
      toast.error(err?.data?.message || 'Test WhatsApp failed');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-[#028f99]">
            <MessageCircle size={13} />
            AiSensy WhatsApp Automation
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 font-heading tracking-tight mt-0.5">
            WhatsApp &amp; Cart Recovery
          </h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleRunDue}
            disabled={isRunningDue}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#028f99] hover:bg-[#027780] text-white text-xs font-mono font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60"
          >
            {isRunningDue ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            <span>Process Due Now</span>
          </button>

          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#deded8] hover:border-neutral-400 text-neutral-800 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer"
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Config Status + Test Sender */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#deded8] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-neutral-900 font-mono uppercase tracking-wider">
              AiSensy Configuration Status
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold ${
                cfg.hasApiKey
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {cfg.hasApiKey ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
              {cfg.hasApiKey ? 'AISENSY_API_KEY Connected' : 'AISENSY_API_KEY Missing in .env'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#fafaf7] border border-[#ecece6]">
              <span className="block text-[10px] font-mono uppercase text-neutral-500">
                Abandoned Cart Campaign
              </span>
              <strong className="block font-mono text-neutral-900 mt-1 truncate">
                {cfg.abandonedCampaign || 'Not set'}
              </strong>
              <span className="text-[11px] text-neutral-500">
                Delay: {cfg.abandonedDelayMinutes || 15} mins
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#fafaf7] border border-[#ecece6]">
              <span className="block text-[10px] font-mono uppercase text-neutral-500">
                Order Confirmed Campaign
              </span>
              <strong className="block font-mono text-neutral-900 mt-1 truncate">
                {cfg.orderCampaign || 'Not set'}
              </strong>
              <span className="text-[11px] text-neutral-500">Auto on payment</span>
            </div>

            <div className="p-3 rounded-xl bg-[#fafaf7] border border-[#ecece6]">
              <span className="block text-[10px] font-mono uppercase text-neutral-500">
                Order Shipped Campaign
              </span>
              <strong className="block font-mono text-neutral-900 mt-1 truncate">
                {cfg.shippedCampaign || 'Not set'}
              </strong>
              <span className="text-[11px] text-neutral-500">Auto on Delhivery ship</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#04161d] text-white/85 text-xs space-y-1.5">
            <p className="font-mono font-bold text-[#7CC5BE] text-[11px] uppercase">
              Template Parameters Order (AiSensy Dashboard):
            </p>
            <p className="font-mono text-[11px]">
              • <strong>Abandoned Cart:</strong> {`{{1}} FirstName, {{2}} Items, {{3}} ₹Total, {{4}} RecoveryURL`}
            </p>
            <p className="font-mono text-[11px]">
              • <strong>Order Confirmed:</strong> {`{{1}} FirstName, {{2}} OrderNo, {{3}} Items, {{4}} ₹Total`}
            </p>
            <p className="font-mono text-[11px]">
              • <strong>Order Shipped:</strong> {`{{1}} FirstName, {{2}} OrderNo, {{3}} AWB, {{4}} TrackURL`}
            </p>
          </div>
        </div>

        {/* Send Test WhatsApp */}
        <form
          onSubmit={handleTestSubmit}
          className="lg:col-span-5 bg-white border border-[#deded8] rounded-2xl p-5 flex flex-col justify-between gap-3"
        >
          <div>
            <h2 className="text-sm font-bold text-neutral-900 font-mono uppercase tracking-wider mb-1">
              Test AiSensy Message
            </h2>
            <p className="text-xs text-neutral-500 mb-3">
              Verify your API key &amp; approved campaign directly on any WhatsApp number.
            </p>

            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="9899733351"
                  className="px-3.5 py-2 text-xs border border-[#deded8] rounded-xl font-mono focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
                <input
                  type="text"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="Customer name"
                  className="px-3.5 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <select
                value={testType}
                onChange={(e) => setTestType(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#deded8] rounded-xl bg-white font-mono focus:outline-none focus:ring-1 focus:ring-neutral-900"
              >
                <option value="abandoned">Campaign: Abandoned Cart ({cfg.abandonedCampaign || 'unset'})</option>
                <option value="order">Campaign: Order Confirmed ({cfg.orderCampaign || 'unset'})</option>
                <option value="shipped">Campaign: Order Shipped ({cfg.shippedCampaign || 'unset'})</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSendingTest}
            className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isSendingTest ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            <span>Send Test WhatsApp</span>
          </button>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#deded8] rounded-2xl p-4">
          <span className="text-[11px] font-mono uppercase text-neutral-500">Queued / Pending</span>
          <strong className="block text-2xl font-black text-neutral-900 mt-1">{stats.pending}</strong>
        </div>
        <div className="bg-white border border-[#deded8] rounded-2xl p-4">
          <span className="text-[11px] font-mono uppercase text-[#028f99]">WhatsApp Sent</span>
          <strong className="block text-2xl font-black text-[#028f99] mt-1">{stats.reminded}</strong>
        </div>
        <div className="bg-white border border-[#deded8] rounded-2xl p-4">
          <span className="text-[11px] font-mono uppercase text-emerald-600">Recovered Orders</span>
          <strong className="block text-2xl font-black text-emerald-600 mt-1">{stats.recovered}</strong>
        </div>
        <div className="bg-white border border-[#deded8] rounded-2xl p-4">
          <span className="text-[11px] font-mono uppercase text-rose-600">Failed</span>
          <strong className="block text-2xl font-black text-rose-600 mt-1">{stats.failed}</strong>
        </div>
      </div>

      {/* Tabs + Table */}
      <div className="bg-white border border-[#deded8] rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-[#ecece6] flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                activeTab === tab.key
                  ? 'bg-neutral-900 text-white'
                  : 'bg-[#f7f7f4] text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="py-14 flex items-center justify-center gap-2 text-xs font-mono text-neutral-500">
            <Loader2 size={16} className="animate-spin text-[#028f99]" />
            <span>Loading abandoned checkouts...</span>
          </div>
        ) : carts.length === 0 ? (
          <div className="py-14 text-center space-y-2 text-neutral-400">
            <ShoppingCart size={28} className="mx-auto opacity-50" />
            <p className="text-xs font-mono">No abandoned checkouts found in this filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fafaf7] border-b border-[#ecece6] text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Cart Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Schedule / Sent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ecece6]">
                {carts.map((cart) => (
                  <tr key={cart._id} className="hover:bg-[#fafaf7]">
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-bold text-neutral-900">{cart.customerName || 'Customer'}</p>
                      <p className="font-mono text-neutral-600">+91 {cart.phone}</p>
                      {cart.email && <p className="text-[11px] text-neutral-400">{cart.email}</p>}
                    </td>
                    <td className="px-4 py-3.5 align-top max-w-xs">
                      <div className="space-y-1">
                        {(cart.items || []).map((it, idx) => (
                          <div key={idx}>
                            <p className="font-semibold text-neutral-800">
                              {it.name} ×{it.qty}
                            </p>
                            {it.customSelectionText && (
                              <p className="text-[10px] text-[#028f99]">
                                Picks: {it.customSelectionText}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top font-mono font-bold text-neutral-900">
                      ₹{Number(cart.subtotal || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3.5 align-top font-mono text-[11px] text-neutral-500 space-y-0.5">
                      <p className="inline-flex items-center gap-1">
                        <Clock size={11} /> Active: {formatDateTime(cart.lastActivityAt)}
                      </p>
                      {cart.remindedAt ? (
                        <p className="text-[#028f99]">Sent: {formatDateTime(cart.remindedAt)}</p>
                      ) : (
                        <p>Due: {formatDateTime(cart.reminderScheduledFor)}</p>
                      )}
                      {cart.recoveredOrderNumber && (
                        <p className="text-emerald-600 font-bold">
                          Order: {cart.recoveredOrderNumber}
                        </p>
                      )}
                      {cart.lastError && (
                        <p className="text-rose-600 truncate max-w-[200px]" title={cart.lastError}>
                          Err: {cart.lastError}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          cart.status === 'recovered'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : cart.status === 'reminded'
                              ? 'bg-[#028f99]/10 text-[#028f99] border border-[#028f99]/25'
                              : cart.status === 'failed'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {cart.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-top text-right">
                      {cart.status !== 'recovered' && (
                        <button
                          type="button"
                          disabled={remindingId === cart._id}
                          onClick={() => handleManualRemind(cart._id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-[#028f99] text-white text-[11px] font-mono font-bold uppercase cursor-pointer disabled:opacity-50"
                        >
                          {remindingId === cart._id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Send size={12} />
                          )}
                          <span>Send Now</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
