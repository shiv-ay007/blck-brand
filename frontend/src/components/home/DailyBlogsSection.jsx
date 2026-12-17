import { useMemo } from 'react';
import { Calendar, ArrowUpRight, BookOpen, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import SliderImport from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { useGetActiveBlogsQuery } from '../../store/api/catalogApi.js';

const Slider = SliderImport.default || SliderImport;

// const blogsData = [
//   { id: 1, category: 'STYLE GUIDE', title: 'How to Style Statement Socks with Sneakers & Baggy Fits', date: 'Nov 28, 2026', image: '/assets/lookbook/lookbook-01.webp' },
// ];

const cardThemes = [
  {
    overlayGradient: 'from-[#042f2e]/90 via-[#068F8F]/60 to-[#7CC5BE]/30',
    hoverOverlay: 'from-[#021f1e] via-[#068F8F]/80 to-[#7CC5BE]/60',
    curveAccent: '#7CC5BE',
    badgeBg: '#068F8F',
  },
  {
    overlayGradient: 'from-[#3b0764]/90 via-[#9333ea]/60 to-[#ec4899]/30',
    hoverOverlay: 'from-[#2e0550] via-[#9333ea]/80 to-[#ec4899]/60',
    curveAccent: '#ec4899',
    badgeBg: '#9333ea',
  },
  {
    overlayGradient: 'from-[#451a03]/90 via-[#ea580c]/60 to-[#f59e0b]/30',
    hoverOverlay: 'from-[#2d1102] via-[#ea580c]/80 to-[#f59e0b]/60',
    curveAccent: '#f59e0b',
    badgeBg: '#ea580c',
  },
];

export default function DailyBlogsSection() {
  const { data: blogsRes, isLoading } = useGetActiveBlogsQuery();

  const blogs = useMemo(
    () =>
      (blogsRes?.data || []).map((b, idx) => {
        const theme = cardThemes[idx % cardThemes.length];
        const dateLabel = b.publishedDate
          ? new Date(b.publishedDate).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '';
        return {
          ...b,
          id: b._id,
          image: b.coverImage?.url || '/assets/lookbook/lookbook-01.webp',
          date: dateLabel,
          ...theme,
        };
      }),
    [blogsRes]
  );

  const slidesToShow = Math.min(3, Math.max(1, blogs.length));

  const sliderSettings = {
    dots: blogs.length > 1,
    arrows: false,
    infinite: blogs.length > slidesToShow,
    autoplay: blogs.length > 1,
    autoplaySpeed: 3800,
    speed: 700,
    slidesToShow,
    slidesToScroll: 1,
    pauseOnHover: true,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: Math.min(2, Math.max(1, blogs.length)) } },
      { breakpoint: 640, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section className="relative w-full py-12 sm:py-16 md:py-20 bg-white text-[#111827] font-sans border-t border-gray-100 overflow-hidden">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        {/* Centered Heading */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#068F8F] mb-2">
            <BookOpen size={14} />
            Editorial Stories
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#112340] font-serif">
            Our blogs
          </h2>
        </div>

        {/* Dynamic React-Slick Blogs Slider */}
        {isLoading ? (
          <div className="py-14 flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-gray-500">
            <Loader2 size={18} className="animate-spin text-[#068F8F]" />
            <span>Loading blogs...</span>
          </div>
        ) : blogs.length > 0 ? (
          <div className="-mx-3 pb-6">
            <Slider {...sliderSettings}>
              {blogs.map((blog) => (
                <div key={blog.id} className="px-3 py-2">
                  <Link
                    to={`/blog/${blog.id}`}
                    className="group relative rounded-2xl bg-[#fafafa] border border-gray-200/90 hover:border-gray-300 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg overflow-hidden flex flex-col justify-between no-underline"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-900 select-none">
                      <img
                        src={blog.image}
                        alt={`${blog.title} — BLCK Official Journal`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-1000 ease-out"
                      />

                      <div
                        className={`absolute inset-0 bg-gradient-to-tr ${blog.overlayGradient} mix-blend-multiply opacity-55 group-hover:opacity-0 transition-opacity duration-1000 ease-in-out`}
                      />
                      <div
                        className={`absolute inset-0 bg-gradient-to-tr ${blog.hoverOverlay} mix-blend-multiply opacity-0 group-hover:opacity-90 transition-opacity duration-1000 ease-in-out`}
                      />

                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-1000 ease-out group-hover:scale-105"
                        viewBox="0 0 400 250"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M 400,0 L 400,140 C 260,220 140,160 0,250 L 0,0 Z"
                          fill="white"
                          fillOpacity="0.08"
                        />
                        <path
                          d="M 400,140 C 260,220 140,160 0,250"
                          fill="none"
                          stroke={blog.curveAccent}
                          strokeWidth="2"
                          strokeDasharray="4 3"
                          className="opacity-75 group-hover:opacity-100 group-hover:stroke-white transition-all duration-1000"
                        />
                      </svg>

                      <div className="absolute top-3 right-3 z-10">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-white shadow-sm transition-transform duration-500 group-hover:scale-105 inline-block"
                          style={{ backgroundColor: blog.badgeBg }}
                        >
                          {blog.category || 'EDITORIAL'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium mb-1.5">
                          <Calendar size={13} className="text-gray-400" />
                          <span>{blog.date}</span>
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-[#0f172a] group-hover:text-[#068F8F] transition-colors duration-300 line-clamp-2 leading-snug m-0">
                          {blog.title}
                        </h3>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs font-bold tracking-wider text-[#0f172a] group-hover:text-[#068F8F] uppercase flex items-center gap-1 transition-colors duration-300">
                          Read More
                          <ArrowUpRight
                            size={14}
                            strokeWidth={2.5}
                            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                          />
                        </span>

                        <span
                          className="w-2 h-2 rounded-full transition-transform duration-500 group-hover:scale-150"
                          style={{ backgroundColor: blog.curveAccent }}
                        />
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </Slider>
          </div>
        ) : (
          <div className="py-12 text-center font-mono text-xs text-gray-400">
            No blogs published yet.
          </div>
        )}
      </div>
    </section>
  );
}
