import { useEffect, useState } from 'react';
import {
  Search,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  RefreshCw,
  Trash2,
  MessageSquare,
} from 'lucide-react';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import StatusBadge from '../Components/StatusBadge.jsx';
import {
  useGetEnquiriesQuery,
  useUpdateEnquiryStatusMutation,
  useDeleteEnquiryMutation,
} from '../store/api/enquiryApi.js';

const STATUS_OPTIONS = ['All', 'New', 'In Progress', 'Resolved'];

const formatDateTime = (dateValue) => {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function Enquiries() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: enquiriesRes, isLoading, isFetching, refetch } = useGetEnquiriesQuery({
    status: statusFilter,
    search: debouncedSearch || undefined,
  });

  const [updateEnquiryStatusMutation, { isLoading: isUpdating }] =
    useUpdateEnquiryStatusMutation();
  const [deleteEnquiryMutation] = useDeleteEnquiryMutation();

  const enquiries = enquiriesRes?.data || [];
  const stats = enquiriesRes?.stats || {
    total: 0,
    newCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateEnquiryStatusMutation({ id, status }).unwrap();
      toast.success(`Enquiry marked as ${status}`);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update enquiry status');
    }
  };

  const handleDelete = async (enq) => {
    const res = await Swal.fire({
      title: `Delete ${enq.enquiryCode || 'Enquiry'}?`,
      text: `Message from "${enq.name}" will be removed.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Yes, Delete',
    });
    if (!res.isConfirmed) return;

    try {
      await deleteEnquiryMutation(enq._id).unwrap();
      toast.success('Enquiry deleted');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete enquiry');
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#deded8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              SUPPORT &amp; MESSAGES
            </span>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-widest">
              LIVE INBOX
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            CONTACT ENQUIRIES
          </h1>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="text-xs font-mono text-neutral-600 bg-white border border-[#deded8] px-4 py-2.5 rounded-xl shadow-xs">
            New Unresolved:{' '}
            <strong className="text-amber-600 font-bold">{stats.newCount}</strong>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-black text-xs font-mono font-bold uppercase tracking-wider hover:bg-neutral-100 transition-colors disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filter (Dropdown DDL) & Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label
            htmlFor="admin-enquiries-filter-ddl"
            className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap"
          >
            Filter Status
          </label>
          <select
            id="admin-enquiries-filter-ddl"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 min-w-[180px] rounded-xl border border-neutral-300 bg-neutral-50 px-3.5 text-xs font-mono font-bold uppercase tracking-wider text-black focus:outline-none focus:border-black cursor-pointer"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st === 'All' ? `All (${stats.total})` : st}
              </option>
            ))}
          </select>
        </div>

        <div className="relative min-w-[260px] sm:w-80">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, name, email, subject..."
            className="w-full h-10 pl-10 pr-4 text-xs border border-[#deded8] rounded-xl bg-neutral-50 focus:outline-none focus:border-black font-mono"
          />
        </div>
      </div>

      {/* Enquiries List */}
      <div className="space-y-5">
        {isLoading ? (
          <div className="bg-white border border-[#deded8] rounded-2xl p-14 text-center text-neutral-400 font-mono text-xs uppercase tracking-wider">
            Loading enquiries...
          </div>
        ) : enquiries.length > 0 ? (
          enquiries.map((enq) => (
            <div
              key={enq._id}
              className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs hover:shadow-sm transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#deded8]/60">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#040d12] text-white flex items-center justify-center font-bold text-sm font-heading uppercase shrink-0">
                    {enq.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <div className="font-bold text-base text-neutral-900 font-heading">
                      {enq.name}
                    </div>
                    <div className="text-xs text-neutral-500 font-mono flex items-center gap-1.5 mt-0.5">
                      <Mail size={12} className="text-neutral-400" />
                      <span>{enq.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="text-xs font-mono text-neutral-400 flex items-center gap-1.5">
                    <Calendar size={13} />
                    <span>{formatDateTime(enq.createdAt)}</span>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>
              </div>

              {/* Subject & Message */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-neutral-800 font-heading">
                  {enq.subject}
                </h4>
                <p className="text-sm text-neutral-700 mt-2 leading-relaxed bg-[#f7f7f4] p-4 rounded-xl border border-[#deded8]/70 font-sans whitespace-pre-line">
                  {enq.message}
                </p>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs font-mono text-neutral-500 font-semibold">
                  ID: {enq.enquiryCode || enq._id.slice(-6).toUpperCase()}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {enq.status !== 'In Progress' && enq.status !== 'Resolved' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleStatusChange(enq._id, 'In Progress')}
                      className="px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <Clock size={14} />
                      <span>In Progress</span>
                    </button>
                  )}
                  {enq.status !== 'Resolved' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleStatusChange(enq._id, 'Resolved')}
                      className="px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <CheckCircle2 size={14} />
                      <span>Resolve</span>
                    </button>
                  )}
                  <a
                    href={`mailto:${enq.email}?subject=Re: ${encodeURIComponent(enq.subject || '')}`}
                    className="px-4 py-1.5 text-xs font-mono font-bold uppercase tracking-wider bg-neutral-900 text-white hover:bg-black rounded-lg transition-colors flex items-center gap-1.5 shadow-xs no-underline"
                  >
                    <Mail size={13} />
                    <span>Reply</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(enq)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                    title="Delete enquiry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white border border-[#deded8] rounded-2xl p-14 text-center text-neutral-500 font-mono text-sm space-y-2">
            <MessageSquare size={26} className="mx-auto opacity-35" />
            <p className="font-bold text-neutral-800">No contact enquiries found.</p>
            <p className="text-xs text-neutral-400">
              Messages submitted from the Contact Us page will appear here live.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
