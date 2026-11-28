import { Sparkles, Wind, ShieldCheck, Sun } from 'lucide-react';

const statsData = [
  {
    icon: Sparkles,
    title: '500+ Unique Designs',
    subtitle: "Crafted by India's best designers",
  },
  {
    icon: Wind,
    title: 'Breathable & Lightweight',
    subtitle: 'Pure combed cotton fabric',
  },
  {
    icon: ShieldCheck,
    title: '100-Wash Elastic',
    subtitle: 'Never loses shape or grip',
  },
  {
    icon: Sun,
    title: '24Hr No-Bad Smell',
    subtitle: 'Anti-odor technology built in',
  },
];

export default function BrandStatsBar() {
  return (
    <section className="relative w-full py-8 sm:py-10 md:py-12 bg-[#041a20] text-white font-sans overflow-hidden border-y border-[#0f4a54]">
      {/* Subtle ambient light reflections in #7CC5BE and #068F8F */}
      <div
        className="absolute -top-24 left-1/4 w-96 h-96 bg-[#7CC5BE]/10 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 right-1/4 w-96 h-96 bg-[#068F8F]/15 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-5 md:px-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
          {statsData.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="group relative flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-[#09373f]/70 hover:bg-[#0d4a54]/90 border border-[#165863]/70 hover:border-[#7CC5BE] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(6,143,143,0.35)] cursor-default overflow-hidden"
              >
                {/* Light shimmer swipe on hover */}
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

                {/* Animated Circular Icon */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#041d22] border border-[#165863] group-hover:border-[#7CC5BE] text-[#7CC5BE] group-hover:text-[#041d22] group-hover:bg-[#7CC5BE] flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 shadow-[0_0_15px_rgba(6,143,143,0.25)]">
                  <Icon size={22} strokeWidth={2.2} />
                </div>

                {/* Text Info */}
                <div className="flex flex-col">
                  <span className="text-sm sm:text-[15px] font-extrabold text-white tracking-tight group-hover:text-[#7CC5BE] transition-colors font-sans">
                    {stat.title}
                  </span>
                  <span className="text-xs text-white/65 font-sans mt-0.5 leading-snug">
                    {stat.subtitle}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
