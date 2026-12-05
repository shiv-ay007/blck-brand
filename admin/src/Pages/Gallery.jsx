import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Video,
  Play,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Layers,
} from 'lucide-react';
import {
  useGetGalleryItemsQuery,
  useCreateGalleryItemMutation,
  useUpdateGalleryItemMutation,
  useDeleteGalleryItemMutation,
  useToggleGalleryStatusMutation,
} from '../store/api/galleryApi.js';
import StatusBadge from '../Components/StatusBadge.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

const PAGE_SIZE = 10;

export default function Gallery() {
  const fileInputRef = useRef(null);

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [mediaType, setMediaType] = useState('image');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState('');

  const [previewItem, setPreviewItem] = useState(null);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    ...(statusFilter !== 'All'
      ? { isActive: statusFilter === 'Active' ? 'true' : 'false' }
      : {}),
    ...(typeFilter !== 'All' ? { type: typeFilter } : {}),
  };

  const { data, isLoading, isFetching, isError } = useGetGalleryItemsQuery(queryParams);
  const [createGalleryItem, { isLoading: isCreating }] = useCreateGalleryItemMutation();
  const [updateGalleryItem, { isLoading: isUpdating }] = useUpdateGalleryItemMutation();
  const [deleteGalleryItem] = useDeleteGalleryItemMutation();
  const [toggleStatus] = useToggleGalleryStatusMutation();

  const items = data?.data || [];
  const total = data?.total ?? items.length;
  const totalPages = data?.totalPages || 1;

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const openAddModal = () => {
    setEditingItem(null);
    setMediaType('image');
    setSelectedFile(null);
    setPreviewUrl('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setMediaType(item.type || 'image');
    setSelectedFile(null);
    setPreviewUrl(item.media?.url || '');
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingItem(null);
    setSelectedFile(null);
    setPreviewUrl('');
    setFormError('');
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    if (!isImage && !isVideo) {
      toast.error('Only image or video files are supported');
      return;
    }

    const detected = isVideo ? 'video' : 'image';
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setMediaType(detected);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!editingItem && !selectedFile) {
      setFormError('Please select an image or video file.');
      return;
    }

    const fd = new FormData();
    fd.append('type', mediaType);
    if (selectedFile) {
      fd.append('file', selectedFile);
    }

    try {
      if (editingItem) {
        await updateGalleryItem({ id: editingItem._id, formData: fd }).unwrap();
        toast.success('Gallery item updated!');
      } else {
        await createGalleryItem(fd).unwrap();
        toast.success('Gallery item added!');
        setPage(1);
      }
      closeModal();
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await toggleStatus(item._id).unwrap();
      toast.success(
        res.message || `Gallery item ${item.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (item) => {
    const result = await Swal.fire({
      title: 'Delete Media?',
      text: 'This gallery item will be removed.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteGalleryItem(item._id).unwrap();
      toast.success('Gallery item deleted');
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
              WEB SETTINGS
            </span>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-widest">
              GALLERY
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            GALLERY MANAGEMENT
          </h1>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs"
        >
          <Plus size={16} />
          <span>Add Media</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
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
          <span className="text-xs font-mono text-neutral-400 ml-1">
            {total} {total === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Layers size={15} className="text-neutral-400" />
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs font-mono font-bold uppercase tracking-wider bg-neutral-100 px-3 py-1.5 rounded-lg text-neutral-800 outline-none cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="image">Images Only</option>
            <option value="video">Videos Only</option>
          </select>
        </div>
      </div>

      {/* Gallery Table */}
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
            <span className="text-xs font-mono uppercase tracking-wider">Loading gallery...</span>
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-rose-500 font-mono text-xs">
            Failed to load gallery. Check backend connection.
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
                    Media Preview
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Type
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden sm:table-cell">
                    Created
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
                      No gallery media found.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => {
                    const isVideo = item.type === 'video';
                    const mediaUrl = item.media?.url || '';

                    return (
                      <tr key={item._id} className="hover:bg-[#f7f7f4] transition-colors">
                        <td className="px-5 py-4 font-mono text-[11px] text-neutral-400 font-semibold whitespace-nowrap">
                          {item._id.slice(-6).toUpperCase()}
                        </td>

                        {/* Clickable Small Preview */}
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            title="Click to view in modal"
                            className="relative group w-28 h-16 rounded-xl bg-[#040d12] border border-[#deded8] overflow-hidden flex items-center justify-center hover:border-[#028f99] transition-all cursor-pointer"
                          >
                            {isVideo ? (
                              <>
                                <video
                                  src={mediaUrl}
                                  muted
                                  preload="metadata"
                                  playsInline
                                  className="w-full h-full object-cover pointer-events-none"
                                />
                                <span className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                                  <span className="w-7 h-7 rounded-full bg-white/90 text-neutral-900 flex items-center justify-center shadow">
                                    <Play size={13} className="ml-0.5" fill="currentColor" />
                                  </span>
                                </span>
                              </>
                            ) : (
                              <img
                                src={mediaUrl}
                                alt="Gallery"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                onError={(e) => {
                                  e.target.src = '/assets/blck-monogram.png';
                                }}
                              />
                            )}
                          </button>
                        </td>

                        {/* Type Badge */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase ${
                              isVideo
                                ? 'bg-sky-50 text-sky-700 border border-sky-200'
                                : 'bg-neutral-100 text-neutral-700 border border-[#deded8]'
                            }`}
                          >
                            {isVideo ? <Video size={13} /> : <ImageIcon size={13} />}
                            <span>{item.type}</span>
                          </span>
                        </td>

                        {/* Created */}
                        <td className="px-5 py-4 text-xs font-mono text-neutral-400 hidden sm:table-cell">
                          {new Date(item.createdAt).toLocaleDateString('en-IN')}
                        </td>

                        {/* Boolean Status Toggle */}
                        <td className="px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                              item.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                item.isActive ? 'translate-x-6' : 'translate-x-1'
                              }`}
                            />
                          </button>
                          <div
                            className={`text-[10px] font-mono font-bold mt-1 ${
                              item.isActive ? 'text-emerald-600' : 'text-neutral-400'
                            }`}
                          >
                            {item.isActive ? 'Active' : 'Inactive'}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="p-2 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete"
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

      {/* Landscape View Modal */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl border border-[#deded8] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#deded8]">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {previewItem.type === 'video' ? 'Video Preview' : 'Image Preview'}
                </span>
                <StatusBadge status={previewItem.isActive ? 'Active' : 'Inactive'} />
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="bg-[#040d12] w-full aspect-video flex items-center justify-center">
              {previewItem.type === 'video' ? (
                <video
                  src={previewItem.media?.url}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={previewItem.media?.url}
                  alt="Gallery Preview"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src = '/assets/blck-monogram.png';
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Simple Add / Edit Modal (File + Type only) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md border border-[#deded8] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#deded8]">
              <h2 className="text-base font-extrabold font-heading text-neutral-900 uppercase tracking-tight">
                {editingItem ? 'Edit Gallery Media' : 'Add Gallery Media'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 text-sm">
              {/* Type Dropdown */}
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 mb-1.5">
                  Media Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-white font-sans"
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
              </div>

              {/* Single File Upload */}
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 mb-2">
                  Upload File {!editingItem && <span className="text-rose-500">*</span>}
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept={mediaType === 'video' ? 'video/*' : 'image/*'}
                  onChange={(e) => {
                    handleFileSelect(e.target.files?.[0]);
                    e.target.value = '';
                  }}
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
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                    isDragging
                      ? 'border-[#028f99] bg-[#028f99]/5'
                      : 'border-neutral-300 hover:border-neutral-400 bg-[#fbfbfa]'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600">
                    <UploadCloud size={20} />
                  </div>
                  <div className="text-xs font-medium text-neutral-700">
                    <span className="font-bold text-[#028f99]">Click to upload</span> or drag and drop
                  </div>
                  <p className="text-[11px] text-neutral-400 font-mono">
                    {mediaType === 'video' ? 'MP4, WEBM, MOV' : 'PNG, JPG, WEBP, GIF'}
                  </p>
                </div>

                {previewUrl && (
                  <div className="mt-3 rounded-2xl border border-[#deded8] bg-[#040d12] overflow-hidden aspect-video relative flex items-center justify-center">
                    {mediaType === 'video' ? (
                      <video
                        src={previewUrl}
                        controls
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                )}

                {formError && <p className="text-xs text-rose-500 font-mono mt-1.5">{formError}</p>}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#deded8]">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-all disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 shadow-xs"
                >
                  {isSaving && <Loader2 size={13} className="animate-spin" />}
                  {editingItem ? 'Save Changes' : 'Upload Media'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
