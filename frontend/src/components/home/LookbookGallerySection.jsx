import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

const lookbookItems = [
  {
    id: 1,
    image: '/assets/lookbook/lookbook-01.webp',
    title: 'Red Flame Edition',
    subtitle: 'Urban Staircase Candid',
  },
  {
    id: 2,
    image: '/assets/lookbook/lookbook-02.webp',
    title: 'Subway Jacquard',
    subtitle: 'Electric Yellow & Black',
  },
  {
    id: 3,
    image: '/assets/lookbook/lookbook-03.webp',
    title: 'Sky Blue Illustrated',
    subtitle: 'Morning Street Stance',
  },
  {
    id: 4,
    image: '/assets/lookbook/lookbook-04.webp',
    title: 'Taxi Fire Edition',
    subtitle: 'NYC Streetwear Stance',
  },
  {
    id: 5,
    image: '/assets/lookbook/lookbook-05.webp',
    title: 'Green Monster 310',
    subtitle: 'Baggy Streetwear Fit',
  },
  {
    id: 6,
    image: '/assets/lookbook/lookbook-06.webp',
    title: 'Teal Signature Monochrome',
    subtitle: 'Brutalist Concrete Rotation',
  },
  {
    id: 7,
    image: '/assets/lookbook/lookbook-07.webp',
    title: 'Stealth Obsidian',
    subtitle: 'Neon Rain Crosswalk',
  },
  {
    id: 8,
    image: '/assets/lookbook/lookbook-08.webp',
    title: 'Sunset Coral Combo',
    subtitle: 'Rooftop Golden Hour',
  },
  {
    id: 9,
    image: '/assets/lookbook/lookbook-09.webp',
    title: 'Heritage Collegiate Cream',
    subtitle: 'Vintage Corner Minimal',
  },
  {
    id: 10,
    image: '/assets/lookbook/lookbook-10.webp',
    title: 'Forest Bamboo Utility',
    subtitle: 'Skatepark Ledge Series',
  },
];

export default function LookbookGallerySection() {
  const [activeModalItem, setActiveModalItem] = useState(null);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!activeModalItem) return;
      if (e.key === 'Escape') setActiveModalItem(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalItem]);

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    if (!activeModalItem) return;
    const currentIndex = lookbookItems.findIndex((item) => item.id === activeModalItem.id);
    const nextIndex = (currentIndex + 1) % lookbookItems.length;
    setActiveModalItem(lookbookItems[nextIndex]);
  };

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    if (!activeModalItem) return;
    const currentIndex = lookbookItems.findIndex((item) => item.id === activeModalItem.id);
    const prevIndex = (currentIndex - 1 + lookbookItems.length) % lookbookItems.length;
    setActiveModalItem(lookbookItems[prevIndex]);
  };

  return (
    <section className="relative w-full py-12 sm:py-16 md:py-20 bg-white text-[#111827] font-sans">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        
        {/* Minimal Centered Header */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#0f172a] font-sans">
            Explore Look Book
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-gray-500 font-sans tracking-wide">
            Streetwear in motion · Daily rotation
          </p>
        </div>

        {/* 5-Column Clean Photo Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
          {lookbookItems.map((item, index) => (
            <div
              key={item.id}
              onClick={() => setActiveModalItem(item)}
              className="group relative aspect-[3/4] sm:aspect-[4/5] rounded-xl sm:rounded-2xl overflow-hidden bg-gray-100 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 select-none"
            >
              {/* Photo */}
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
              />

              {/* Minimal Hover Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 sm:p-4 text-white">
                {/* Top: Minimal Index Counter */}
                <div className="flex justify-end">
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white/90">
                    <Maximize2 size={13} />
                  </span>
                </div>

                {/* Bottom: Minimal Title */}
                <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                  <span className="text-[11px] font-semibold text-[#7CC5BE] tracking-widest uppercase block">
                    Look 0{index + 1}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-white block truncate">
                    {item.title}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Pure Gallery Lightbox Modal */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-6"
          onClick={() => setActiveModalItem(null)}
        >
          {/* Close Button Top Right */}
          <button
            onClick={() => setActiveModalItem(null)}
            className="absolute top-4 right-4 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all hover:scale-105"
            aria-label="Close Lightbox"
          >
            <X size={22} />
          </button>

          {/* Previous Arrow */}
          <button
            onClick={handlePrev}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all hover:scale-110"
            aria-label="Previous Look"
          >
            <ChevronLeft size={24} />
          </button>

          {/* Next Arrow */}
          <button
            onClick={handleNext}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all hover:scale-110"
            aria-label="Next Look"
          >
            <ChevronRight size={24} />
          </button>

          {/* Main Photo Container */}
          <div
            className="relative max-w-5xl max-h-[85vh] flex flex-col items-center justify-center select-none"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeModalItem.image}
              alt={activeModalItem.title}
              className="max-h-[78vh] w-auto max-w-full object-contain rounded-lg sm:rounded-xl shadow-2xl"
            />

            {/* Minimal Bottom Caption Bar */}
            <div className="mt-3 flex items-center gap-3 text-white/90 text-center">
              <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#7CC5BE]">
                {String(activeModalItem.id).padStart(2, '0')} / {String(lookbookItems.length).padStart(2, '0')}
              </span>
              <span className="text-white/40">•</span>
              <span className="text-xs sm:text-sm font-bold text-white tracking-wide">
                {activeModalItem.title}
              </span>
              <span className="hidden sm:inline text-white/40">•</span>
              <span className="hidden sm:inline text-xs text-white/60">
                {activeModalItem.subtitle}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
