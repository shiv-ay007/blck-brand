import { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  UploadCloud,
  Image as ImageIcon,
  Link as LinkIcon,
  Trash2,
  Loader2,
} from 'lucide-react';
import { useGetCategoriesQuery } from '../store/api/categoryApi.js';
import ShippingBoxFields from './ShippingBoxFields.jsx';

export default function ProductModal({ isOpen, onClose, onSave, product, isSaving }) {
  const fileInputRef = useRef(null);
  const galleryFileRef = useRef(null);

  const [imageInputMode, setImageInputMode] = useState('upload');
  const [galleryInputMode, setGalleryInputMode] = useState('upload');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [sizeInput, setSizeInput] = useState('');
  const [fabricInput, setFabricInput] = useState('');

  // mainImageFile: File object (new upload) | null
  // mainImagePreview: string (data URL or existing URL)
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState('');

  // galleryFiles: array of { file: File | null, url: string, preview: string }
  const [galleryItems, setGalleryItems] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    subName: '',
    skuCode: '',
    categoryId: '',
    price: 799,
    compareAt: 999,
    stock: 25,
    sizes: ['One Size'],
    fitFabricTitle: 'FIT & FABRIC COMBED COTTON',
    fabricDetails: [],
    lengthCm: 25,
    widthCm: 15,
    heightCm: 10,
    weightGrams: 100,
    isActive: true,
  });

  const { data: catData, isLoading: catsLoading } = useGetCategoriesQuery({ isActive: 'true', all: 'true' });
  const categories = catData?.data || [];

  useEffect(() => {
    if (!isOpen) return;

    if (product) {
      // Editing existing product
      const catId = product.category?._id || product.category || '';
      setFormData({
        name: product.name || '',
        subName: product.subName || '',
        skuCode: product.skuCode || '',
        categoryId: catId,
        price: product.price || 0,
        compareAt: product.compareAt || 0,
        stock: product.stock || 0,
        sizes: Array.isArray(product.sizes) ? product.sizes : ['One Size'],
        fitFabricTitle: product.fitFabricTitle || 'FIT & FABRIC COMBED COTTON',
        fabricDetails: Array.isArray(product.fabricDetails) ? product.fabricDetails : [],
        lengthCm: product.shippingDimensions?.lengthCm ?? 25,
        widthCm: product.shippingDimensions?.widthCm ?? 15,
        heightCm: product.shippingDimensions?.heightCm ?? 10,
        weightGrams: product.weightGrams ?? 100,
        isActive: product.isActive ?? true,
      });
      // Existing image
      // Main image (strictly string URL — never store {url, publicId, storage} object)
      const existingUrl =
        typeof product.image === 'string'
          ? product.image
          : product.image?.url || '';

      setMainImagePreview(existingUrl);
      setMainImageFile(null);
      setImageInputMode(existingUrl ? 'url' : 'upload');

      // Gallery images
      const existingGallery = (Array.isArray(product.images) ? product.images : [])
        .map((img) => (typeof img === 'string' ? img : img?.url || ''))
        .filter(Boolean)
        .map((url) => ({
          file: null,
          url,
          preview: url,
        }));

      setGalleryItems(existingGallery);
    } else {
      setFormData({
        name: '',
        subName: '',
        skuCode: '',
        categoryId: categories[0]?._id || '',
        price: 799,
        compareAt: 999,
        stock: 25,
        sizes: ['One Size'],
        fitFabricTitle: 'FIT & FABRIC COMBED COTTON',
        fabricDetails: [],
        lengthCm: 25,
        widthCm: 15,
        heightCm: 10,
        weightGrams: 100,
        isActive: true,
      });
      setMainImageFile(null);
      setMainImagePreview('');
      setImageInputMode('upload');
      setGalleryItems([]);
    }
    setSizeInput('');
    setFabricInput('');
    setGalleryUrlInput('');
  }, [product, isOpen]);

  // Auto-select first category when categories load (only for new product)
  useEffect(() => {
    if (!product && categories.length > 0 && !formData.categoryId) {
      setFormData((prev) => ({ ...prev, categoryId: categories[0]._id }));
    }
  }, [categories]);

  if (!isOpen) return null;

  // ── Image Handlers ──────────────────────────────────────────────
  const handleMainFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setMainImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setMainImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleGalleryFilesSelect = (files) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        setGalleryItems((prev) => [...prev, { file, url: '', preview: e.target.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    setGalleryItems((prev) => [...prev, { file: null, url, preview: url }]);
    setGalleryUrlInput('');
  };

  const removeGalleryItem = (idx) => {
    setGalleryItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // ── Size Tag Handlers ────────────────────────────────────────────
  const handleSizeKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = sizeInput.trim();
      if (val && !formData.sizes.includes(val)) {
        setFormData((prev) => ({ ...prev, sizes: [...prev.sizes, val] }));
      }
      setSizeInput('');
    } else if (e.key === 'Backspace' && sizeInput === '' && formData.sizes.length > 0) {
      setFormData((prev) => ({ ...prev, sizes: prev.sizes.slice(0, -1) }));
    }
  };

  const removeSize = (idx) => {
    setFormData((prev) => ({ ...prev, sizes: prev.sizes.filter((_, i) => i !== idx) }));
  };

  // ── Fit & Fabric Bullet Handlers ─────────────────────────────────
  const handleAddFabricDetail = () => {
    const val = fabricInput.trim();
    if (!val) return;
    setFormData((prev) => ({
      ...prev,
      fabricDetails: prev.fabricDetails.includes(val)
        ? prev.fabricDetails
        : [...prev.fabricDetails, val],
    }));
    setFabricInput('');
  };

  const removeFabricDetail = (idx) => {
    setFormData((prev) => ({
      ...prev,
      fabricDetails: prev.fabricDetails.filter((_, i) => i !== idx),
    }));
  };

  // ── Submit ───────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();

    // Commit any pending size(s) typed into sizeInput even if Enter wasn't pressed
    const pendingSizes = sizeInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const finalSizes = [...formData.sizes];
    pendingSizes.forEach((sz) => {
      if (!finalSizes.includes(sz)) finalSizes.push(sz);
    });

    const finalFabricDetails = [...formData.fabricDetails];
    const pendingFabric = fabricInput.trim();
    if (pendingFabric && !finalFabricDetails.includes(pendingFabric)) {
      finalFabricDetails.push(pendingFabric);
    }

    const fd = new FormData();
    fd.append('name', formData.name.trim());
    fd.append('subName', formData.subName.trim());
    fd.append('skuCode', formData.skuCode.trim());
    fd.append('category', formData.categoryId);
    fd.append('price', String(formData.price));
    fd.append('compareAt', String(formData.compareAt || 0));
    fd.append('stock', String(formData.stock));
    fd.append('sizes', JSON.stringify(finalSizes));
    fd.append(
      'fitFabricTitle',
      formData.fitFabricTitle.trim() || 'FIT & FABRIC COMBED COTTON'
    );
    fd.append('fabricDetails', JSON.stringify(finalFabricDetails));
    fd.append('lengthCm', String(formData.lengthCm || 25));
    fd.append('widthCm', String(formData.widthCm || 15));
    fd.append('heightCm', String(formData.heightCm || 10));
    fd.append('weightGrams', String(formData.weightGrams || 100));
    fd.append('isActive', String(formData.isActive));

    // Main image
    if (mainImageFile) {
      fd.append('image', mainImageFile);
    } else if (mainImagePreview && !mainImagePreview.startsWith('data:')) {
      fd.append('imageUrl', mainImagePreview);
    } else if (!mainImagePreview && product) {
      fd.append('imageUrl', '');
    }

    // Gallery
    const galleryUrls = [];
    galleryItems.forEach((item) => {
      if (item.file) {
        fd.append('images', item.file);
      } else if (item.url) {
        galleryUrls.push(item.url);
      }
    });
    if (product || galleryUrls.length > 0) {
      fd.append('galleryUrls', JSON.stringify(galleryUrls));
    }

    onSave(fd);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 font-sans">
      <div className="bg-white rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto border border-[#deded8] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-7 py-5 border-b border-[#deded8] flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2.5">
            <Sparkles size={20} className="text-[#028f99]" />
            <h3 className="font-bold text-lg text-neutral-900 font-heading uppercase tracking-tight">
              {product ? 'Edit Product' : 'Add New Product'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5 text-sm">
          {/* Product Title */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. 310 / Teal Monster Socks"
              className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-medium"
            />
          </div>

          {/* Subtitle & SKU Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Capsule / Subtitle
              </label>
              <input
                type="text"
                value={formData.subName}
                onChange={(e) => setFormData({ ...formData, subName: e.target.value })}
                placeholder="e.g. Night Market Skate Crew · Teal"
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                SKU Code
              </label>
              <input
                type="text"
                value={formData.skuCode}
                onChange={(e) => setFormData({ ...formData, skuCode: e.target.value.toUpperCase() })}
                placeholder="e.g. BLCK-310-TEAL"
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono uppercase"
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Sale Price (₹) *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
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
                value={formData.compareAt}
                onChange={(e) => setFormData({ ...formData, compareAt: e.target.value })}
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
              />
            </div>
          </div>

          {/* Stock & Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Inventory Stock *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Category *
              </label>
              {catsLoading ? (
                <div className="flex items-center gap-2 px-4 py-2.5 border border-[#deded8] rounded-xl text-xs text-neutral-400 font-mono">
                  <Loader2 size={13} className="animate-spin" /> Loading...
                </div>
              ) : (
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white"
                >
                  <option value="" disabled>Select category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Sizes */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Sizes (Type & Enter)
            </label>
            <div className="w-full min-h-[46px] px-2 py-2 flex flex-wrap items-center gap-1.5 border border-[#deded8] rounded-xl focus-within:ring-1 focus-within:ring-neutral-900 bg-white">
              {formData.sizes.map((size, idx) => (
                <span
                  key={`${size}-${idx}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-900 text-white text-xs font-mono rounded-md"
                >
                  {size}
                  <button type="button" onClick={() => removeSize(idx)} className="hover:text-red-300 transition-colors">
                    <X size={12} />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
                onKeyDown={handleSizeKeyDown}
                placeholder={formData.sizes.length === 0 ? 'e.g. S, M, L... Enter dabao' : ''}
                className="flex-1 min-w-[120px] outline-none text-sm bg-transparent px-1 py-0.5"
              />
            </div>
          </div>

          {/* Fit & Fabric Details (Array) */}
          <div className="p-4 bg-[#fbfbfa] border border-[#deded8] rounded-2xl space-y-3">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Fit &amp; Fabric Heading
              </label>
              <input
                type="text"
                value={formData.fitFabricTitle}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, fitFabricTitle: e.target.value }))
                }
                placeholder="e.g. FIT & FABRIC COMBED COTTON"
                className="w-full px-3.5 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Fabric &amp; Fit Points ({formData.fabricDetails.length})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={fabricInput}
                  onChange={(e) => setFabricInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFabricDetail();
                    }
                  }}
                  placeholder="e.g. Combed cotton blend with breathable arch support"
                  className="flex-1 px-3.5 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddFabricDetail}
                  className="px-4 py-2 text-xs font-bold font-mono uppercase bg-neutral-900 text-white rounded-xl hover:bg-black transition-colors shrink-0"
                >
                  Add
                </button>
              </div>

              {formData.fabricDetails.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {formData.fabricDetails.map((point, idx) => (
                    <li
                      key={`${point}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#deded8] text-xs text-neutral-800"
                    >
                      <span className="flex-1 min-w-0 break-words">• {point}</span>
                      <button
                        type="button"
                        onClick={() => removeFabricDetail(idx)}
                        className="text-neutral-400 hover:text-rose-600 p-0.5 shrink-0 cursor-pointer"
                        aria-label="Remove fabric point"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Delhivery Box Dimensions & Weight */}
          <ShippingBoxFields
            lengthCm={formData.lengthCm}
            widthCm={formData.widthCm}
            heightCm={formData.heightCm}
            weightGrams={formData.weightGrams}
            onChange={(field, value) =>
              setFormData((prev) => ({ ...prev, [field]: value }))
            }
          />

          {/* Main Product Image */}
          <div className="p-4 bg-[#fbfbfa] border border-[#deded8] rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-neutral-800 uppercase tracking-wider font-mono flex items-center gap-2">
                <ImageIcon size={15} className="text-[#028f99]" />
                <span>Product Photo</span>
              </label>
              <div className="flex items-center gap-1 bg-neutral-200/70 p-1 rounded-xl text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setImageInputMode('upload')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${imageInputMode === 'upload' ? 'bg-white text-neutral-900 font-bold shadow-2xs' : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                >
                  <UploadCloud size={13} /> Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${imageInputMode === 'url' ? 'bg-white text-neutral-900 font-bold shadow-2xs' : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                >
                  <LinkIcon size={13} /> Image URL
                </button>
              </div>
            </div>

            {imageInputMode === 'upload' ? (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleMainFileSelect(e.target.files?.[0])}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleMainFileSelect(e.dataTransfer.files?.[0]); }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${isDragging ? 'border-[#028f99] bg-[#028f99]/5' : 'border-neutral-300 hover:border-neutral-400 bg-white'
                    }`}
                >
                  <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600">
                    <UploadCloud size={20} />
                  </div>
                  <div className="text-xs font-medium text-neutral-700">
                    <span className="font-bold text-[#028f99]">Click to upload</span> or drag and drop
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono">PNG, JPG, WEBP, SVG</p>
                </div>
              </>
            ) : (
              <input
                type="text"
                value={mainImagePreview}
                onChange={(e) => { setMainImagePreview(e.target.value); setMainImageFile(null); }}
                placeholder="https://... or /assets/product.webp"
                className="w-full px-4 py-2.5 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono"
              />
            )}

            {mainImagePreview && (
              <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-[#deded8]">
                <div className="w-16 h-16 rounded-lg bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={mainImagePreview}
                    alt="Preview"
                    className="w-full h-full object-contain"
                    onError={(e) => { e.target.src = '/assets/blck-monogram.png'; }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-mono text-emerald-600 font-bold block uppercase">✓ Photo Ready</span>
                  <p className="text-xs font-mono text-neutral-500 truncate mt-0.5">
                    {mainImageFile
                      ? mainImageFile.name
                      : typeof mainImagePreview === 'string'
                        ? mainImagePreview
                        : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setMainImagePreview(''); setMainImageFile(null); }}
                  className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Gallery Images */}
          <div className="p-4 bg-[#fbfbfa] border border-[#deded8] rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-neutral-800 uppercase tracking-wider font-mono flex items-center gap-2">
                <ImageIcon size={15} className="text-[#028f99]" />
                <span>Gallery Images ({galleryItems.length})</span>
              </label>
              <div className="flex items-center gap-1 bg-neutral-200/70 p-1 rounded-xl text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setGalleryInputMode('upload')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${galleryInputMode === 'upload' ? 'bg-white text-neutral-900 font-bold shadow-2xs' : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                >
                  <UploadCloud size={13} /> Upload
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryInputMode('url')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${galleryInputMode === 'url' ? 'bg-white text-neutral-900 font-bold shadow-2xs' : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                >
                  <LinkIcon size={13} /> URL
                </button>
              </div>
            </div>

            {galleryItems.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {galleryItems.map((item, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-lg border border-[#deded8] bg-white overflow-hidden">
                    <img
                      src={item.preview}
                      alt={`gallery-${idx}`}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = '/assets/blck-monogram.png'; }}
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryItem(idx)}
                      className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-500 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={12} />
                    </button>
                    <span className="absolute bottom-1 left-1 text-[9px] font-mono bg-black/60 text-white px-1.5 py-0.5 rounded">
                      {idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {galleryInputMode === 'upload' ? (
              <>
                <input
                  ref={galleryFileRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => { handleGalleryFilesSelect(e.target.files); e.target.value = ''; }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => galleryFileRef.current?.click()}
                  className="w-full border-2 border-dashed border-neutral-300 hover:border-neutral-400 rounded-xl p-4 text-center transition-all flex items-center justify-center gap-2 text-xs font-medium text-neutral-700 bg-white"
                >
                  <UploadCloud size={16} />
                  <span><span className="font-bold text-[#028f99]">Click to upload</span> multiple images</span>
                </button>
              </>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={galleryUrlInput}
                  onChange={(e) => setGalleryUrlInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddGalleryUrl(); } }}
                  placeholder="https://... or /assets/image.webp"
                  className="flex-1 px-3 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddGalleryUrl}
                  className="px-4 py-2 text-xs font-bold font-mono uppercase bg-neutral-900 text-white rounded-xl hover:bg-black transition-colors"
                >
                  Add
                </button>
              </div>
            )}
          </div>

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
              {product ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
