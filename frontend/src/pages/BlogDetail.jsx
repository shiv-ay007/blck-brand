import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Loader2, Tag, User } from 'lucide-react';
import { useGetBlogByIdQuery } from '../store/api/catalogApi.js';
import SeoHead from '../components/seo/SeoHead.jsx';
import { buildArticleSchema, buildBreadcrumbSchema } from '../utils/seoConfig.js';

export default function BlogDetail() {
  const { id } = useParams();
  const { data: blogRes, isLoading, isError } = useGetBlogByIdQuery(id, { skip: !id });
  const blog = blogRes?.data;

  if (isLoading) {
    return (
      <div className="w-[min(100%-32px,1100px)] mx-auto pt-[140px] pb-[140px] min-h-[65vh] flex flex-col items-center justify-center gap-3">
        <Loader2 size={28} className="animate-spin text-[#068F8F]" />
        <span className="font-mono text-xs uppercase tracking-widest text-[#112340]">
          Loading article...
        </span>
      </div>
    );
  }

  if (isError || !blog || !blog.isActive || blog.isDeleted) {
    return (
      <div className="w-[min(100%-32px,1100px)] mx-auto pt-[120px] pb-[120px] min-h-[65vh] flex flex-col items-center justify-center text-center">
        <SeoHead
          title="Article Not Found | BLCK Official"
          description="This BLCK journal article could not be found."
          canonicalPath={`/blog/${id}`}
          robots="noindex, nofollow"
        />
        <h1 className="font-serif text-[clamp(36px,6vw,68px)] text-[#112340] tracking-tight mb-6">
          ARTICLE NOT FOUND.
        </h1>
        <Link
          to="/"
          className="min-h-[52px] px-7 rounded-full inline-flex items-center gap-3 font-serif text-xs font-bold tracking-[0.07em] uppercase bg-[#041a20] text-white hover:bg-[#068F8F] transition-colors no-underline"
        >
          <span>BACK TO HOME</span>
          <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  const formattedDate = blog.publishedDate
    ? new Date(blog.publishedDate).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
    <article className="w-[min(100%-32px,960px)] mx-auto pt-[108px] sm:pt-[124px] pb-24">
      <SeoHead
        title={`${blog.title} | BLCK Journal India`}
        description={(blog.excerpt || blog.description || blog.title).replace(/\s+/g, ' ').trim().slice(0, 160)}
        canonicalPath={`/blog/${id}`}
        ogType="article"
        ogImage={blog.coverImage?.url}
        schemas={[
          buildArticleSchema({
            title: blog.title,
            description: (blog.excerpt || blog.description || blog.title).replace(/\s+/g, ' ').trim().slice(0, 200),
            image: blog.coverImage?.url,
            url: `/blog/${id}`,
            author: blog.author,
            datePublished: blog.publishedDate,
            category: blog.category,
          }),
          buildBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Blog', url: `/blog/${id}` },
            { name: blog.title, url: `/blog/${id}` },
          ]),
        ]}
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 font-mono font-bold text-[11px] tracking-[0.1em] text-gray-500 pb-6 border-b border-[#deded8] flex-wrap">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[#112340] hover:text-[#068F8F] transition-colors no-underline"
        >
          <ArrowLeft size={14} /> HOME
        </Link>
        <span>/</span>
        <span className="uppercase">BLOGS</span>
        <span>/</span>
        <span className="text-[#068F8F] uppercase truncate max-w-[260px]">{blog.title}</span>
      </div>

      {/* Header */}
      <header className="mt-8 mb-8">
        <span className="inline-block px-3 py-1 rounded-full bg-[#068F8F]/15 text-[#068F8F] font-mono text-[11px] font-bold uppercase tracking-widest mb-4">
          {blog.category || 'EDITORIAL'}
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-[1.12] text-[#112340] tracking-tight m-0">
          {blog.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 mt-5 text-xs font-mono text-gray-500">
          <span className="inline-flex items-center gap-1.5">
            <User size={14} className="text-[#068F8F]" />
            {blog.author || 'BLCK Editorial'}
          </span>
          {formattedDate && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-[#068F8F]" />
              {formattedDate}
            </span>
          )}
          {blog.readTime && (
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} className="text-[#068F8F]" />
              {blog.readTime}
            </span>
          )}
        </div>
      </header>

      {/* Cover Image */}
      {blog.coverImage?.url && (
        <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden bg-gray-100 border border-[#e5e5e0] mb-8 shadow-sm">
          <img
            src={blog.coverImage.url}
            alt={blog.title}
            className="w-full h-full object-cover object-center"
          />
        </div>
      )}

      {/* Excerpt */}
      {blog.excerpt && (
        <p className="text-base sm:text-lg font-medium text-[#112340] leading-relaxed bg-[#f7f7f4] border-l-4 border-[#068F8F] px-5 py-4 rounded-r-xl mb-8">
          {blog.excerpt}
        </p>
      )}

      {/* Body Description */}
      <div className="text-[#374151] text-base leading-[1.85] whitespace-pre-line font-sans">
        {blog.description}
      </div>

      {/* Tags */}
      {Array.isArray(blog.tags) && blog.tags.length > 0 && (
        <div className="mt-10 pt-6 border-t border-[#deded8] flex flex-wrap items-center gap-2">
          <Tag size={14} className="text-[#068F8F]" />
          {blog.tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="px-3 py-1 rounded-full bg-[#f7f7f4] border border-[#deded8] text-xs font-mono text-[#112340]"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
