import { useState, useEffect, useRef } from 'react';
import {
  X,
  FileText,
  UploadCloud,
  Image as ImageIcon,
  Link as LinkIcon,
  Trash2,
  Loader2,
} from 'lucide-react';

const BLOG_CATEGORIES = [
  'Editorial',
  'Lookbook',
  'Culture',
  'Drops',
  'Sustainability',
  'Style Guide',
];

const formatDateInput = (dateVal) => {
  if (!dateVal) return new Date().toISOString().slice(0, 10);
  const d = new Date(dateVal);
  return Number.isNaN(d.getTime())
    ? new Date().toISOString().slice(0, 10)
    : d.toISOString().slice(0, 10);
};

export default function BlogModal({ isOpen, onClose, onSave, blog, isSaving }) {
  const fileInputRef = useRef(null);

  const [imageInputMode, setImageInputMode] = useState('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    description: '',
    category: 'Editorial',
    author: 'BLCK Editorial',
    publishedDate: new Date().toISOString().slice(0, 10),
    tags: [],
    isActive: true,
  });

  useEffect(() => {
    if (!isOpen) return;

    if (blog) {
      setFormData({
        title: blog.title || '',
        excerpt: blog.excerpt || '',
        description: blog.description || '',
        category: blog.category || 'Editorial',
        author: blog.author || 'BLCK Editorial',
        publishedDate: formatDateInput(blog.publishedDate || blog.createdAt),
        tags: Array.isArray(blog.tags) ? blog.tags : [],
        isActive: blog.isActive ?? true,
      });
      const existingUrl = blog.coverImage?.url || '';
      setCoverPreview(existingUrl);
      setCoverFile(null);
      setImageInputMode(existingUrl ? 'url' : 'upload');
    } else {
      setFormData({
        title: '',
        excerpt: '',
        description: '',
        category: 'Editorial',
        author: 'BLCK Editorial',
        publishedDate: new Date().toISOString().slice(0, 10),
        tags: [],
        isActive: true,
      });
      setCoverFile(null);
      setCoverPreview('');
      setImageInputMode('upload');
    }
    setTagInput('');
  }, [blog, isOpen]);

  if (!isOpen) return null;

  const handleFileSelect = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setCoverFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setCoverPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim();
      if (val && !formData.tags.includes(val)) {
        setFormData((prev) => ({ ...prev, tags: [...prev.tags, val] }));
      }
      setTagInput('');
    } else if (e.key === 'Backspace' && tagInput === '' && formData.tags.length > 0) {
      setFormData((prev) => ({ ...prev, tags: prev.tags.slice(0, -1) }));
    }
  };

  const removeTag = (idx) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append('title', formData.title.trim());
    fd.append('excerpt', formData.excerpt.trim());
    fd.append('description', formData.description.trim());
    fd.append('category', formData.category.trim());
    fd.append('author', formData.author.trim());
    fd.append('publishedDate', formData.publishedDate);
    fd.append('tags', JSON.stringify(formData.tags));
    fd.append('isActive', String(formData.isActive));

    if (coverFile) {
      fd.append('coverImage', coverFile);
    } else if (coverPreview && !coverPreview.startsWith('data:')) {
      fd.append('coverImageUrl', coverPreview);
    } else if (!coverPreview && blog) {
      fd.append('coverImageUrl', '');
    }

    onSave(fd);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto border border-[#deded8] shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-7 py-5 border-b border-[#deded8] flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2.5">
            <FileText size={20} className="text-[#028f99]" />
            <h3 className="font-bold text-lg text-neutral-900 font-heading uppercase tracking-tight">
              {blog ? 'Edit Blog Post' : 'Create New Blog Post'}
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
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Blog Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Behind the Night Market Capsule"
              className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-medium"
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Short Excerpt / Summary
            </label>
            <input
              type="text"
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              placeholder="A brief 1-2 line summary shown on blog cards..."
              className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-sans"
            />
          </div>

          {/* Category, Author, Published Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Author
              </label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                placeholder="BLCK Editorial"
                className="w-full px-3.5 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
                Publish Date
              </label>
              <input
                type="date"
                value={formData.publishedDate}
                onChange={(e) => setFormData({ ...formData, publishedDate: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
              />
            </div>
          </div>

          {/* Full Long-Form Description */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Blog Content / Description *
            </label>
            <textarea
              required
              rows={7}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Write the full editorial article or story here..."
              className="w-full px-4 py-3 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-sans leading-relaxed"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 uppercase tracking-wider mb-1.5 font-mono">
              Tags (Type & Enter)
            </label>
            <div className="w-full min-h-[46px] px-2 py-2 flex flex-wrap items-center gap-1.5 border border-[#deded8] rounded-xl focus-within:ring-1 focus-within:ring-neutral-900 bg-white">
              {formData.tags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-900 text-white text-xs font-mono rounded-md"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => removeTag(idx)}
                    className="hover:text-red-300 transition-colors"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder={formData.tags.length === 0 ? 'e.g. streetwear, lookbook, drops...' : ''}
                className="flex-1 min-w-[140px] outline-none text-sm bg-transparent px-1 py-0.5"
              />
            </div>
          </div>

          {/* Cover Image */}
          <div className="p-4 bg-[#fbfbfa] border border-[#deded8] rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-neutral-800 uppercase tracking-wider font-mono flex items-center gap-2">
                <ImageIcon size={15} className="text-[#028f99]" />
                <span>Cover Image</span>
              </label>
              <div className="flex items-center gap-1 bg-neutral-200/70 p-1 rounded-xl text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setImageInputMode('upload')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    imageInputMode === 'upload'
                      ? 'bg-white text-neutral-900 font-bold shadow-2xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  <UploadCloud size={13} /> Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setImageInputMode('url')}
                  className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    imageInputMode === 'url'
                      ? 'bg-white text-neutral-900 font-bold shadow-2xs'
                      : 'text-neutral-600 hover:text-neutral-900'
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
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileSelect(e.dataTransfer.files?.[0]);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                    isDragging
                      ? 'border-[#028f99] bg-[#028f99]/5'
                      : 'border-neutral-300 hover:border-neutral-400 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600">
                    <UploadCloud size={20} />
                  </div>
                  <div className="text-xs font-medium text-neutral-700">
                    <span className="font-bold text-[#028f99]">Click to upload</span> or drag and drop
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono">PNG, JPG, WEBP, GIF</p>
                </div>
              </>
            ) : (
              <input
                type="text"
                value={coverPreview}
                onChange={(e) => {
                  setCoverPreview(e.target.value);
                  setCoverFile(null);
                }}
                placeholder="https://... or /assets/blog-cover.webp"
                className="w-full px-4 py-2.5 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-mono"
              />
            )}

            {coverPreview && (
              <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-[#deded8]">
                <div className="w-20 h-14 rounded-lg bg-neutral-100 border border-neutral-200 overflow-hidden flex items-center justify-center shrink-0">
                  <img
                    src={coverPreview}
                    alt="Cover Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = '/assets/blck-monogram.png';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-mono text-emerald-600 font-bold block uppercase">
                    ✓ Cover Ready
                  </span>
                  <p className="text-xs font-mono text-neutral-500 truncate mt-0.5">
                    {coverFile ? coverFile.name : coverPreview}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCoverPreview('');
                    setCoverFile(null);
                  }}
                  className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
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
              {blog ? 'Save Changes' : 'Publish Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
