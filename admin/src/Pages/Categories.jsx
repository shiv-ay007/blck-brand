import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Tag, ChevronLeft, ChevronRight, X, Loader2, Search } from 'lucide-react';
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useToggleCategoryStatusMutation,
  useDeleteCategoryMutation,
} from '../store/api/categoryApi.js';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

const PAGE_SIZE = 10;

export default function Categories() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', order: 0 });
  const [formError, setFormError] = useState('');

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

  const { data, isLoading, isFetching, isError } = useGetCategoriesQuery(queryParams);
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const [toggleStatus] = useToggleCategoryStatusMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const categories = data?.data || [];
  const total = data?.total ?? categories.length;
  const totalPages = data?.totalPages || 1;

  const openAdd = () => {
    setEditingCat(null);
    setForm({ name: '', description: '', order: total + 1 });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setForm({ name: cat.name, description: cat.description || '', order: cat.order ?? 0 });
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCat(null);
    setFormError('');
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    const orderNum = Number(form.order);
    if (Number.isNaN(orderNum) || orderNum < 0) {
      setFormError('Order must be a valid number (0 or higher).');
      return;
    }
    try {
      if (editingCat) {
        await updateCategory({
          id: editingCat._id,
          name: form.name.trim(),
          description: form.description.trim(),
          order: orderNum,
        }).unwrap();
        toast.success('Category updated!');
      } else {
        await createCategory({
          name: form.name.trim(),
          description: form.description.trim(),
          order: orderNum,
        }).unwrap();
        toast.success('Category created!');
        setPage(1);
      }
      closeModal();
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleStatus = async (cat) => {
    try {
      await toggleStatus(cat._id).unwrap();
      toast.success(`Category ${cat.isActive ? 'deactivated' : 'activated'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (cat) => {
    const result = await Swal.fire({
      title: 'Delete Category?',
      text: `"${cat.name}" will be removed permanently.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteCategory(cat._id).unwrap();
      toast.success('Category deleted');
      if (categories.length === 1 && page > 1) setPage((p) => p - 1);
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
              CATEGORIES
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            CATEGORY MANAGEMENT
          </h1>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs"
        >
          <Plus size={16} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Tag size={16} className="text-neutral-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
            Status:
          </span>
          {['All', 'Active', 'Inactive'].map((opt) => (
            <button
              key={opt}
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
          <span className="text-xs font-mono text-neutral-400 ml-1">
            {total} {total === 1 ? 'category' : 'categories'}
          </span>
        </div>

        <div className="relative min-w-[260px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search categories by name..."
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
            <span className="text-xs font-mono uppercase tracking-wider">Loading categories...</span>
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-rose-500 font-mono text-xs">
            Failed to load categories. Check backend connection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#deded8] bg-[#f7f7f4]">
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">ID</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Order</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Name</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden md:table-cell">Description</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden sm:table-cell">Created</th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Status</th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#deded8]">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-neutral-400 font-mono text-xs">
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-[#f7f7f4] transition-colors">
                      <td className="px-5 py-4 font-mono text-[11px] text-neutral-400 font-semibold">
                        {cat._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center justify-center min-w-[30px] h-7 px-2 rounded-lg bg-[#041a20] text-[#7CC5BE] font-mono text-xs font-bold">
                          {cat.order ?? 0}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-neutral-900 text-sm">{cat.name}</td>
                      <td className="px-5 py-4 text-xs text-neutral-500 hidden md:table-cell max-w-xs truncate">
                        {cat.description || '—'}
                      </td>
                      <td className="px-5 py-4 text-xs font-mono text-neutral-400 hidden sm:table-cell">
                        {new Date(cat.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(cat)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                            cat.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                              cat.isActive ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                        <div className={`text-[10px] font-mono font-bold mt-1 ${cat.isActive ? 'text-emerald-600' : 'text-neutral-400'}`}>
                          {cat.isActive ? 'Active' : 'Inactive'}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openEdit(cat)}
                            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(cat)}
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#deded8]">
              <h2 className="text-base font-extrabold font-heading text-neutral-900 uppercase tracking-tight">
                {editingCat ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 mb-1.5">
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, name: e.target.value }));
                    setFormError('');
                  }}
                  placeholder="e.g. Heavyweight Tees"
                  className={`w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-1 font-sans ${
                    formError ? 'border-rose-400 focus:ring-rose-400' : 'border-[#deded8] focus:ring-neutral-900'
                  }`}
                />
                {formError && <p className="text-xs text-rose-500 font-mono mt-1">{formError}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 mb-1.5">
                  Display Order <span className="text-neutral-300">(sort priority: 1, 2, 3...)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.order}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, order: e.target.value }));
                    setFormError('');
                  }}
                  placeholder="e.g. 1"
                  className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 mb-1.5">
                  Description <span className="text-neutral-300">(optional)</span>
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Short description of this category..."
                  rows={3}
                  className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-sans resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#deded8] bg-[#f7f7f4] rounded-b-2xl">
              <button
                onClick={closeModal}
                disabled={isSaving}
                className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200 rounded-xl transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-5 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
              >
                {isSaving && <Loader2 size={13} className="animate-spin" />}
                {editingCat ? 'Save Changes' : 'Add Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
