import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Package,
  Tag,
  Layers,
  TrendingUp,
  IndianRupee,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Image as ImageIcon,
  Maximize2,
  X,
} from 'lucide-react';
import {
  useGetProductByIdQuery,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useToggleProductStatusMutation,
} from '../store/api/productApi.js';
import ProductModal from '../Components/ProductModal.jsx';
import StatusBadge from '../Components/StatusBadge.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

const getAllProductImages = (product) => {
  if (!product) return [];
  const list = [];
  const mainUrl =
    product.image?.url || (typeof product.image === 'string' ? product.image : '');
  if (mainUrl) list.push(mainUrl);
  (product.images || []).forEach((img) => {
    const url = img?.url || (typeof img === 'string' ? img : '');
    if (url && !list.includes(url)) list.push(url);
  });
  return list.length > 0 ? list : ['/assets/blck-monogram.png'];
};

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetProductByIdQuery(id);
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const [toggleStatus] = useToggleProductStatusMutation();

  const product = data?.data;
  const images = getAllProductImages(product);

  const [selectedImage, setSelectedImage] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const activeImage =
    selectedImage && images.includes(selectedImage) ? selectedImage : images[0];

  const handleToggleStatus = async () => {
    if (!product) return;
    try {
      const res = await toggleStatus(product._id).unwrap();
      toast.success(
        res.message || `Product ${product.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSaveEdit = async (formData) => {
    try {
      await updateProduct({ id: product._id, formData }).unwrap();
      toast.success('Product updated successfully!');
      setEditOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update product');
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    const result = await Swal.fire({
      title: 'Delete Product?',
      text: `"${product.name}" will be removed permanently.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteProduct(product._id).unwrap();
      toast.success('Product deleted');
      navigate('/products');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete product');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 gap-3 text-neutral-400">
        <Loader2 size={24} className="animate-spin" />
        <span className="text-xs font-mono uppercase tracking-wider">
          Loading product details...
        </span>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="bg-white border border-[#deded8] rounded-2xl p-12 text-center space-y-4">
        <p className="text-sm font-mono text-rose-500">
          Product not found or failed to load.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl hover:bg-black transition-all"
        >
          <ArrowLeft size={14} />
          <span>Back to Products</span>
        </Link>
      </div>
    );
  }

  const hasDiscount = product.compareAt > product.price && product.compareAt > 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const estimatedRevenue = (product.salesCount || 0) * product.price;

  return (
    <div className="space-y-8 font-sans">
      {/* Top Header & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#deded8]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 bg-white border border-[#deded8] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Products</span>
            </button>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              {product.skuCode || `ID ${product._id.slice(-6).toUpperCase()}`}
            </span>
            <StatusBadge status={product.isActive ? 'Active' : 'Inactive'} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight font-heading">
            {product.name}
          </h1>
          {product.subName && (
            <p className="text-sm text-neutral-500 font-sans">{product.subName}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Active Toggle */}
          <div className="flex items-center gap-2.5 bg-white border border-[#deded8] px-3.5 py-2 rounded-xl">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
              {product.isActive ? 'Active' : 'Inactive'}
            </span>
            <button
              type="button"
              onClick={handleToggleStatus}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                product.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  product.isActive ? 'translate-x-6' : 'translate-x-1'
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
            <span>Edit Product</span>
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left Column: Media Gallery */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#deded8] rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
                <ImageIcon size={15} className="text-[#028f99]" />
                <span>Product Media ({images.length})</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-500 hover:text-neutral-900 px-2.5 py-1 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                <Maximize2 size={13} />
                <span>Zoom</span>
              </button>
            </div>

            {/* Primary Showcase Image */}
            <div
              onClick={() => setLightboxOpen(true)}
              className="aspect-square bg-[#f7f7f4] rounded-2xl border border-[#deded8] p-6 flex items-center justify-center overflow-hidden cursor-zoom-in group"
            >
              <img
                src={activeImage}
                alt={product.name}
                className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  e.target.src = '/assets/blck-monogram.png';
                }}
              />
            </div>

            {/* Thumbnail Selector */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {images.map((imgUrl, idx) => {
                const isSelected = activeImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`w-16 h-16 rounded-xl border-2 p-1 bg-[#f7f7f4] flex-shrink-0 overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#028f99] ring-2 ring-[#028f99]/20'
                        : 'border-[#deded8] hover:border-neutral-400 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.src = '/assets/blck-monogram.png';
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#deded8]/70 flex items-center justify-between text-xs font-mono text-neutral-500">
              <span>Storage: {product.image?.storage || 'external'}</span>
              <span>Gallery Items: {product.images?.length || 0}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Commercial, Inventory, Sizes & Metadata */}
        <div className="lg:col-span-7 space-y-6">
          {/* Pricing & Category Card */}
          <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#deded8]/70">
              <div className="flex items-center gap-2">
                <IndianRupee size={18} className="text-[#028f99]" />
                <h2 className="text-base font-bold font-heading uppercase tracking-wider text-neutral-900">
                  Pricing & Classification
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#f7f7f4] border border-[#deded8] text-xs font-mono font-semibold text-neutral-800">
                <Tag size={13} className="text-[#028f99]" />
                <span>{product.category?.name || 'Uncategorized'}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="p-4 rounded-xl bg-[#f7f7f4] border border-[#deded8]">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Sale Price
                </span>
                <span className="text-2xl font-heading font-extrabold text-neutral-900 mt-1 block">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f7f4] border border-[#deded8]">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Compare At Price
                </span>
                <span className="text-2xl font-heading font-extrabold text-neutral-500 mt-1 block line-through">
                  {product.compareAt > 0
                    ? `₹${Number(product.compareAt).toLocaleString('en-IN')}`
                    : '—'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#f7f7f4] border border-[#deded8]">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Margin / Discount
                </span>
                {hasDiscount ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg mt-2">
                    {discountPercent}% OFF (Save ₹{product.compareAt - product.price})
                  </span>
                ) : (
                  <span className="text-sm font-mono text-neutral-400 mt-2 block">
                    No discount
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Inventory & Performance KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white border border-[#deded8] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
                  Warehouse Stock
                </span>
                <Package size={16} className="text-[#028f99]" />
              </div>
              <div className="text-2xl font-heading font-extrabold text-neutral-900">
                {product.stock} units
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs font-mono">
                {isOutOfStock ? (
                  <span className="text-rose-600 font-bold flex items-center gap-1">
                    <AlertTriangle size={13} /> Out of Stock
                  </span>
                ) : isLowStock ? (
                  <span className="text-amber-600 font-bold flex items-center gap-1">
                    <AlertTriangle size={13} /> Low Stock Alert
                  </span>
                ) : (
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 size={13} /> Healthy Stock
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#deded8] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
                  Units Sold
                </span>
                <TrendingUp size={16} className="text-[#028f99]" />
              </div>
              <div className="text-2xl font-heading font-extrabold text-neutral-900">
                {product.salesCount || 0}
              </div>
              <div className="mt-2 text-xs font-mono text-neutral-400">
                Lifetime order volume
              </div>
            </div>

            <div className="bg-white border border-[#deded8] rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
                  Est. Revenue
                </span>
                <IndianRupee size={16} className="text-[#028f99]" />
              </div>
              <div className="text-2xl font-heading font-extrabold text-neutral-900">
                ₹{estimatedRevenue.toLocaleString('en-IN')}
              </div>
              <div className="mt-2 text-xs font-mono text-neutral-400">
                Gross catalog value sold
              </div>
            </div>
          </div>

          {/* Sizes & Variants */}
          <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#deded8]/70">
              <Layers size={17} className="text-[#028f99]" />
              <h2 className="text-base font-bold font-heading uppercase tracking-wider text-neutral-900">
                Available Sizes & Variants
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(product.sizes || []).length > 0 ? (
                product.sizes.map((size, idx) => (
                  <span
                    key={`${size}-${idx}`}
                    className="px-3.5 py-1.5 bg-[#040d12] text-white text-xs font-mono font-bold rounded-lg"
                  >
                    {size}
                  </span>
                ))
              ) : (
                <span className="text-xs font-mono text-neutral-400">
                  No sizes configured
                </span>
              )}
            </div>
          </div>

          {/* Catalog Audit & Metadata */}
          <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold font-heading uppercase tracking-wider text-neutral-900 pb-3 border-b border-[#deded8]/70">
              Catalog Specifications & Audit
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Product ID
                </span>
                <span className="font-mono font-bold text-neutral-800 mt-0.5 block break-all">
                  {product._id}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  SKU Code
                </span>
                <span className="font-mono font-bold text-neutral-800 mt-0.5 block">
                  {product.skuCode || '—'}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Active Status (Boolean)
                </span>
                <span className="font-mono font-bold text-neutral-800 mt-0.5 block">
                  {product.isActive ? 'true (Active)' : 'false (Inactive)'}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <Calendar size={14} className="text-neutral-400 mt-0.5" />
                <div>
                  <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                    Created On
                  </span>
                  <span className="font-mono text-neutral-800 mt-0.5 block">
                    {new Date(product.createdAt).toLocaleString('en-IN')}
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
                    {new Date(product.updatedAt).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Zoom Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl border border-[#deded8] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#deded8]">
              <h3 className="font-bold text-base font-heading text-neutral-900 truncate">
                {product.name} — Image Preview
              </h3>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 bg-[#f7f7f4] flex items-center justify-center h-[420px]">
              <img
                src={activeImage}
                alt={product.name}
                className="max-h-full max-w-full object-contain rounded-xl"
                onError={(e) => {
                  e.target.src = '/assets/blck-monogram.png';
                }}
              />
            </div>
            <div className="px-6 py-4 border-t border-[#deded8] bg-white flex items-center gap-3 overflow-x-auto">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`w-16 h-16 rounded-xl border-2 p-1 bg-[#f7f7f4] flex-shrink-0 overflow-hidden cursor-pointer ${
                    activeImage === imgUrl
                      ? 'border-[#028f99] ring-2 ring-[#028f99]/20'
                      : 'border-[#deded8] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.target.src = '/assets/blck-monogram.png';
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <ProductModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveEdit}
        product={product}
        isSaving={isUpdating}
      />
    </div>
  );
}
