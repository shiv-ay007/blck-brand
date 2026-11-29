import { useState } from 'react';
import { Calendar, ArrowUpRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const blogsData = [
  {
    id: 1,
    category: 'STYLE GUIDE',
    title: 'How to Style Statement Socks with Sneakers & Baggy Fits',
    date: 'Nov 28, 2026',
    image: '/assets/lookbook/lookbook-01.webp',
    // Full photo slow color overlay colors
    overlayGradient: 'from-[#042f2e]/90 via-[#068F8F]/60 to-[#7CC5BE]/30',
    hoverOverlay: 'from-[#021f1e] via-[#068F8F]/80 to-[#7CC5BE]/60',
    curveAccent: '#7CC5BE',
    badgeBg: '#068F8F',
  },
  {
    id: 2,
    category: 'FABRIC TECH',
    title: 'Bamboo Fiber vs Combed Cotton: What Keeps Feet Fresh All Day?',
    date: 'Nov 26, 2026',
    image: '/assets/lookbook/lookbook-06.webp',
    overlayGradient: 'from-[#3b0764]/90 via-[#9333ea]/60 to-[#ec4899]/30',
    hoverOverlay: 'from-[#2e0550] via-[#9333ea]/80 to-[#ec4899]/60',
    curveAccent: '#ec4899',
    badgeBg: '#9333ea',
  },
  {
    id: 3,
    category: 'GIFTING GUIDE',
    title: 'Secret Santa & Holiday Drops: Curated Sock Boxes Under ₹999',
    date: 'Nov 24, 2026',
    image: '/assets/lookbook/lookbook-04.webp',
    overlayGradient: 'from-[#451a03]/90 via-[#ea580c]/60 to-[#f59e0b]/30',
    hoverOverlay: 'from-[#2d1102] via-[#ea580c]/80 to-[#f59e0b]/60',
    curveAccent: '#f59e0b',
    badgeBg: '#ea580c',
  },
];

export default function DailyBlogsSection() {
  return (
    <section className="relative w-full py-12 sm:py-16 md:py-20 bg-white text-[#111827] font-sans border-t border-gray-100">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        
        {/* Centered Heading matching reference */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#068F8F] mb-2">
            <BookOpen size={14} />
            Editorial Stories
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0f172a] font-sans">
            Our blogs
          </h2>
        </div>

        {/* 3-Column Responsive Grid - Perfectly fits screen without cutting off */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 md:gap-7">
          {blogsData.map((blog) => (
            <article
              key={blog.id}
              className="group relative rounded-2xl bg-[#fafafa] border border-gray-200/90 hover:border-gray-300 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg overflow-hidden flex flex-col justify-between"
            >
              {/* Photo Container with Full Slow Color Overlay & Corner-to-Corner Curve */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-900 select-none">
                {/* Background Image */}
                <img
                  src={blog.image}
                  alt={blog.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-1000 ease-out"
                />

                {/* Base Full Image Color Overlay (Smooth, Slow Transition) */}
                <div
                  className={`absolute inset-0 bg-gradient-to-tr ${blog.overlayGradient} mix-blend-multiply opacity-55 group-hover:opacity-0 transition-opacity duration-1000 ease-in-out`}
                />

                {/* Hover Full Image Color Wash (Fades in slowly on hover) */}
                <div
                  className={`absolute inset-0 bg-gradient-to-tr ${blog.hoverOverlay} mix-blend-multiply opacity-0 group-hover:opacity-90 transition-opacity duration-1000 ease-in-out`}
                />

                {/* Full-width Diagonal Curved Ambient Wave from Right Corner to Left Corner */}
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-1000 ease-out group-hover:scale-105"
                  viewBox="0 0 400 250"
                  preserveAspectRatio="none"
                >
                  {/* Slow Curved Sweep Path */}
                  <path
                    d="M 400,0 L 400,140 C 260,220 140,160 0,250 L 0,0 Z"
                    fill="white"
                    fillOpacity="0.08"
                    className="group-hover:fill-opacity-15 transition-all duration-1000"
                  />
                  {/* Subtle Glowing Curve Line */}
                  <path
                    d="M 400,140 C 260,220 140,160 0,250"
                    fill="none"
                    stroke={blog.curveAccent}
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    className="opacity-75 group-hover:opacity-100 group-hover:stroke-white transition-all duration-1000"
                  />
                </svg>

                {/* Minimal Category Pill Top-Right */}
                <div className="absolute top-3 right-3 z-10">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-white shadow-sm transition-transform duration-500 group-hover:scale-105 inline-block"
                    style={{ backgroundColor: blog.badgeBg }}
                  >
                    {blog.category}
                  </span>
                </div>
              </div>

              {/* Compact Bottom Text Area (Chota aur Sleek) */}
              <div className="p-4 sm:p-5 flex flex-col justify-between flex-1">
                <div>
                  {/* Date with Calendar Icon */}
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium mb-1.5">
                    <Calendar size={13} className="text-gray-400" />
                    <span>{blog.date}</span>
                  </div>

                  {/* Blog Title (Compact, 2 lines max) */}
                  <h3 className="text-sm sm:text-base font-bold text-[#0f172a] group-hover:text-[#068F8F] transition-colors duration-300 line-clamp-2 leading-snug">
                    {blog.title}
                  </h3>
                </div>

                {/* Bottom Read More Action (Compact matching reference) */}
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
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}
