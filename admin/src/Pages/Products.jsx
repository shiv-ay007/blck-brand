import { useState, useMemo } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Layers, AlertTriangle, Loader2 } from 'lucide-react';
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useToggleProductVisibilityMutation,
} from '../store/api/productApi.js';
import { useGetCategoriesQuery } from '../store/api/categoryApi.js';
import ProductModal from '../Components/ProductModal.jsx';
import StatusBadge from '../Components/StatusBadge.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

export default function Products() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const { data: productsData, isLoading, isError } = useGetProductsQuery();
  const { data: catData } = useGetCategoriesQuery({ isActive: 'true' });

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const [toggleVisibility] = useToggleProductVisibilityMutation();

  const products = productsData?.data || [];
  const categories = catData?.data || [];

  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      const matchSearch =
        prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        prod.subName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat =
        categoryFilter === 'All' || prod.category?._id === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [products, searchTerm, categoryFilter]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    try {
      if (editingProduct) {
        await updateProduct({ id: editingProduct._id, formData }).unwrap();
        toast.success('Product updated successfully!');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created successfully!');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleVisibility = async (product) => {
    try {
      const res = await toggleVisibility(product._id).unwrap();
      toast.success(res.message || `Product is now ${product.status === 'Hidden' ? 'Active' : 'Hidden'}`);
    } catch {
      toast.error('Failed to update visibility');
    }
  };

  const handleDelete = async (product) => {
    const result = await Swal.fire({
      title: 'Delete Product?',
      text: 'This action cannot be undone!',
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

      {/* Filter Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Layers size={17} className="text-neutral-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-mono font-bold uppercase tracking-wider bg-transparent text-neutral-800 outline-none cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="relative min-w-[280px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products by title..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
          />
        </div>
      </div>

      {/* Loading / Error */}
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
        /* Product Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-16 text-neutral-400 font-mono text-xs">
              No products found.
            </div>
          ) : (
            filteredProducts.map((product) => {
              const isLowStock = product.stock <= 5;
              const isHidden = product.status === 'Hidden';
              const imageUrl = product.image?.url || product.image || '/assets/blck-monogram.png';

              return (
                <div
                  key={product._id}
                  className={`bg-white border rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                    isHidden ? 'border-[#deded8] opacity-70' : 'border-[#deded8]'
                  }`}
                >
                  <div>
                    {/* Image */}
                    <div className="relative aspect-[4/3] bg-[#f7f7f4] flex items-center justify-center p-5 border-b border-[#deded8]">
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300"
                        onError={(e) => { e.target.src = '/assets/blck-monogram.png'; }}
                      />
                      <div className="absolute top-3 left-3">
                        <StatusBadge status={product.status} />
                      </div>
                      {isLowStock && (
                        <div className="absolute top-3 right-3 flex items-center gap-1 bg-amber-500 text-white text-[11px] font-mono font-bold px-2.5 py-0.5 rounded shadow-xs">
                          <AlertTriangle size={12} />
                          <span>LOW STOCK</span>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="p-5 space-y-2.5">
                      <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider font-semibold">
                        {product._id.slice(-6).toUpperCase()} · {product.category?.name || '—'}
                      </div>
                      <h3 className="font-bold text-base text-neutral-900 font-heading leading-snug">
                        {product.name}
                      </h3>
                      {product.subName && (
                        <div className="text-xs text-neutral-500 truncate font-sans">{product.subName}</div>
                      )}

                      <div className="pt-3 flex items-center justify-between border-t border-[#deded8]/70">
                        <div>
                          <span className="text-[11px] text-neutral-400 block font-mono">Price</span>
                          <div className="flex items-baseline gap-2 font-mono mt-0.5">
                            <span className="font-bold text-neutral-900 text-base">₹{product.price}</span>
                            {product.compareAt > 0 && (
                              <span className="line-through text-neutral-400 text-xs">₹{product.compareAt}</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-neutral-400 block font-mono">Stock</span>
                          <span className={`font-mono font-bold text-sm block mt-0.5 ${isLowStock ? 'text-amber-600' : 'text-neutral-900'}`}>
                            {product.stock} units
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-5 py-3.5 bg-[#f7f7f4] border-t border-[#deded8] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleToggleVisibility(product)}
                      className="flex items-center gap-1.5 text-xs font-mono font-bold text-neutral-600 hover:text-neutral-900 transition-colors uppercase tracking-wider"
                    >
                      {isHidden ? <EyeOff size={15} /> : <Eye size={15} />}
                      <span>{isHidden ? 'Hidden' : 'Visible'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="p-2 rounded-lg text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200 transition-colors"
                        title="Edit Product"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(product)}
                        className="p-2 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Modal */}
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
