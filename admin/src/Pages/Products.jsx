import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Layers,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useToggleProductStatusMutation,
} from '../store/api/productApi.js';
import { useGetCategoriesQuery } from '../store/api/categoryApi.js';
import ProductModal from '../Components/ProductModal.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

const PAGE_SIZE = 10;

const getProductImages = (product) => {
  if (!product) return [];
  const list = [];
  const mainUrl = product.image?.url || (typeof product.image === 'string' ? product.image : '');
  if (mainUrl) list.push(mainUrl);
  (product.images || []).forEach((img) => {
    const url = img?.url || (typeof img === 'string' ? img : '');
    if (url && !list.includes(url)) list.push(url);
  });
  return list.length > 0 ? list : ['/assets/blck-monogram.png'];
};

export default function Products() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Image preview modal state
  const [imageModalProduct, setImageModalProduct] = useState(null);
  const [activeModalImage, setActiveModalImage] = useState('');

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
    ...(categoryFilter !== 'All' ? { category: categoryFilter } : {}),
    ...(statusFilter !== 'All'
      ? { isActive: statusFilter === 'Active' ? 'true' : 'false' }
      : {}),
  };

  const { data: productsData, isLoading, isFetching, isError } = useGetProductsQuery(queryParams);
  const { data: catData } = useGetCategoriesQuery({ isActive: 'true', all: 'true' });

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const [toggleStatus] = useToggleProductStatusMutation();

  const products = productsData?.data || [];
  const total = productsData?.total ?? products.length;
  const totalPages = productsData?.totalPages || 1;
  const categories = catData?.data || [];

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleOpenImageModal = (product) => {
    const imgs = getProductImages(product);
    setImageModalProduct(product);
    setActiveModalImage(imgs[0]);
  };

  const handleSave = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct({ id: editingProduct._id, formData }).unwrap();
        toast.success('Product updated successfully!');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created successfully!');
        setPage(1);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleStatus = async (product) => {
    try {
      const res = await toggleStatus(product._id).unwrap();
      toast.success(
        res.message || `Product ${product.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (product) => {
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
      if (products.length === 1 && page > 1) setPage((p) => p - 1);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete');
    }
  };

  const isSaving = isCreating || isUpdating;
  const previewImages = getProductImages(imageModalProduct);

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
              CATALOG
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            PRODUCT MANAGEMENT
          </h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs"
        >
          <Plus size={16} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Layers size={16} className="text-neutral-400" />
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs font-mono font-bold uppercase tracking-wider bg-neutral-100 px-3 py-1.5 rounded-lg text-neutral-800 outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Active Status Filter */}
          <div className="flex items-center gap-1.5">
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
          </div>

          <span className="text-xs font-mono text-neutral-400">
            {total} {total === 1 ? 'product' : 'products'}
          </span>
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products by title or SKU..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
          />
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden relative">
        {isFetching && !isLoading && (
          <div className="absolute top-3 right-4 z-10 flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 bg-white/90 px-2.5 py-1 rounded-lg border border-[#deded8]">
            <Loader2 size={12} className="animate-spin" />
            <span>Updating...</span>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-24 gap-3 text-neutral-400">
            <Loader2 size={22} className="animate-spin" />
            <span className="text-xs font-mono uppercase tracking-wider">Loading products...</span>
          </div>
        ) : isError ? (
          <div className="text-center py-20 text-rose-500 font-mono text-xs">
            Failed to load products. Check backend connection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#deded8] bg-[#f7f7f4]">
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">ID</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">SKU Code</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Image</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Product</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Price</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden sm:table-cell">Stock</th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden lg:table-cell">Sizes</th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Status</th>
                  <th className="text-center px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#deded8]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-14 text-neutral-400 font-mono text-xs">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const isLowStock = product.stock <= 5;
                    const imageUrl =
                      product.image?.url ||
                      (typeof product.image === 'string' ? product.image : '') ||
                      '/assets/blck-monogram.png';
                    const totalImagesCount = getProductImages(product).length;

                    return (
                      <tr key={product._id} className="hover:bg-[#f7f7f4] transition-colors">
                        <td className="px-5 py-4 font-mono text-[11px] text-neutral-400 font-semibold whitespace-nowrap">
                          {product._id.slice(-6).toUpperCase()}
                        </td>

                        {/* SKU Code */}
                        <td className="px-5 py-4 font-mono text-xs font-bold text-neutral-800 whitespace-nowrap">
                          {product.skuCode ? (
                            <span className="px-2.5 py-1 rounded-lg bg-[#f7f7f4] border border-[#deded8]">
                              {product.skuCode}
                            </span>
                          ) : (
                            <span className="text-neutral-300 font-normal">—</span>
                          )}
                        </td>

                        {/* Clickable Image Thumbnail */}
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() => handleOpenImageModal(product)}
                            title="Preview product images"
                            className="relative group w-12 h-12 rounded-xl bg-[#f7f7f4] border border-[#deded8] p-1 flex items-center justify-center overflow-hidden hover:border-[#028f99] transition-all cursor-pointer"
                          >
                            <img
                              src={imageUrl}
                              alt={product.name}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                              onError={(e) => {
                                e.target.src = '/assets/blck-monogram.png';
                              }}
                            />
                            {totalImagesCount > 1 && (
                              <span className="absolute -bottom-0.5 -right-0.5 bg-neutral-900 text-white text-[9px] font-mono font-bold px-1 rounded-tl-md">
                                +{totalImagesCount - 1}
                              </span>
                            )}
                          </button>
                        </td>

                        {/* Name & Subtitle */}
                        <td className="px-5 py-4 max-w-[240px]">
                          <div className="font-semibold text-neutral-900 text-sm truncate">
                            {product.name}
                          </div>
                          {product.subName && (
                            <div className="text-xs text-neutral-500 truncate mt-0.5">
                              {product.subName}
                            </div>
                          )}
                        </td>

                        {/* Category */}
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#f7f7f4] border border-[#deded8] text-xs font-mono text-neutral-700">
                            {product.category?.name || '—'}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="px-5 py-4 font-mono whitespace-nowrap">
                          <div className="font-bold text-neutral-900 text-sm">₹{product.price}</div>
                          {product.compareAt > 0 && (
                            <div className="line-through text-neutral-400 text-xs">
                              ₹{product.compareAt}
                            </div>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="px-5 py-4 font-mono whitespace-nowrap hidden sm:table-cell">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`font-bold text-xs ${
                                product.stock === 0
                                  ? 'text-rose-600'
                                  : isLowStock
                                    ? 'text-amber-600'
                                    : 'text-neutral-900'
                              }`}
                            >
                              {product.stock} units
                            </span>
                            {isLowStock && (
                              <AlertTriangle
                                size={13}
                                className={product.stock === 0 ? 'text-rose-500' : 'text-amber-500'}
                                title={product.stock === 0 ? 'Out of stock' : 'Low stock'}
                              />
                            )}
                          </div>
                        </td>

                        {/* Sizes */}
                        <td className="px-5 py-4 hidden lg:table-cell">
                          <div className="flex flex-wrap gap-1 max-w-[160px]">
                            {(product.sizes || []).slice(0, 3).map((sz, idx) => (
                              <span
                                key={`${sz}-${idx}`}
                                className="px-2 py-0.5 text-[10px] font-mono font-bold bg-neutral-100 text-neutral-700 rounded-md border border-[#deded8]"
                              >
                                {sz}
                              </span>
                            ))}
                            {(product.sizes || []).length > 3 && (
                              <span className="text-[10px] font-mono text-neutral-400 self-center">
                                +{product.sizes.length - 3}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Boolean Status Toggle */}
                        <td className="px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(product)}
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
                          <div
                            className={`text-[10px] font-mono font-bold mt-1 ${
                              product.isActive ? 'text-emerald-600' : 'text-neutral-400'
                            }`}
                          >
                            {product.isActive ? 'Active' : 'Inactive'}
                          </div>
                        </td>

                        {/* Actions: View, Edit, Delete */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => navigate(`/products/${product._id}`)}
                              className="p-2 rounded-lg text-[#028f99] hover:text-[#027c85] hover:bg-[#028f99]/10 transition-colors"
                              title="View Product Details"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(product)}
                              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                              title="Edit Product"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              className="p-2 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete Product"
                            >
                              <Trash2 size={15} />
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

      {/* Product Image Preview Modal */}
      {imageModalProduct && (
        <div
          onClick={() => setImageModalProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl border border-[#deded8] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#deded8]">
              <div className="flex items-center gap-2.5 min-w-0">
                <ImageIcon size={18} className="text-[#028f99] flex-shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-bold text-base font-heading text-neutral-900 truncate">
                    {imageModalProduct.name}
                  </h3>
                  <p className="text-[11px] font-mono text-neutral-400">
                    {previewImages.length} {previewImages.length === 1 ? 'image' : 'images'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setImageModalProduct(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Main Large Image */}
            <div className="p-6 bg-[#f7f7f4] flex items-center justify-center h-[380px] sm:h-[420px]">
              <img
                src={activeModalImage}
                alt={imageModalProduct.name}
                className="max-h-full max-w-full object-contain rounded-xl transition-all"
                onError={(e) => {
                  e.target.src = '/assets/blck-monogram.png';
                }}
              />
            </div>

            {/* Bottom Small Thumbnails Strip */}
            <div className="px-6 py-4 border-t border-[#deded8] bg-white flex items-center gap-3 overflow-x-auto">
              {previewImages.map((imgUrl, idx) => {
                const isSelected = activeModalImage === imgUrl;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveModalImage(imgUrl)}
                    className={`w-16 h-16 rounded-xl border-2 p-1 bg-[#f7f7f4] flex-shrink-0 overflow-hidden transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#028f99] ring-2 ring-[#028f99]/20 scale-105'
                        : 'border-[#deded8] hover:border-neutral-400 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${imageModalProduct.name} ${idx + 1}`}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.src = '/assets/blck-monogram.png';
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <ProductModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        product={editingProduct}
        isSaving={isSaving}
      />
    </div>
  );
}
