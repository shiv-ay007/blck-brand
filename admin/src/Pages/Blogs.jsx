import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Layers,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import {
  useGetBlogsQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useToggleBlogStatusMutation,
} from '../store/api/blogApi.js';
import BlogModal from '../Components/BlogModal.jsx';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

const PAGE_SIZE = 10;
const BLOG_CATEGORIES = [
  'All',
  'Editorial',
  'Lookbook',
  'Culture',
  'Drops',
  'Sustainability',
  'Style Guide',
];

export default function Blogs() {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);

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

  const { data, isLoading, isFetching, isError } = useGetBlogsQuery(queryParams);
  const [createBlog, { isLoading: isCreating }] = useCreateBlogMutation();
  const [updateBlog, { isLoading: isUpdating }] = useUpdateBlogMutation();
  const [deleteBlog] = useDeleteBlogMutation();
  const [toggleStatus] = useToggleBlogStatusMutation();

  const blogs = data?.data || [];
  const total = data?.total ?? blogs.length;
  const totalPages = data?.totalPages || 1;

  const handleOpenCreate = () => {
    setEditingBlog(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (blog) => {
    setEditingBlog(blog);
    setModalOpen(true);
  };

  const handleSave = async (formData) => {
    try {
      if (editingBlog) {
        await updateBlog({ id: editingBlog._id, formData }).unwrap();
        toast.success('Blog updated successfully!');
      } else {
        await createBlog(formData).unwrap();
        toast.success('Blog published successfully!');
        setPage(1);
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || 'Something went wrong');
    }
  };

  const handleToggleStatus = async (blog) => {
    try {
      const res = await toggleStatus(blog._id).unwrap();
      toast.success(
        res.message || `Blog ${blog.isActive ? 'deactivated' : 'activated'}`
      );
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (blog) => {
    const result = await Swal.fire({
      title: 'Delete Blog?',
      text: `"${blog.title}" will be removed.`,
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
      if (blogs.length === 1 && page > 1) setPage((p) => p - 1);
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
              BLOGS & EDITORIAL
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            BLOG MANAGEMENT
          </h1>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold font-mono tracking-wider uppercase rounded-xl transition-all shadow-xs"
        >
          <Plus size={16} />
          <span>Add Blog</span>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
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
              {BLOG_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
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
          </div>

          <span className="text-xs font-mono text-neutral-400">
            {total} {total === 1 ? 'blog' : 'blogs'}
          </span>
        </div>

        <div className="relative min-w-[260px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search title, author, topic..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
          />
        </div>
      </div>

      {/* Blogs Table */}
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
            <span className="text-xs font-mono uppercase tracking-wider">Loading blogs...</span>
          </div>
        ) : isError ? (
          <div className="text-center py-16 text-rose-500 font-mono text-xs">
            Failed to load blogs. Check backend connection.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#deded8] bg-[#f7f7f4]">
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Cover
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500">
                    Title & Summary
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden md:table-cell">
                    Category & Author
                  </th>
                  <th className="text-left px-5 py-3.5 text-[11px] font-mono font-bold uppercase tracking-[0.15em] text-neutral-500 hidden sm:table-cell">
                    Published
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
                {blogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-14 text-neutral-400 font-mono text-xs">
                      No blogs found.
                    </td>
                  </tr>
                ) : (
                  blogs.map((blog) => {
                    const coverUrl = blog.coverImage?.url || '/assets/blck-monogram.png';

                    return (
                      <tr key={blog._id} className="hover:bg-[#f7f7f4] transition-colors">
                        {/* Cover Thumbnail */}
                        <td className="px-5 py-3">
                          <div className="w-20 h-12 rounded-xl bg-[#f7f7f4] border border-[#deded8] overflow-hidden flex items-center justify-center">
                            <img
                              src={coverUrl}
                              alt={blog.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src = '/assets/blck-monogram.png';
                              }}
                            />
                          </div>
                        </td>

                        {/* Title & Excerpt */}
                        <td className="px-5 py-4 max-w-[300px]">
                          <div className="font-semibold text-neutral-900 text-sm truncate">
                            {blog.title}
                          </div>
                          <div className="text-xs text-neutral-500 truncate mt-0.5">
                            {blog.excerpt || blog.description}
                          </div>
                        </td>

                        {/* Category & Author */}
                        <td className="px-5 py-4 hidden md:table-cell">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#f7f7f4] border border-[#deded8] text-xs font-mono text-neutral-700">
                            {blog.category || 'Editorial'}
                          </span>
                          <div className="text-xs text-neutral-400 font-mono mt-1">
                            {blog.author || 'BLCK Editorial'}
                          </div>
                        </td>

                        {/* Published Date & Read Time */}
                        <td className="px-5 py-4 hidden sm:table-cell whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-700">
                            <Calendar size={12} className="text-neutral-400" />
                            <span>
                              {new Date(blog.publishedDate || blog.createdAt).toLocaleDateString(
                                'en-IN'
                              )}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
                            {blog.readTime || '3 min read'}
                          </div>
                        </td>

                        {/* Boolean Status Toggle */}
                        <td className="px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(blog)}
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
                          <div
                            className={`text-[10px] font-mono font-bold mt-1 ${
                              blog.isActive ? 'text-emerald-600' : 'text-neutral-400'
                            }`}
                          >
                            {blog.isActive ? 'Active' : 'Inactive'}
                          </div>
                        </td>

                        {/* Actions: Eye (Detail), Edit, Delete */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => navigate(`/blogs/${blog._id}`)}
                              className="p-2 rounded-lg text-[#028f99] hover:text-[#027c85] hover:bg-[#028f99]/10 transition-colors"
                              title="View Blog Details"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(blog)}
                              className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                              title="Edit Blog"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(blog)}
                              className="p-2 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete Blog"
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

      {/* Add / Edit Blog Modal */}
      <BlogModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        blog={editingBlog}
        isSaving={isSaving}
      />
    </div>
  );
}
