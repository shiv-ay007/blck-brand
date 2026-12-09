import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import ComboModal from './ComboModal.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

const PAGE_SIZE = 10;

export default function ComboCatalogPage({
  sectionLabel,
  pageTitle,
  itemLabel,
  detailBasePath,
  exactProducts = null,
  minProducts = 2,
  useGetAllQuery,
  useCreateMutation,
  useUpdateMutation,
  useDeleteMutation,
  useToggleStatusMutation,
}) {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);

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
    ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
    ...(statusFilter !== 'All'
      ? { isActive: statusFilter === 'Active' ? 'true' : 'false' }
      : {}),
  };

  const { data, isLoading, isFetching, isError } = useGetAllQuery(queryParams);

  const [createItem, { isLoading: isCreating }] = useCreateMutation();
  const [updateItem, { isLoading: isUpdating }] = useUpdateMutation();
  const [deleteItem] = useDeleteMutation();
  const [toggleStatus] = useToggleStatusMutation();

  const items = data?.data || [];
  const total = data?.total ?? items.length;
  const totalPages = data?.totalPages || 1;

  const handleOpenCreate = () => {
    setEditingCombo(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (combo) => {
    setEditingCombo(combo);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      if (editingCombo) {
        await updateItem({ id: editingCombo._id, ...payload }).unwrap();
        toast.success(`${itemLabel} updated successfully!`);
      } else {
        await createItem(payload).unwrap();
        toast.success(`${itemLabel} created successfully!`);
        setPage(1);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleStatus = async (combo) => {
    try {
      const res = await toggleStatus(combo._id).unwrap();
      toast.success(
        res.message || `${itemLabel} ${combo.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (combo) => {
    const result = await Swal.fire({
      title: `Delete ${itemLabel}?`,
      text: `"${combo.name}" will be removed.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteItem(combo._id).unwrap();
      toast.success(`${itemLabel} deleted`);
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete');
    }
  };

  const isSaving = isCreating || isUpdating;

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#deded8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              INVENTORY & RELEASES
            </span>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-widest">
              {sectionLabel}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            {pageTitle}
          </h1>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs"
        >
          <Plus size={16} />
          <span>Add {itemLabel}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 mr-1">
            Status:
          </span>
          {['All', 'Active', 'Inactive'].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                setStatusFilter(opt);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                statusFilter === opt
                  ? 'bg-neutral-900 text-white'
                  : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
              }`}
            >
              {opt}
            </button>
          ))}

          <span className="text-xs font-mono text-neutral-400 ml-2">
            {total} {total === 1 ? 'combo' : 'combos'}
          </span>
        </div>

        <div className="relative min-w-[260px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${itemLabel.toLowerCase()} by name...`}
            className="w-full pl-10 pr-4 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden relative">
        {isFetching && !isLoading && (
          <div className="absolute top-3 right-4 z-10 flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 bg-white/90 px-2.5 py-1 rounded-lg border border-[#deded8]">
            <Loader2 size={12} className="animate-spin" />
            <span>Updating...</span>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20 gap-3 text-neutral-400">
            <Loader2 size={20} className="animate-spin" />
            <span className="text-xs font-mono uppercase tracking-wider">Loading combos...</span>
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-rose-500 font-mono text-xs">
            Failed to load data. Check backend connection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#deded8] bg-[#f7f7f4]">
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    ID
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Combo Name
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Products
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Price
                  </th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Status
                  </th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#deded8]">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-14 text-neutral-400 font-mono text-xs">
                      No {itemLabel.toLowerCase()}s found.
                    </td>
                  </tr>
                ) : (
                  items.map((combo) => (
                    <tr key={combo._id} className="hover:bg-[#f7f7f4] transition-colors">
                      <td className="px-5 py-4 font-mono text-[11px] text-neutral-400 font-semibold whitespace-nowrap">
                        {combo._id.slice(-6).toUpperCase()}
                      </td>

                      <td className="px-5 py-4 max-w-[260px]">
                        <div className="font-semibold text-neutral-900 text-sm truncate">
                          {combo.name}
                        </div>
                        {combo.subtitle && (
                          <div className="text-xs text-neutral-500 truncate mt-0.5">
                            {combo.subtitle}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {(combo.products || []).slice(0, 4).map((p, idx) => (
                              <img
                                key={p._id || idx}
                                src={p.image?.url || '/assets/blck-monogram.png'}
                                alt={p.name || 'Product'}
                                title={p.name}
                                className="w-8 h-8 rounded-lg bg-white border border-[#deded8] object-contain p-0.5"
                                onError={(e) => {
                                  e.target.src = '/assets/blck-monogram.png';
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-mono font-bold text-neutral-600">
                            {(combo.products || []).length} items
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono whitespace-nowrap">
                        <div className="font-bold text-neutral-900 text-sm">₹{combo.salePrice}</div>
                        {combo.comparePrice > 0 && (
                          <div className="line-through text-neutral-400 text-xs">
                            ₹{combo.comparePrice}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(combo)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                            combo.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              combo.isActive ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <div
                          className={`text-[10px] font-mono font-bold mt-1 ${
                            combo.isActive ? 'text-emerald-600' : 'text-neutral-400'
                          }`}
                        >
                          {combo.isActive ? 'Active' : 'Inactive'}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigate(`${detailBasePath}/${combo._id}`)}
                            className="p-2 rounded-lg text-[#028f99] hover:text-[#027c85] hover:bg-[#028f99]/10 transition-colors"
                            title="View Combo Details"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(combo)}
                            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(combo)}
                            className="p-2 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#deded8] bg-[#f7f7f4]">
            <button
              type="button"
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
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all ${
                    p === page
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-500 hover:bg-neutral-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Combo Modal */}
      <ComboModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        combo={editingCombo}
        isSaving={isSaving}
        titleLabel={itemLabel}
        exactProducts={exactProducts}
        minProducts={minProducts}
      />
    </div>
  );
}
