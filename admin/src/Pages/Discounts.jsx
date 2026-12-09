import { useState, useEffect } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import {
  useGetDiscountsQuery,
  useCreateDiscountMutation,
  useUpdateDiscountMutation,
  useToggleDiscountStatusMutation,
  useDeleteDiscountMutation,
} from '../store/api/discountApi.js';

const PAGE_SIZE = 10;

const emptyForm = {
  code: '',
  type: 'percentage',
  value: 15,
  minOrderValue: 999,
  usageLimit: 100,
  expiresAt: '2026-12-31',
  description: '',
  isActive: true,
};

export default function Discounts() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expiryFilter, setExpiryFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    ...(statusFilter !== 'All'
      ? { isActive: statusFilter === 'Active' ? 'true' : 'false' }
      : {}),
    ...(expiryFilter !== 'All' ? { expiry: expiryFilter } : {}),
    ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
  };

  const { data: discountsRes, isLoading, isFetching, isError, refetch } =
    useGetDiscountsQuery(queryParams);
  const [createDiscount, { isLoading: isCreating }] = useCreateDiscountMutation();
  const [updateDiscount, { isLoading: isUpdating }] = useUpdateDiscountMutation();
  const [toggleStatus, { isLoading: isToggling }] = useToggleDiscountStatusMutation();
  const [deleteDiscount] = useDeleteDiscountMutation();

  const discounts = discountsRes?.data || [];
  const totalPages = discountsRes?.totalPages || 1;
  const stats = discountsRes?.stats || {
    total: discountsRes?.total ?? discounts.length,
    activeCount: 0,
    inactiveCount: 0,
  };

  const handleFilterChange = (next) => {
    setStatusFilter(next);
    setPage(1);
  };

  const handleExpiryFilterChange = (next) => {
    setExpiryFilter(next);
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingDiscount(null);
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const handleOpenEdit = (disc) => {
    setEditingDiscount(disc);
    setFormData({
      code: disc.code || '',
      type: disc.type || 'percentage',
      value: disc.value ?? 15,
      minOrderValue: disc.minOrderValue ?? 0,
      usageLimit: disc.usageLimit ?? 100,
      expiresAt: disc.expiresAt ? new Date(disc.expiresAt).toISOString().slice(0, 10) : '2026-12-31',
      description: disc.description || '',
      isActive: disc.isActive ?? true,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      code: formData.code.toUpperCase().trim(),
      value: Number(formData.value),
      minOrderValue: Number(formData.minOrderValue),
      usageLimit: Number(formData.usageLimit),
      isActive: Boolean(formData.isActive),
    };

    try {
      if (editingDiscount) {
        await updateDiscount({ id: editingDiscount._id, ...payload }).unwrap();
        toast.success(`Promo code ${payload.code} updated!`);
      } else {
        await createDiscount(payload).unwrap();
        toast.success(`Promo code ${payload.code} created!`);
        setPage(1);
      }
      setModalOpen(false);
      setFormData(emptyForm);
      setEditingDiscount(null);
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleStatus = async (disc) => {
    try {
      const res = await toggleStatus(disc._id).unwrap();
      toast.success(res.message || 'Status updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status');
    }
  };

  const handleSoftDelete = async (disc) => {
    const res = await Swal.fire({
      title: `Delete ${disc.code}?`,
      text: 'This promo code will be deactivated and removed from the list.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Yes, Delete',
    });
    if (!res.isConfirmed) return;

    try {
      await deleteDiscount(disc._id).unwrap();
      toast.success(`Promo code ${disc.code} deleted`);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete promo code');
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#deded8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              MARKETING &amp; OFFERS
            </span>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-widest">
              PROMOTIONS
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            DISCOUNT CODES
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="bg-white border border-[#deded8] px-3.5 py-2 rounded-xl text-xs font-mono">
              Total: <strong className="text-neutral-900 font-bold">{stats.total}</strong>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2 rounded-xl text-xs font-mono">
              Active: <strong className="font-bold">{stats.activeCount}</strong>
            </div>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Plus size={16} />
            <span>Create Promo Code</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Active Status DDL */}
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              Status:
            </label>
            <select
              value={statusFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="px-3.5 py-2 text-xs font-mono font-bold bg-[#f7f7f4] border border-[#deded8] rounded-xl text-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="All">All Status ({stats.total})</option>
              <option value="Active">Active ({stats.activeCount})</option>
              <option value="Inactive">Inactive ({stats.inactiveCount})</option>
            </select>
          </div>

          {/* Expiry Status DDL */}
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              Expiry:
            </label>
            <select
              value={expiryFilter}
              onChange={(e) => handleExpiryFilterChange(e.target.value)}
              className="px-3.5 py-2 text-xs font-mono font-bold bg-[#f7f7f4] border border-[#deded8] rounded-xl text-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="All">All Expiry</option>
              <option value="non-expired">Non-Expired</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>

        <div className="relative min-w-[280px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by code or description..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
          />
        </div>
      </div>

      {/* Discounts Table */}
      <div className="bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden relative">
        {isFetching && !isLoading && (
          <div className="absolute top-3 right-4 z-10 flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 bg-white/90 px-2.5 py-1 rounded-lg border border-[#deded8]">
            <Loader2 size={12} className="animate-spin" />
            <span>Updating...</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7f7f4] text-neutral-500 font-mono text-xs uppercase tracking-wider border-b border-[#deded8]">
              <tr>
                <th className="py-4 px-5">Promo Code</th>
                <th className="py-4 px-5">Discount</th>
                <th className="py-4 px-5">Min. Order</th>
                <th className="py-4 px-5">Usage</th>
                <th className="py-4 px-5">Expiry Date</th>
                <th className="py-4 px-5 text-center">Status</th>
                <th className="py-4 px-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#deded8]/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-neutral-500 font-mono text-sm">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin text-[#028f99]" />
                      <span>Loading discount codes...</span>
                    </div>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center font-mono text-sm text-red-600">
                    Failed to load discount codes.{' '}
                    <button
                      type="button"
                      onClick={refetch}
                      className="underline font-bold cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : discounts.length > 0 ? (
                discounts.map((disc) => {
                  const isExpired = disc.expiresAt && new Date(disc.expiresAt) < new Date();
                  return (
                    <tr key={disc._id} className="hover:bg-[#f7f7f4]/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-2 font-mono font-bold text-neutral-900 text-sm tracking-wider">
                          <Tag size={15} className="text-[#028f99] shrink-0" />
                          <span>{disc.code}</span>
                        </div>
                        {disc.description && (
                          <div className="text-xs text-neutral-500 mt-1 max-w-[260px] truncate">
                            {disc.description}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-5 font-heading font-extrabold text-neutral-900 text-sm whitespace-nowrap">
                        {disc.type === 'percentage' ? `${disc.value}% OFF` : `₹${disc.value} FLAT`}
                      </td>
                      <td className="py-4 px-5 font-mono text-xs font-bold text-neutral-800 whitespace-nowrap">
                        ₹{(disc.minOrderValue ?? 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-4 px-5 font-mono text-xs font-bold text-neutral-700 whitespace-nowrap">
                        {disc.usedCount ?? 0} / {disc.usageLimit}
                      </td>
                      <td className="py-4 px-5 font-mono text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-neutral-700">
                          <Calendar size={13} className="text-neutral-400" />
                          <span>
                            {disc.expiresAt
                              ? new Date(disc.expiresAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : '—'}
                          </span>
                        </div>
                        {isExpired && (
                          <span className="inline-block mt-1 text-[10px] font-mono font-bold text-rose-600 uppercase">
                            Expired
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-center">
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => handleToggleStatus(disc)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
                            disc.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              disc.isActive ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <div
                          className={`text-[10px] font-mono font-bold mt-1 ${
                            disc.isActive ? 'text-emerald-600' : 'text-neutral-400'
                          }`}
                        >
                          {disc.isActive ? 'Active' : 'Inactive'}
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(disc)}
                            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer"
                            title="Edit Code"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSoftDelete(disc)}
                            className="p-2 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Delete Code"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-neutral-400 font-mono text-sm">
                    No discount codes found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Backend Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#deded8] bg-[#f7f7f4]">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all ${
                    p === page ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-3xl w-full max-w-lg border border-[#deded8] shadow-2xl p-7">
            <div className="flex items-center justify-between pb-4 border-b border-[#deded8]">
              <h3 className="font-bold text-lg text-neutral-900 font-heading uppercase tracking-tight">
                {editingDiscount ? `Edit ${editingDiscount.code}` : 'Create Promo Code'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="py-5 space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. BLCK20"
                  className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl font-mono font-bold uppercase text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                    Discount Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl text-sm font-mono focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                    Value *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={formData.type === 'percentage' ? 100 : undefined}
                    required
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                    Min. Order (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minOrderValue}
                    onChange={(e) => setFormData({ ...formData, minOrderValue: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                    Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>

                <label className="flex items-center justify-between px-3.5 py-2.5 border border-[#deded8] rounded-xl cursor-pointer">
                  <span className="text-xs font-semibold text-neutral-700 uppercase tracking-wider font-mono">
                    Active
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(formData.isActive)}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 accent-emerald-600 cursor-pointer"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1 font-mono">
                  Description
                </label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional details for internal reference..."
                  className="w-full px-3.5 py-2.5 border border-[#deded8] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#deded8]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#deded8] text-xs font-mono font-bold uppercase text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="px-6 py-2.5 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-mono font-bold uppercase tracking-wider cursor-pointer disabled:opacity-60 inline-flex items-center gap-2"
                >
                  {(isCreating || isUpdating) && <Loader2 size={14} className="animate-spin" />}
                  <span>{editingDiscount ? 'Update Code' : 'Publish Code'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
