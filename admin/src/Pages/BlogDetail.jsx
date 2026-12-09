import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Calendar,
  Clock,
  User,
  Tag,
  FileText,
  Loader2,
} from 'lucide-react';
import {
  useGetBlogByIdQuery,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useToggleBlogStatusMutation,
} from '../store/api/blogApi.js';
import BlogModal from '../Components/BlogModal.jsx';
import StatusBadge from '../Components/StatusBadge.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

export default function BlogDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetBlogByIdQuery(id);
  const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
  const [deleteBlog] = useDeleteBlogMutation();
  const [toggleStatus] = useToggleBlogStatusMutation();

  const [editOpen, setEditOpen] = useState(false);

  const blog = data?.data;

  const handleToggleStatus = async () => {
    if (!blog) return;
    try {
      const res = await toggleStatus(blog._id).unwrap();
      toast.success(
        res.message || `Blog ${blog.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSaveEdit = async (formData) => {
    try {
      await updateBlog({ id: blog._id, formData }).unwrap();
      toast.success('Blog updated successfully!');
      setEditOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update blog');
    }
  };

  const handleDelete = async () => {
    if (!blog) return;
    const result = await Swal.fire({
      title: 'Delete Blog?',
      text: `"${blog.title}" will be removed permanently.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Delete',
    });
    if (!result.isConfirmed) return;
    try {
      await deleteBlog(blog._id).unwrap();
      toast.success('Blog deleted');
      navigate('/blogs');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to delete blog');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 gap-3 text-neutral-400">
        <Loader2 size={24} className="animate-spin" />
        <span className="text-xs font-mono uppercase tracking-wider">
          Loading blog details...
        </span>
      </div>
    );
  }

  if (isError || !blog) {
    return (
      <div className="bg-white border border-[#deded8] rounded-2xl p-12 text-center space-y-4">
        <p className="text-sm font-mono text-rose-500">
          Blog not found or failed to load.
        </p>
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white text-xs font-mono font-bold uppercase tracking-wider rounded-xl hover:bg-black transition-all"
        >
          <ArrowLeft size={14} />
          <span>Back to Blogs</span>
        </Link>
      </div>
    );
  }

  const coverUrl = blog.coverImage?.url || '';

  return (
    <div className="space-y-8 font-sans">
      {/* Top Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#deded8]">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/blogs')}
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 bg-white border border-[#deded8] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Blogs</span>
            </button>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#028f99]">
              {blog.category || 'Editorial'}
            </span>
            <StatusBadge status={blog.isActive ? 'Active' : 'Inactive'} />
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight font-heading">
            {blog.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-neutral-500">
            <span className="flex items-center gap-1.5">
              <User size={13} className="text-[#028f99]" />
              {blog.author || 'BLCK Editorial'}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar size={13} className="text-[#028f99]" />
              {new Date(blog.publishedDate || blog.createdAt).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="text-[#028f99]" />
              {blog.readTime || '3 min read'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Active Toggle */}
          <div className="flex items-center gap-2.5 bg-white border border-[#deded8] px-3.5 py-2 rounded-xl">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
              {blog.isActive ? 'Active' : 'Inactive'}
            </span>
            <button
              type="button"
              onClick={handleToggleStatus}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                blog.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  blog.isActive ? 'translate-x-6' : 'translate-x-1'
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
            <span>Edit Blog</span>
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

      {/* Hero Cover Image */}
      {coverUrl && (
        <div className="bg-white border border-[#deded8] rounded-3xl overflow-hidden shadow-xs">
          <div className="w-full max-h-[440px] bg-[#040d12] flex items-center justify-center overflow-hidden">
            <img
              src={coverUrl}
              alt={blog.title}
              className="w-full h-full max-h-[440px] object-cover"
              onError={(e) => {
                e.target.src = '/assets/blck-monogram.png';
              }}
            />
          </div>
        </div>
      )}

      {/* Article Body & Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Main Editorial Content */}
        <div className="lg:col-span-8 bg-white border border-[#deded8] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          {blog.excerpt && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[#f7f7f4] border-l-4 border-[#028f99] text-sm sm:text-base text-neutral-700 font-medium leading-relaxed">
              {blog.excerpt}
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">
              <FileText size={14} className="text-[#028f99]" />
              <span>Article Body</span>
            </div>
            <div className="text-sm sm:text-base text-neutral-800 leading-relaxed whitespace-pre-line font-sans">
              {blog.description}
            </div>
          </div>

          {(blog.tags || []).length > 0 && (
            <div className="pt-5 border-t border-[#deded8]/70 flex flex-wrap items-center gap-2">
              <Tag size={14} className="text-neutral-400 mr-1" />
              {blog.tags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className="px-3 py-1 bg-[#f7f7f4] border border-[#deded8] text-neutral-700 text-xs font-mono font-semibold rounded-lg"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar Metadata & Audit */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold font-heading uppercase tracking-wider text-neutral-900 pb-3 border-b border-[#deded8]/70">
              Blog Metadata & SEO
            </h2>

            <div className="space-y-3.5 text-xs">
              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  URL Slug
                </span>
                <span className="font-mono font-bold text-[#028f99] mt-0.5 block break-all">
                  /{blog.slug}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Blog ID
                </span>
                <span className="font-mono text-neutral-800 mt-0.5 block break-all">
                  {blog._id}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Active Status (Boolean)
                </span>
                <span className="font-mono font-bold text-neutral-800 mt-0.5 block">
                  {blog.isActive ? 'true (Active)' : 'false (Inactive)'}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Published Date
                </span>
                <span className="font-mono text-neutral-800 mt-0.5 block">
                  {new Date(blog.publishedDate || blog.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Created On
                </span>
                <span className="font-mono text-neutral-800 mt-0.5 block">
                  {new Date(blog.createdAt).toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <span className="font-mono text-neutral-400 uppercase tracking-wider block">
                  Last Updated
                </span>
                <span className="font-mono text-neutral-800 mt-0.5 block">
                  {new Date(blog.updatedAt).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <BlogModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleSaveEdit}
        blog={blog}
        isSaving={isUpdating}
      />
    </div>
  );
}
