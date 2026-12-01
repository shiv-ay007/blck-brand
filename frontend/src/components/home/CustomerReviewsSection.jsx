import { useRef, useState } from 'react';
import { Star, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';

const reviewsData = [
  {
    id: 1,
    rating: 5,
    quote:
      "I've tried a lot of sock brands, but the comfort level of BLCK is honestly different. The elastic stays perfect even after multiple washes, and the designs actually stand out. It's one of those small upgrades you notice every single day.",
    author: 'Nidhi S.',
    location: 'NEW DELHI, INDIA',
    product: 'Designer Crew Socks',
  },
  {
    id: 2,
    rating: 5,
    quote:
      'Finally found socks that look stylish without compromising comfort. The fabric feels super soft, breathable, and doesn’t make my feet sweaty even after wearing them all day. Packaging and quality both feel premium.',
    author: 'Rushal M.',
    location: 'MUMBAI, INDIA',
    product: '310 Teal Monster Crew',
  },
  {
    id: 3,
    rating: 5,
    quote:
      'I ordered one combo just to try, and now my whole drawer is basically BLCK. The quality, fit, and unique designs are addictive. Even after regular heavy rotation, they don’t loosen or slip like most other socks.',
    author: 'Janith K.',
    location: 'BENGALURU, INDIA',
    product: 'The 3-Pair Collection',
  },
  {
    id: 4,
    rating: 5,
    quote:
      'The organic bamboo socks are unbelievable. Unbelievably soft, zero friction around the toes, and completely odor-free even through 14-hour shoots and travel. 10/10 execution.',
    author: 'Tanya V.',
    location: 'PUNE, INDIA',
    product: 'Aqua Breeze Bamboo',
  },
  {
    id: 5,
    rating: 5,
    quote:
      'Proper streetwear aesthetic. The architectural flame jacquard paired with retro Dunks is straight fire. Quality is heavier and more durable than imported hype brands.',
    author: 'Kabir R.',
    location: 'HYDERABAD, INDIA',
    product: 'Tejas Crimson Crew',
  },
  {
    id: 6,
    rating: 5,
    quote:
      'Super premium combed cotton. Zero loose threads inside, stays up without biting into the calf, and fast 2-day delivery to my doorstep. Customer for life.',
    author: 'Ananya D.',
    location: 'CHANDIGARH, INDIA',
    product: 'Wisco Retro Edition',
  },
];

export default function CustomerReviewsSection() {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const scrollAmount = 380;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
    setTimeout(checkScroll, 350);
  };

  return (
    <section className="relative w-full py-16 sm:py-20 md:py-24 bg-[#FAF8F5] text-[#111827] font-sans overflow-hidden border-t border-[#ede8e1]">
      {/* Giant Ambient Watermark Quote Mark */}
      <span
        aria-hidden="true"
        className="absolute top-2 left-6 sm:left-12 text-[140px] sm:text-[220px] font-serif font-black text-black/[0.03] select-none pointer-events-none leading-none -z-0"
      >
        “
      </span>

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Top Header Row with Rating Widget */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <div className="flex items-center gap-2 text-xs sm:text-[13px] font-bold uppercase tracking-widest text-[#068F8F] mb-3">
              <span className="w-6 h-[2px] bg-[#068F8F]" />
              Trusted Across India
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#112340] font-serif">
              Loved by <span className="text-[#068F8F]">1 Lakh+</span> Happy Customers
            </h2>
          </div>

          {/* Right Side: Big 4.9 Rating Box */}
          <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm px-5 py-3.5 rounded-2xl border border-[#ede8e1] shadow-sm self-start md:self-auto">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f172a]">
              4.9
            </span>
            <div className="flex flex-col">
              <div className="flex items-center gap-1 text-[#f59e0b]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={15} fill="#f59e0b" strokeWidth={0} />
                ))}
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-gray-500 mt-0.5">
                10,000+ verified reviews
              </span>
            </div>
          </div>
        </div>

        {/* 4-Column Stats Counter Bar */}
        <div className="w-full mb-12 sm:mb-16 bg-white rounded-2xl border border-[#ede8e1] shadow-sm overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#ede8e1]">
            <div className="p-5 sm:p-6 text-center hover:bg-[#FAF8F5]/60 transition-colors">
              <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0f172a] tracking-tight">
                5L+
              </div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">
                Pairs Sold
              </div>
            </div>

            <div className="p-5 sm:p-6 text-center hover:bg-[#FAF8F5]/60 transition-colors">
              <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0f172a] tracking-tight">
                450+
              </div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">
                Cities in India
              </div>
            </div>

            <div className="p-5 sm:p-6 text-center hover:bg-[#FAF8F5]/60 transition-colors">
              <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0f172a] tracking-tight">
                120+
              </div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">
                Unique Designs
              </div>
            </div>

            <div className="p-5 sm:p-6 text-center hover:bg-[#FAF8F5]/60 transition-colors">
              <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0f172a] tracking-tight flex items-center justify-center gap-1">
                4.9<span className="text-[#f59e0b] text-xl sm:text-2xl">★</span>
              </div>
              <div className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">
                Average Rating
              </div>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Arrows Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400">
            Real Feedback from Streetwear Enthusiasts
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all ${
                canScrollLeft
                  ? 'border-gray-300 text-gray-800 hover:bg-white hover:border-[#068F8F] shadow-sm'
                  : 'border-gray-200 text-gray-300 cursor-not-allowed opacity-50'
              }`}
              aria-label="Previous reviews"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all ${
                canScrollRight
                  ? 'border-gray-300 text-gray-800 hover:bg-white hover:border-[#068F8F] shadow-sm'
                  : 'border-gray-200 text-gray-300 cursor-not-allowed opacity-50'
              }`}
              aria-label="Next reviews"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Smooth Scrollable Reviews Cards Track */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-4 sm:gap-6 overflow-x-auto scrollbar-none pb-4 snap-x snap-mandatory scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {reviewsData.map((item) => (
            <div
              key={item.id}
              className="flex-shrink-0 w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-2*1.5rem)/3)] p-6 sm:p-7 rounded-2xl bg-white border border-[#ede8e1] shadow-sm hover:shadow-md hover:border-[#7CC5BE] transition-all duration-300 flex flex-col justify-between snap-start group"
            >
              <div>
                {/* Top: 5 Stars + Verified Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-[#f59e0b]">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} size={15} fill="#f59e0b" strokeWidth={0} />
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ecfdf5] text-[#059669] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider border border-[#a7f3d0]">
                    <CheckCircle2 size={12} strokeWidth={2.5} />
                    Verified
                  </span>
                </div>

                {/* Review Body */}
                <p className="text-xs sm:text-[13px] text-gray-600 font-sans leading-relaxed italic line-clamp-5">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              {/* Bottom Author & Product Tag */}
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-left">
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#0f172a]">
                    {item.author}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    {item.location}
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] sm:text-[11px] font-bold text-[#068F8F] bg-[#7CC5BE]/10 px-2.5 py-1 rounded-md">
                    {item.product}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
