import { useState } from 'react';

const pillars = [
  {
    id: 'india',
    title: 'Made in India',
    description: 'Proudly crafted in India with global standards of quality and care.',
    badgeTop: 'MADE IN INDIA',
    badgeBottom: 'ORIGINAL BLCK',
    // SVG icon in center
    renderCenterIcon: () => (
      // India silhouette / emblem icon
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-[#111827]">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
      </svg>
    ),
  },
  {
    id: 'sustainable',
    title: 'Sustainably Crafted',
    description: 'Made with responsibly sourced materials and mindful design.',
    badgeTop: 'SUSTAINABLY CRAFTED',
    badgeBottom: 'ORGANIC COTTON',
    renderCenterIcon: () => (
      // Eco leaf & water droplet
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-[#111827]">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    id: 'shipping',
    title: 'Free Shipping',
    description: 'We deliver within 2-5 days across India on all orders.',
    badgeTop: 'FREE SHIPPING',
    badgeBottom: 'FAST DISPATCH',
    renderCenterIcon: () => (
      // Delivery truck
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-[#111827]">
        <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
        <path d="M15 18H9" />
        <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
        <circle cx="17" cy="18" r="2" />
        <circle cx="7" cy="18" r="2" />
      </svg>
    ),
  },
  {
    id: 'returns',
    title: '7-Day Easy Returns',
    description: 'Hassle-free size exchange and 100% replacement guarantee.',
    badgeTop: '7 DAYS RETURN',
    badgeBottom: 'HASSLE FREE',
    renderCenterIcon: () => (
      // Circular exchange / replacement shield
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-[#111827]">
        <path d="m3 12 4-4v3h10a4 4 0 0 1 4 4v2" />
        <path d="m21 12-4 4v-3H7a4 4 0 0 1-4-4V7" />
      </svg>
    ),
  },
];

export default function BrandPillarsSection() {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <section className="relative w-full py-14 sm:py-16 md:py-20 bg-white text-[#111827] font-sans border-t border-gray-100 overflow-hidden">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        
        {/* Section Heading with BLCK Logo Lockup */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="flex items-center justify-center gap-3 sm:gap-5 mb-4 sm:mb-5">
            <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#068F8F]/70" aria-hidden="true" />
            <div className="inline-flex items-center justify-center px-8 sm:px-11 py-3 sm:py-3.5 min-w-[165px] sm:min-w-[205px] rounded-full bg-[#041a20] border border-[#0f4a54] shadow-[0_8px_24px_rgba(6,143,143,0.22)]">
              <img
                src="/assets/blck-wordmark.png"
                alt="BLCK"
                className="h-5 sm:h-6 w-auto object-contain brightness-0 invert"
              />
            </div>
            <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#068F8F]/70" aria-hidden="true" />
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-[38px] font-bold tracking-tight text-[#112340] font-serif">
            Built with purpose. Delivered with Pride
          </h2>
          <div className="w-16 h-1 bg-[#068F8F] mx-auto mt-4 rounded-full opacity-80" />
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
          {pillars.map((item, index) => {
            const isHovered = hoveredId === item.id;
            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group relative flex items-center gap-4 sm:gap-5 p-5 sm:p-6 rounded-2xl bg-[#f5f6f8] hover:bg-[#eef2f5] border border-gray-200/80 hover:border-[#7CC5BE] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_30px_rgba(6,143,143,0.12)] cursor-default overflow-hidden"
              >
                {/* Subtle Teal Shimmer on Hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-r from-transparent via-[#7CC5BE]/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none`}
                />

                {/* Stamp Seal Badge Container with Animation */}
                <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] flex-shrink-0 flex items-center justify-center">
                  
                  {/* Outer Rotating Stamp Seal SVG */}
                  <svg
                    viewBox="0 0 100 100"
                    className={`absolute inset-0 w-full h-full transition-transform duration-700 ease-out ${
                      isHovered ? 'rotate-90 scale-105' : 'rotate-0'
                    }`}
                  >
                    {/* Outer Notched / Dotted Stamp Ring */}
                    <circle
                      cx="50"
                      cy="50"
                      r="46"
                      fill="none"
                      stroke="#111827"
                      strokeWidth="2.5"
                      strokeDasharray="4 2"
                      className="opacity-80 group-hover:stroke-[#068F8F] transition-colors"
                    />

                    {/* Inner Solid Border */}
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#111827"
                      strokeWidth="1.5"
                      className="opacity-90 group-hover:stroke-[#068F8F] transition-colors"
                    />

                    {/* SVG Circular Text Path - Top */}
                    <path
                      id={`top-arc-${item.id}`}
                      d="M 18,50 A 32,32 0 0,1 82,50"
                      fill="none"
                    />
                    <text
                      fontSize="7"
                      fontWeight="800"
                      letterSpacing="1.2"
                      fill="#111827"
                      className="group-hover:fill-[#068F8F] transition-colors"
                    >
                      <textPath
                        href={`#top-arc-${item.id}`}
                        startOffset="50%"
                        textAnchor="middle"
                      >
                        {item.badgeTop}
                      </textPath>
                    </text>

                    {/* SVG Circular Text Path - Bottom */}
                    <path
                      id={`bottom-arc-${item.id}`}
                      d="M 82,50 A 32,32 0 0,1 18,50"
                      fill="none"
                    />
                    <text
                      fontSize="6.5"
                      fontWeight="700"
                      letterSpacing="1"
                      fill="#111827"
                      className="group-hover:fill-[#068F8F] transition-colors"
                    >
                      <textPath
                        href={`#bottom-arc-${item.id}`}
                        startOffset="50%"
                        textAnchor="middle"
                      >
                        {item.badgeBottom}
                      </textPath>
                    </text>

                    {/* Decorative Star Accents */}
                    <circle cx="14" cy="50" r="1.5" fill="#111827" />
                    <circle cx="86" cy="50" r="1.5" fill="#111827" />
                  </svg>

                  {/* Center Icon with Pulse */}
                  <div className="relative z-10 w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    {item.renderCenterIcon()}
                  </div>
                </div>

                {/* Right Text Content */}
                <div className="flex flex-col">
                  <h3 className="text-base sm:text-[17px] font-black text-[#0f172a] group-hover:text-[#068F8F] transition-colors font-sans leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-[13px] sm:text-[13.5px] font-semibold text-[#374151] font-sans mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
