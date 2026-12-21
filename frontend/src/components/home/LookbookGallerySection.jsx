import { useState, useEffect, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight, Maximize2, Loader2, Play } from 'lucide-react';
import SliderImport from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { useGetActiveGalleryQuery } from '../../store/api/catalogApi.js';

const Slider = SliderImport.default || SliderImport;

// const lookbookItems = [
//   { id: 1, image: '/assets/lookbook/lookbook-01.webp', title: 'Red Flame Edition', subtitle: 'Urban Staircase Candid' },
// ];

export default function LookbookGallerySection() {
  const [activeModalIndex, setActiveModalIndex] = useState(null);
  const { data: galleryRes, isLoading } = useGetActiveGalleryQuery();

  const galleryItems = useMemo(
    () =>
      (galleryRes?.data || []).map((item, idx) => ({
        id: item._id,
        url: item.media?.url || '',
        type: item.type || 'image',
        index: idx,
      })),
    [galleryRes]
  );

  // Ensure enough slides for smooth infinite looping even with 5 or fewer items
  const sliderItems = useMemo(() => {
    if (!galleryItems.length) return [];
    if (galleryItems.length >= 6) return galleryItems;
    const repeated = [];
    while (repeated.length < 6) {
      repeated.push(...galleryItems);
    }
    return repeated;
  }, [galleryItems]);

  const activeModalItem =
    activeModalIndex !== null && galleryItems[activeModalIndex]
      ? galleryItems[activeModalIndex]
      : null;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeModalIndex === null || !galleryItems.length) return;
      if (e.key === 'Escape') setActiveModalIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveModalIndex((prev) => (prev + 1) % galleryItems.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveModalIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModalIndex, galleryItems.length]);

  const handleNext = (e) => {
    if (e) e.stopPropagation();
    if (!galleryItems.length) return;
    setActiveModalIndex((prev) => (prev + 1) % galleryItems.length);
  };

  const handlePrev = (e) => {
    if (e) e.stopPropagation();
    if (!galleryItems.length) return;
    setActiveModalIndex((prev) => (prev - 1 + galleryItems.length) % galleryItems.length);
  };

  const sliderSettings = {
    dots: false,
    arrows: false,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 0,
    speed: 5500,
    cssEase: 'linear',
    slidesToShow: 5,
    slidesToScroll: 1,
    pauseOnHover: true,
    swipeToSlide: true,
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 4 } },
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 640, settings: { slidesToShow: 2 } },
    ],
  };

  return (
    <section className="relative w-full py-12 sm:py-16 md:py-20 bg-white text-[#111827] font-sans overflow-hidden">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8">
        {/* Minimal Centered Header */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#112340] font-serif">
            Explore Look Book
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-[#112340]/75 font-['Outfit',sans-serif] font-semibold tracking-wide">
            Streetwear in motion · Daily rotation
          </p>
        </div>

        {/* Dynamic Infinite React-Slick Gallery Slider */}
        {isLoading ? (
          <div className="py-16 flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-gray-500">
            <Loader2 size={18} className="animate-spin text-[#068F8F]" />
            <span>Loading lookbook...</span>
          </div>
        ) : sliderItems.length > 0 ? (
          <div className="-mx-2">
            <Slider {...sliderSettings}>
              {sliderItems.map((item, slideIdx) => (
                <div key={`${item.id}-${slideIdx}`} className="px-2 py-2">
                  <div
                    onClick={() => setActiveModalIndex(item.index)}
                    className="group relative aspect-[3/4] sm:aspect-[4/5] rounded-xl sm:rounded-2xl overflow-hidden bg-gray-100 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 select-none"
                  >
                    {item.type === 'video' ? (
                      <video
                        src={item.url}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <img
                        src={item.url}
                        alt={`BLCK Look ${item.index + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    )}

                    {/* Minimal Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 sm:p-4 text-white">
                      <div className="flex justify-end">
                        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center text-white/90">
                          {item.type === 'video' ? <Play size={13} /> : <Maximize2 size={13} />}
                        </span>
                      </div>

                      <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                        <span className="text-[11px] font-semibold text-[#7CC5BE] tracking-widest uppercase block">
                          Look {String(item.index + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-mono text-white/90 uppercase">
                          {item.type === 'video' ? 'Watch Reel' : 'View Photo'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        ) : (
          <div className="py-12 text-center font-mono text-xs text-gray-400">
            No gallery items available right now.
          </div>
        )}
      </div>

      {/* Lightbox Modal (Video has full controls here) */}
      {activeModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-6"
          onClick={() => setActiveModalIndex(null)}
        >
          <button
            onClick={() => setActiveModalIndex(null)}
            className="absolute top-4 right-4 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
            aria-label="Close Lightbox"
          >
            <X size={22} />
          </button>

          {galleryItems.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
                aria-label="Previous Look"
              >
                <ChevronLeft size={24} />
              </button>

              <button
                onClick={handleNext}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-all hover:scale-110 cursor-pointer"
                aria-label="Next Look"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div
            className="relative max-w-5xl max-h-[85vh] flex flex-col items-center justify-center select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {activeModalItem.type === 'video' ? (
              <video
                src={activeModalItem.url}
                controls
                autoPlay
                playsInline
                className="max-h-[78vh] w-auto max-w-full rounded-lg sm:rounded-xl shadow-2xl bg-black"
              />
            ) : (
              <img
                src={activeModalItem.url}
                alt={`BLCK Look ${activeModalItem.index + 1}`}
                className="max-h-[78vh] w-auto max-w-full object-contain rounded-lg sm:rounded-xl shadow-2xl"
              />
            )}

            <div className="mt-3 flex items-center gap-3 text-white/90 text-center">
              <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#7CC5BE]">
                {String(activeModalItem.index + 1).padStart(2, '0')} /{' '}
                {String(galleryItems.length).padStart(2, '0')}
              </span>
              <span className="text-white/40">•</span>
              <span className="text-xs font-mono uppercase tracking-wider text-white/80">
                {activeModalItem.type === 'video' ? 'Lookbook Video' : 'Lookbook Photo'}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
