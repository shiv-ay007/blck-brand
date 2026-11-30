// Custom Line-Art Icons matching Stance Fit & Fabric Tech Specification

function MediumCushioningIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <ellipse cx="12" cy="5" rx="6.5" ry="2" />
      <path d="M5.5 5c0 1.8 2.9 3 6.5 3s6.5-1.2 6.5-3" />
      <path d="M5.5 9c0 1.8 2.9 3 6.5 3s6.5-1.2 6.5-3" />
      <path d="M5.5 13c0 1.8 2.9 3 6.5 3s6.5-1.2 6.5-3" />
      <path d="M5.5 17c0 1.8 2.9 3 6.5 3s6.5-1.2 6.5-3" />
    </svg>
  );
}

function CrewHeightIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M10 3h5v9.5c0 1 .4 1.8 1.2 2.5l2.4 1.8c1.3 1 1.3 2.8.2 4s-2.8 1.4-4 .3l-5.6-4.4C8.4 16 8 14.8 8 13.5V3h2z" />
      <line x1="10" y1="6" x2="15" y2="6" strokeWidth="1.2" />
    </svg>
  );
}

function ArchSupportIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4 15C5 7.5 19 7.5 20 15" strokeWidth="1.8" />
      <path d="M12 19V9.5m-2.5 2.5l2.5-2.5 2.5 2.5" />
      <path d="M7.5 19v-4.5m-1.5 1.5l1.5-1.5 1.5 1.5" />
      <path d="M16.5 19v-4.5m-1.5 1.5l1.5-1.5 1.5 1.5" />
    </svg>
  );
}

function SeamlessToeIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M4.5 18c0-5.5 3.5-11 7.5-11s7.5 5.5 7.5 11" strokeWidth="1.8" />
      <ellipse cx="12" cy="11.5" rx="5" ry="1.6" />
      <ellipse cx="12" cy="14.5" rx="6" ry="1.6" />
      <ellipse cx="12" cy="17.5" rx="7" ry="1.6" />
    </svg>
  );
}

function TargetedCushioningIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 3v7.5m-3-3l3 3 3-3" strokeWidth="2" />
      <circle cx="12" cy="16" r="6" strokeWidth="1.8" />
      <line x1="6.8" y1="13.5" x2="17.2" y2="13.5" strokeWidth="1.3" />
      <line x1="6" y1="16" x2="18" y2="16" strokeWidth="1.3" />
      <line x1="6.8" y1="18.5" x2="17.2" y2="18.5" strokeWidth="1.3" />
    </svg>
  );
}

const statsData = [
  {
    icon: MediumCushioningIcon,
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
    icon: SeamlessToeIcon,
    title: 'SEAMLESS TOE CLOSURE',
    subtitle: 'Zero friction, anti-blister',
  },
  {
    icon: TargetedCushioningIcon,
    title: 'TARGETED CUSHIONING',
    subtitle: 'Reinforced high-wear zones',
  },
];

export default function BrandStatsBar() {
  return (
    <section className="relative w-full py-7 sm:py-9 md:py-10 bg-[#041a20] text-white font-sans overflow-hidden border-y border-[#0f4a54]">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 md:gap-4.5">
          {statsData.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="group relative flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-[#09373f]/70 hover:bg-[#0d4a54]/90 border border-[#165863]/70 hover:border-[#7CC5BE] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(6,143,143,0.35)] cursor-default overflow-hidden"
              >
                {/* Light shimmer swipe on hover */}
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

                {/* Animated Circular Icon */}
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#041d22] border border-[#165863] group-hover:border-[#7CC5BE] text-[#7CC5BE] group-hover:text-[#041d22] group-hover:bg-[#7CC5BE] flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 shadow-[0_0_15px_rgba(6,143,143,0.25)]">
                  <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                </div>

                {/* Text Info */}
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] sm:text-xs md:text-[12.5px] font-extrabold text-white tracking-wide uppercase group-hover:text-[#7CC5BE] transition-colors font-sans leading-tight">
                    {stat.title}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-white/65 font-sans mt-0.5 leading-tight">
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
