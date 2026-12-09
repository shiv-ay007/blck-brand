import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Package,
  IndianRupee,
  Calendar,
  Clock,
  Eye,
  Loader2,
  FileText,
} from 'lucide-react';
import ComboModal from './ComboModal.jsx';
import StatusBadge from './StatusBadge.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

export default function ComboDetailPage({
  listPath,
  listLabel,
  itemLabel,
  exactProducts = null,
  minProducts = 2,
  useGetByIdQuery,
  useUpdateMutation,
  useDeleteMutation,
  useToggleStatusMutation,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetByIdQuery(id);
  const [updateCombo, { isLoading: isUpdating }] = useUpdateMutation();
  const [deleteCombo] = useDeleteMutation();
  const [toggleStatus] = useToggleStatusMutation();

  const [editOpen, setEditOpen] = useState(false);

  const combo = data?.data;

  const handleToggleStatus = async () => {
    if (!combo) return;
    try {
      const res = await toggleStatus(combo._id).unwrap();
      toast.success(
        res.message || `${itemLabel} ${combo.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSaveEdit = async (payload) => {
    try {
      await updateCombo({ id: combo._id, ...payload }).unwrap();
      toast.success(`${itemLabel} updated successfully!`);
      setEditOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || `Failed to update ${itemLabel.toLowerCase()}`);
    }
  };

  const handleDelete = async () => {
    if (!combo) return;
    const result = await Swal.fire({
      title: `Delete ${itemLabel}?`,
      text: `"${combo.name}" will be removed permanently.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteCombo(combo._id).unwrap();
      toast.success(`${itemLabel} deleted`);
      navigate(listPath);
    } catch (err) {
      toast.error(err?.data?.message || `Failed to delete ${itemLabel.toLowerCase()}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 gap-3 text-neutral-400">
        <Loader2 size={24} className="animate-spin" />
        <span className="text-xs font-mono uppercase tracking-wider">
          Loading {itemLabel.toLowerCase()} details...
        </span>
      </div>
    );
  }

  if (isError || !combo) {
    return (
      <div className="bg-white border border-[#deded8] rounded-2xl p-12 text-center space-y-4">
        <p className="text-sm font-mono text-rose-500">
          {itemLabel} not found or failed to load.
        </p>
        <Link
          to={listPath}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl hover:bg-black transition-all"
        >
          <ArrowLeft size={14} />
          <span>Back to {listLabel}</span>
        </Link>
      </div>
    );
  }

  const products = combo.products || [];
  const productsIndividualTotal = products.reduce(
    (sum, p) => sum + (Number(p?.price) || 0),
    0
  );
  const comboSavings = productsIndividualTotal - (Number(combo.salePrice) || 0);

  return (
    <div className="space-y-8 font-sans">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#deded8]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(listPath)}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 bg-white border border-[#deded8] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>{listLabel}</span>
            </button>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              ID {combo._id.slice(-6).toUpperCase()}
            </span>
            <StatusBadge status={combo.isActive ? 'Active' : 'Inactive'} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight font-heading">
            {combo.name}
          </h1>
          {combo.subtitle && (
            <p className="text-sm text-neutral-500 font-sans">{combo.subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Active Toggle */}
          <div className="flex items-center gap-2.5 bg-white border border-[#deded8] px-3.5 py-2 rounded-xl">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
              {combo.isActive ? 'Active' : 'Inactive'}
            </span>
            <button
              type="button"
              onClick={handleToggleStatus}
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
          </div>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs"
          >
            <Edit2 size={14} />
            <span>Edit {itemLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Pricing & Value KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              Combo Sale Price
            </span>
            <IndianRupee size={16} className="text-[#028f99]" />
          </div>
          <div className="text-3xl font-heading font-extrabold text-neutral-900">
            ₹{Number(combo.salePrice).toLocaleString('en-IN')}
          </div>
          <div className="text-xs font-mono text-neutral-400 mt-1.5">
            Final selling price for {products.length} items
          </div>
        </div>

        <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              Compare At Price
            </span>
            <IndianRupee size={16} className="text-neutral-400" />
          </div>
          <div className="text-3xl font-heading font-extrabold text-neutral-500 line-through">
            {combo.comparePrice > 0
              ? `₹${Number(combo.comparePrice).toLocaleString('en-IN')}`
              : '—'}
          </div>
          <div className="text-xs font-mono text-neutral-400 mt-1.5">
            Displayed strikethrough price
          </div>
        </div>

        <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              Products Individual Total
            </span>
            <Package size={16} className="text-[#028f99]" />
          </div>
          <div className="text-3xl font-heading font-extrabold text-neutral-900">
            ₹{productsIndividualTotal.toLocaleString('en-IN')}
          </div>
          <div className="mt-1.5">
            {comboSavings > 0 ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Customer saves ₹{comboSavings.toLocaleString('en-IN')}
              </span>
            ) : (
              <span className="text-xs font-mono text-neutral-400">
                Sum of {products.length} products
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Included Products List */}
        <div className="lg:col-span-8 bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-[#deded8] flex items-center justify-between bg-[#f7f7f4]">
            <div className="flex items-center gap-2">
              <Package size={17} className="text-[#028f99]" />
              <h2 className="text-sm font-bold font-heading uppercase tracking-wider text-neutral-900">
                Included Products ({products.length})
              </h2>
            </div>
            <span className="text-xs font-mono text-neutral-500">
              Total: ₹{productsIndividualTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="divide-y divide-[#deded8]">
            {products.map((prod, idx) => {
              const imgUrl = prod.image?.url || '/assets/blck-monogram.png';
              return (
                <div
                  key={prod._id || idx}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f7f7f4]/60 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-[#f7f7f4] border border-[#deded8] p-1.5 flex-shrink-0 flex items-center justify-center">
                      <img
                        src={imgUrl}
                        alt={prod.name || 'Product'}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.src = '/assets/blck-monogram.png';
                        }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-neutral-900 text-sm truncate">
                          {prod.name || 'Product'}
                        </span>
                        {prod.skuCode && (
                          <span className="px-2 py-0.5 rounded-md bg-[#f7f7f4] border border-[#deded8] text-[10px] font-mono font-bold text-neutral-700">
                            {prod.skuCode}
                          </span>
                        )}
                      </div>
                      {prod.subName && (
                        <div className="text-xs text-neutral-500 truncate mt-0.5">
                          {prod.subName}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-neutral-400 mt-1">
                        <span>Category: {prod.category?.name || '—'}</span>
                        <span>·</span>
                        <span>Stock: {prod.stock ?? 0} units</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 flex-shrink-0">
                    <div className="text-right font-mono">
                      <div className="font-bold text-neutral-900 text-sm">
                        ₹{prod.price ?? 0}
                      </div>
                      {prod.compareAt > 0 && (
                        <div className="text-xs text-neutral-400 line-through">
                          ₹{prod.compareAt}
                        </div>
                      )}
                    </div>
                    <Link
                      to={`/products/${prod._id}`}
                      className="p-2 rounded-lg text-[#028f99] hover:text-[#027c85] hover:bg-[#028f99]/10 transition-colors"
                      title="View Product Details"
                    >
                      <Eye size={16} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Description & Audit Metadata */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 pb-3 border-b border-[#deded8]/70">
              <FileText size={16} className="text-[#028f99]" />
              <h2 className="text-sm font-bold font-heading uppercase tracking-wider text-neutral-900">
                Description
              </h2>
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
              {combo.description || 'No description provided.'}
            </p>
          </div>

          <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold font-heading uppercase tracking-wider text-neutral-900 pb-3 border-b border-[#deded8]/70">
              Combo Specifications
            </h2>

            <div className="space-y-3.5 text-xs">
              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Combo ID
                </span>
                <span className="font-mono font-bold text-neutral-800 mt-0.5 block break-all">
                  {combo._id}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Active Status (Boolean)
                </span>
                <span className="font-mono font-bold text-neutral-800 mt-0.5 block">
                  {combo.isActive ? 'true (Active)' : 'false (Inactive)'}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <Calendar size={14} className="text-neutral-400 mt-0.5" />
                <div>
                  <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                    Created On
                  </span>
                  <span className="font-mono text-neutral-800 mt-0.5 block">
                    {new Date(combo.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Clock size={14} className="text-neutral-400 mt-0.5" />
                <div>
                  <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                    Last Updated
                  </span>
                  <span className="font-mono text-neutral-800 mt-0.5 block">
                    {new Date(combo.updatedAt).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <ComboModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveEdit}
        combo={combo}
        isSaving={isUpdating}
        titleLabel={itemLabel}
        exactProducts={exactProducts}
        minProducts={minProducts}
      />
    </div>
  );
}
