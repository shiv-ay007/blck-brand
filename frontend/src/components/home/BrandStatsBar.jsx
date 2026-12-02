import { Layers, Feather, Target } from 'lucide-react';
import { CrewHeightIcon, ArchSupportIcon } from '../common/SockSpecIcons.jsx';

const statsData = [
  {
    icon: Layers,
    title: 'MEDIUM CUSHIONING',
    subtitle: 'Balanced impact absorption',
  },
  {
    icon: CrewHeightIcon,
    title: 'CREW HEIGHT',
    subtitle: 'Classic mid-calf stay-up fit',
  },
  {
    icon: ArchSupportIcon,
    title: 'ARCH SUPPORT',
    subtitle: 'Eliminates foot fatigue & slip',
  },
  {
    icon: Feather,
    title: 'SEAMLESS TOE CLOSURE',
    subtitle: 'Zero friction, anti-blister',
  },
  {
    icon: Target,
    title: 'TARGETED CUSHIONING',
    subtitle: 'Reinforced high-wear zones',
  },
];

export default function BrandStatsBar() {
  return (
    <section className="relative w-full py-10 sm:py-12 md:py-14 bg-[#041a20] text-white font-sans overflow-hidden border-y border-[#0f4a54]">
      {/* Fixed HD socks background image (stays anchored while scrolling) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-75 pointer-events-none"
        style={{ backgroundImage: "url('/assets/stats-socks-bg.jpg')" }}
        aria-hidden="true"
      />
      {/* Subtle blur + dark teal tint so socks detail stays soft & cards stay crisp */}
      <div
        className="absolute inset-0 bg-[#041a20]/60 backdrop-blur-[3px] pointer-events-none"
        aria-hidden="true"
      />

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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {statsData.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="group relative flex flex-col items-center justify-center text-center gap-4 min-h-[175px] sm:min-h-[195px] px-5 py-7 sm:py-8 rounded-2xl bg-[#09373f]/75 border border-[#165863]/70 hover:border-[#7CC5BE] transition-colors duration-700 hover:shadow-[0_14px_34px_rgba(6,143,143,0.4)] cursor-default overflow-hidden"
              >
                {/* Balanced Right-Corner to Left-Corner Animated Color Overlay on Hover */}
                <span
                  className="absolute inset-0 bg-gradient-to-bl from-[#068F8F] via-[#17a9a5] to-[#7CC5BE] [clip-path:circle(0%_at_100%_0%)] group-hover:[clip-path:circle(155%_at_100%_0%)] transition-[clip-path] duration-[950ms] ease-in-out pointer-events-none"
                  aria-hidden="true"
                />

                {/* Top-Middle Animated Circular Icon */}
                <div className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#041d22] border border-[#165863] group-hover:border-[#041a20] text-[#7CC5BE] group-hover:text-white group-hover:bg-[#041a20] flex items-center justify-center flex-shrink-0 transition-all duration-700 group-hover:scale-110 shadow-[0_0_18px_rgba(6,143,143,0.28)]">
                  <Icon size={22} strokeWidth={1.9} />
                </div>

                {/* Centered Text Info */}
                <div className="relative z-10 flex flex-col items-center min-w-0">
                  <span className="text-xs sm:text-[13px] font-extrabold text-white tracking-wide uppercase group-hover:text-[#041a20] transition-colors duration-700 font-sans leading-snug">
                    {stat.title}
                  </span>
                  <span className="text-[11px] sm:text-xs text-white/65 group-hover:text-[#041a20]/85 font-medium font-sans mt-1.5 leading-relaxed transition-colors duration-700 max-w-[200px]">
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
