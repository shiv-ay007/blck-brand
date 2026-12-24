import { useState, useEffect, useMemo } from 'react';
import { X, Sparkles, Search, Check, Loader2, IndianRupee } from 'lucide-react';
import { useGetCategoriesQuery } from '../store/api/categoryApi.js';
import { useGetProductsQuery } from '../store/api/productApi.js';
import toast from 'react-hot-toast';
import ShippingBoxFields from './ShippingBoxFields.jsx';

export default function ComboModal({
  isOpen,
  onClose,
  onSave,
  combo,
  isSaving,
  titleLabel = 'Combo',
  exactProducts = null,
  minProducts = 2,
}) {
  const [name, setName] = useState('');
  const [categoryFilterId, setCategoryFilterId] = useState('');
  const [comboCategoryId, setComboCategoryId] = useState('');
  const [allowCustomSelection, setAllowCustomSelection] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [lengthCm, setLengthCm] = useState('25');
  const [widthCm, setWidthCm] = useState('15');
  const [heightCm, setHeightCm] = useState('10');
  const [weightGrams, setWeightGrams] = useState(exactProducts ? '200' : '500');
  const [productSearch, setProductSearch] = useState('');
  const [formError, setFormError] = useState('');

  const { data: catData } = useGetCategoriesQuery({ isActive: 'true', all: 'true' });
  const categories = catData?.data || [];

  const { data: prodData, isLoading: prodsLoading } = useGetProductsQuery(
    { all: 'true', isActive: 'true' },
    { skip: !isOpen }
  );
  const allProducts = useMemo(() => prodData?.data || [], [prodData]);

  useEffect(() => {
    if (!isOpen) return;

    if (combo) {
      setName(combo.name || '');
      setSelectedProducts(
        (combo.products || []).map((p) => (typeof p === 'object' ? p._id : p))
      );
      setSubtitle(combo.subtitle || '');
      setDescription(combo.description || '');
      setSalePrice(combo.salePrice !== undefined ? String(combo.salePrice) : '');
      setComparePrice(combo.comparePrice ? String(combo.comparePrice) : '');
      setLengthCm(String(combo.shippingDimensions?.lengthCm ?? 25));
      setWidthCm(String(combo.shippingDimensions?.widthCm ?? 15));
      setHeightCm(String(combo.shippingDimensions?.heightCm ?? 10));
      setWeightGrams(String(combo.weightGrams ?? (exactProducts ? 200 : 500)));
      const inferredCatId =
        combo.category?._id ||
        combo.category ||
        combo.products?.[0]?.category?._id ||
        combo.products?.[0]?.category ||
        '';
      setComboCategoryId(inferredCatId);
      setAllowCustomSelection(combo.allowCustomSelection !== false);
    } else {
      setName('');
      setSelectedProducts([]);
      setSubtitle('');
      setDescription('');
      setSalePrice('');
      setComparePrice('');
      setLengthCm('25');
      setWidthCm('15');
      setHeightCm('10');
      setWeightGrams(exactProducts ? '200' : '500');
      setComboCategoryId('');
      setAllowCustomSelection(true);
    }
    setCategoryFilterId('');
    setProductSearch('');
    setFormError('');
  }, [combo, isOpen]);

  // Filter products by optional category helper & search text
  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return allProducts.filter((p) => {
      const prodCatId = p.category?._id || p.category || '';
      const matchCat = !categoryFilterId || prodCatId === categoryFilterId;
      const matchSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.skuCode?.toLowerCase().includes(q) ||
        p.subName?.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [allProducts, categoryFilterId, productSearch]);

  // Calculate total price of currently selected products (view-only helper)
  const selectedProductsTotal = useMemo(() => {
    const priceMap = new Map();
    allProducts.forEach((p) => priceMap.set(p._id, Number(p.price) || 0));
    (combo?.products || []).forEach((p) => {
      if (typeof p === 'object' && p._id && !priceMap.has(p._id)) {
        priceMap.set(p._id, Number(p.price) || 0);
      }
    });
    return selectedProducts.reduce((sum, id) => sum + (priceMap.get(id) || 0), 0);
  }, [allProducts, combo, selectedProducts]);

  if (!isOpen) return null;

  const toggleProduct = (productId) => {
    setFormError('');
    setSelectedProducts((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      if (exactProducts && prev.length >= exactProducts) {
        toast.error(`You can only select ${exactProducts} products for ${titleLabel}`);
        return prev;
      }
      return [...prev, productId];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setFormError(`${titleLabel} name is required.`);
      return;
    }

    if (exactProducts && selectedProducts.length !== exactProducts) {
      setFormError(`Please select exactly ${exactProducts} products.`);
      return;
    }

    if (!exactProducts && selectedProducts.length < minProducts) {
      setFormError(`Please select at least ${minProducts} products.`);
      return;
    }

    if (salePrice === '' || Number(salePrice) < 0 || Number.isNaN(Number(salePrice))) {
      setFormError('Please enter a valid sale price.');
      return;
    }

    onSave({
      name: name.trim(),
      products: selectedProducts,
      subtitle: subtitle.trim(),
      description: description.trim(),
      salePrice: Number(salePrice),
      comparePrice: Number(comparePrice) || 0,
      weightGrams: Number(weightGrams) || (exactProducts ? 200 : 500),
      shippingDimensions: {
        lengthCm: Number(lengthCm) || 25,
        widthCm: Number(widthCm) || 15,
        heightCm: Number(heightCm) || 10,
      },
      ...(exactProducts === 3
        ? {
            category: comboCategoryId || undefined,
            allowCustomSelection,
          }
        : {}),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto border border-[#deded8] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-7 py-5 border-b border-[#deded8] flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2.5">
            <Sparkles size={20} className="text-[#028f99]" />
            <h3 className="font-bold text-lg text-neutral-900 font-heading uppercase tracking-tight">
              {combo ? `Edit ${titleLabel}` : `Add New ${titleLabel}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5 text-sm">
          {/* Combo Name & Helper Category Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                {titleLabel} Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError('');
                }}
                placeholder="e.g. Night Market Trio Pack"
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Filter by Category <span className="text-neutral-400">(To Find Products)</span>
              </label>
              <select
                value={categoryFilterId}
                onChange={(e) => setCategoryFilterId(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Product Picker */}
          <div className="p-4 bg-[#fbfbfa] border border-[#deded8] rounded-2xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-neutral-800 uppercase tracking-wider font-mono">
                Select Products *
              </label>
              <span
                className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg border ${
                  exactProducts
                    ? selectedProducts.length === exactProducts
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                    : selectedProducts.length >= minProducts
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {exactProducts
                  ? `Selected: ${selectedProducts.length} / ${exactProducts}`
                  : `Selected: ${selectedProducts.length} (Min ${minProducts})`}
              </span>
            </div>

            {/* Product Search inside picker */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Filter products by name or SKU..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono"
              />
            </div>

            {/* Product Selection List */}
            {prodsLoading ? (
              <div className="flex items-center justify-center py-8 gap-2 text-xs font-mono text-neutral-400">
                <Loader2 size={15} className="animate-spin" />
                <span>Loading products...</span>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-8 text-xs font-mono text-neutral-400">
                No products available{categoryFilterId ? ' in this category' : ''}.
              </div>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {filteredProducts.map((prod) => {
                  const isSelected = selectedProducts.includes(prod._id);
                  const imgUrl = prod.image?.url || '/assets/blck-monogram.png';

                  return (
                    <button
                      key={prod._id}
                      type="button"
                      onClick={() => toggleProduct(prod._id)}
                      className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#028f99]/8 border-[#028f99] ring-1 ring-[#028f99]/20'
                          : 'bg-white border-[#deded8] hover:border-neutral-400'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#f7f7f4] border border-[#deded8] p-1 flex-shrink-0">
                          <img
                            src={imgUrl}
                            alt={prod.name}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.target.src = '/assets/blck-monogram.png';
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-neutral-900 text-xs truncate">
                            {prod.name}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-400 truncate">
                            {prod.skuCode ? `${prod.skuCode} · ` : ''}₹{prod.price}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border ${
                          isSelected
                            ? 'bg-[#028f99] border-[#028f99] text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check size={13} strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* View-Only Selected Products Total Value */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Selected Products Total Value <span className="text-neutral-400">(View Only)</span>
            </label>
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#f7f7f4] border border-[#deded8] rounded-xl">
              <div className="flex items-center gap-2 font-mono font-extrabold text-neutral-900 text-base">
                <IndianRupee size={16} className="text-[#028f99]" />
                <span>₹{selectedProductsTotal.toLocaleString('en-IN')}</span>
              </div>
              <span className="text-xs font-mono text-neutral-500">
                Sum of {selectedProducts.length} selected {selectedProducts.length === 1 ? 'product' : 'products'}
              </span>
            </div>
          </div>

          {/* Subtitle */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Subtitle
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Curated 3-pair streetwear essentials"
              className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what's included in this combo..."
              className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 resize-none"
            />
          </div>

          {/* Sale Price (Final Price) & Compare Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Sale Price / Final Price (₹) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={salePrice}
                onChange={(e) => {
                  setSalePrice(e.target.value);
                  setFormError('');
                }}
                placeholder="e.g. 1999"
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Compare Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
                placeholder="e.g. 2397"
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
              />
            </div>
          </div>

          {formError && <p className="text-xs text-rose-500 font-mono">{formError}</p>}

          {exactProducts === 3 && (
            <div className="p-4 bg-[#f7f7f4] border border-[#deded8] rounded-2xl space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                    Collection / Category (For Mix & Match)
                  </label>
                  <select
                    value={comboCategoryId}
                    onChange={(e) => setComboCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-medium"
                  >
                    <option value="">Auto-detect from 1st default product</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer pt-4 sm:pt-5">
                  <input
                    type="checkbox"
                    checked={allowCustomSelection}
                    onChange={(e) => setAllowCustomSelection(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#028f99] rounded cursor-pointer"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-neutral-900">
                      Allow Customer 3-Pair Customization
                    </span>
                    <span className="block text-[11px] text-neutral-500 leading-snug">
                      Let customers swap & pick any 3 socks from this collection
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Delhivery Box Dimensions & Weight */}
          <ShippingBoxFields
            lengthCm={lengthCm}
            widthCm={widthCm}
            heightCm={heightCm}
            weightGrams={weightGrams}
            onChange={(field, value) => {
              if (field === 'lengthCm') setLengthCm(value);
              else if (field === 'widthCm') setWidthCm(value);
              else if (field === 'heightCm') setHeightCm(value);
              else if (field === 'weightGrams') setWeightGrams(value);
            }}
          />

          {/* Actions */}
          <div className="pt-4 border-t border-[#deded8] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold font-mono uppercase tracking-wider text-white bg-neutral-900 hover:bg-black rounded-xl transition-colors shadow-xs disabled:opacity-50"
            >
              {isSaving && <Loader2 size={13} className="animate-spin" />}
              {combo ? 'Save Changes' : `Create ${titleLabel}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
