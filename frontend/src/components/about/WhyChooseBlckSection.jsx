import { Check, ThumbsDown, ThumbsUp, X } from 'lucide-react';

const comparisonRows = [
  {
    other: 'Elastic Loosens after a few Washes',
    blck: 'Anti-Loosen Elastic (No Sagging)',
  },
  {
    other: 'Slips during Walking',
    blck: 'Breathable Combed Cotton',
  },
  {
    other: 'Traps Sweat & Odor',
    blck: 'Daily-Wear Comfort',
  },
  {
    other: 'Loses shape Quickly',
    blck: 'Holds shape Wash after Wash',
  },
  {
    other: "Random Designs that don't Pair Well",
    blck: 'Designed for daily outfits',
  },
];

export default function WhyChooseBlckSection() {
  return (
    <section
      className="relative w-full py-16 sm:py-20 lg:py-24 bg-[#f7f7f4] text-[#112340] border-b border-[#deded8] overflow-hidden"
      aria-label="Why Choose BLCK comparison"
    >
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto">
        {/* Centered Header Lockup */}
        <div className="flex flex-col items-center text-center mb-10 sm:mb-14">
          <span className="inline-flex items-center gap-2 text-[10.5px] font-mono font-bold tracking-[0.2em] uppercase text-[#068F8F] mb-3">
            00 / THE STANDARD COMPARISON
          </span>
          <div className="inline-flex items-center justify-center px-7 sm:px-9 py-3 sm:py-3.5 rounded-full bg-[#041a20] border border-[#0f4a54] shadow-[0_10px_28px_rgba(4,26,32,0.16)]">
            <h2 className="inline-flex items-center gap-2.5 sm:gap-3 font-serif text-lg sm:text-2xl font-bold tracking-[0.06em] uppercase text-white m-0 leading-none">
              <span>WHY CHOOSE</span>
              <img
                src="/assets/blck-wordmark.png"
                alt="BLCK"
                className="h-[14px] sm:h-[18px] w-auto object-contain [filter:brightness(0)_saturate(100%)_invert(77%)_sepia(21%)_saturate(760%)_hue-rotate(124deg)_brightness(96%)_contrast(87%)]"
              />
            </h2>
          </div>
        </div>

        {/* Comparison Grid: OTHER vs BLCK */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-stretch gap-5 sm:gap-6 lg:gap-5 max-w-6xl mx-auto">
          {/* Left Column: OTHER */}
          <div className="rounded-3xl bg-white border border-[#deded8] p-5 sm:p-7 md:p-8 shadow-xs flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#ecece6]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-red-50 border border-red-200 text-red-500 flex items-center justify-center shrink-0">
                  <ThumbsDown size={16} strokeWidth={2.2} />
                </span>
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-black tracking-tight text-[#112340] m-0">
                    OTHER
                  </h3>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400">
                    Ordinary Socks
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-red-500 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full">
                Standard
              </span>
            </div>

            <div className="flex flex-col gap-3 flex-1 justify-between">
              {comparisonRows.map((row) => (
                <div
                  key={row.other}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#f7f7f4] border border-[#e6e6e0] px-4 py-3.5 text-[#374151]"
                >
                  <span className="text-xs sm:text-sm font-medium font-sans leading-snug">
                    {row.other}
                  </span>
                  <span
                    className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0 shadow-2xs"
                    aria-hidden="true"
                  >
                    <X size={13} strokeWidth={2.8} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Center VS Divider Badge */}
          <div className="flex items-center justify-center py-1 lg:py-0 lg:px-1">
            <div className="w-12 h-12 rounded-full bg-[#041a20] border-2 border-[#7CC5BE] text-[#7CC5BE] font-serif font-black text-sm tracking-wider flex items-center justify-center shadow-[0_8px_24px_rgba(6,143,143,0.28)]">
              VS
            </div>
          </div>

          {/* Right Column: BLCK */}
          <div className="relative rounded-3xl bg-[#041a20] border border-[#0f4a54] p-5 sm:p-7 md:p-8 shadow-[0_20px_50px_rgba(4,26,32,0.22)] flex flex-col overflow-hidden">
            {/* Subtle Ambient Teal Glow */}
            <div
              className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#068F8F]/20 blur-[70px] pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#0f4a54]">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[#7CC5BE] text-[#041a20] flex items-center justify-center shrink-0 shadow-xs">
                  <ThumbsUp size={16} strokeWidth={2.3} />
                </span>
                <div>
                  <img
                    src="/assets/blck-wordmark.png"
                    alt="BLCK"
                    className="h-[17px] sm:h-[20px] w-auto object-contain brightness-0 invert mb-1"
                  />
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#7CC5BE]">
                    Signature Craft
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#041a20] bg-[#7CC5BE] px-2.5 py-1 rounded-full">
                Upgraded
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-3 flex-1 justify-between">
              {comparisonRows.map((row) => (
                <div
                  key={row.blck}
                  className="group flex items-center justify-between gap-3 rounded-xl bg-[#09373f]/85 hover:bg-[#0d4650] border border-[#165863] hover:border-[#7CC5BE]/80 px-4 py-3.5 text-white transition-all duration-300"
                >
                  <span className="text-xs sm:text-sm font-semibold font-sans leading-snug">
                    {row.blck}
                  </span>
                  <span
                    className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(16,185,129,0.45)] group-hover:scale-110 transition-transform"
                    aria-hidden="true"
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
