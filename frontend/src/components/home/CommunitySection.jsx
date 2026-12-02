import { Layers, Flame, ShieldCheck, Feather, Wind } from 'lucide-react';

const manifestoCards = [
  {
    icon: Layers,
    title: '200-Needle Knit',
    line: 'High-density cushioned weave',
  },
  {
    icon: Flame,
    title: 'Small-Batch Drops',
    line: 'Limited runs, never mass-made',
  },
  {
    icon: ShieldCheck,
    title: 'Designed in India',
    line: 'Built for everyday street culture',
  },
  {
    icon: Feather,
    title: 'Seamless Toe Craft',
    line: 'Zero friction, all-day smooth fit',
  },
  {
    icon: Wind,
    title: 'Combed Cotton Tech',
    line: 'Breathable & fresh for 24 hours',
  },
];

export default function CommunitySection() {
  return (
    <section
      className="relative w-full py-14 sm:py-16 md:py-20 bg-[#052027] text-white font-sans overflow-hidden border-t border-[#0f4a54]"
      aria-label="BLCK Brand Manifesto"
    >
      {/* Fixed HD Knit Craftsmanship WebP Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed opacity-70 pointer-events-none"
        style={{ backgroundImage: "url('/assets/studio-craft-bg.webp')" }}
        aria-hidden="true"
      />
      {/* Dark Obsidian Teal Vignette Overlay for Crisp Text Contrast */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#041a20]/80 via-[#052027]/60 to-[#041a20]/85 pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle Centered Ambient Teal Glow */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[200px] bg-[#7CC5BE]/10 rounded-full blur-[100px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10 flex flex-col items-center text-center">
        {/* Crisp Branded Headline */}
        <h2 className="font-serif text-xl sm:text-2xl md:text-[34px] font-bold tracking-tight text-white leading-snug m-0">
          Designed in Detail.{' '}
          <span className="text-[#7CC5BE] italic font-medium">Made to Stand Apart.</span>
        </h2>

        {/* Minimal Signature */}
        <div className="flex items-center justify-center gap-3 mt-2.5 mb-8 sm:mb-10">
          <span className="w-6 sm:w-8 h-px bg-[#7CC5BE]/40" aria-hidden="true" />
          <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.22em] uppercase text-[#7CC5BE]">
            BLCK STUDIO · INDIA
          </span>
          <span className="w-6 sm:w-8 h-px bg-[#7CC5BE]/40" aria-hidden="true" />
        </div>

        {/* 5 Wider Minimal Cards with Hover Animations */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {manifestoCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="group relative flex flex-col items-center justify-center text-center gap-4 min-h-[175px] sm:min-h-[195px] px-5 py-7 sm:py-8 rounded-2xl bg-[#09373f]/75 border border-[#165863]/80 hover:border-[#7CC5BE] transition-all duration-500 hover:shadow-[0_12px_30px_rgba(6,143,143,0.3)] overflow-hidden cursor-default"
              >
                {/* Animated Gradient Sweep Overlay on Hover */}
                <span
                  className="absolute inset-0 bg-gradient-to-tr from-[#068F8F]/35 via-[#17a9a5]/25 to-[#7CC5BE]/35 [clip-path:circle(0%_at_0%_100%)] group-hover:[clip-path:circle(155%_at_0%_100%)] transition-[clip-path] duration-700 ease-in-out pointer-events-none"
                  aria-hidden="true"
                />

                {/* Liquid Shimmer Light Beam */}
                <span
                  className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none"
                  aria-hidden="true"
                />

                {/* Animated Bottom Teal Glow Line */}
                <span
                  className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full bg-gradient-to-r from-[#068F8F] via-[#7CC5BE] to-[#068F8F] transition-all duration-700 ease-out pointer-events-none"
                  aria-hidden="true"
                />

                {/* Centered Icon with Hover Pop + Tilt */}
                <div className="relative z-10 w-12 h-12 rounded-xl bg-[#041d22] border border-[#165863] group-hover:border-[#7CC5BE] text-[#7CC5BE] group-hover:text-[#041a20] group-hover:bg-[#7CC5BE] flex items-center justify-center flex-shrink-0 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 shadow-[0_0_14px_rgba(6,143,143,0.2)]">
                  <Icon size={21} strokeWidth={2} />
                </div>

                {/* Centered Card Title + Line */}
                <div className="relative z-10 flex flex-col items-center min-w-0">
                  <span className="text-xs sm:text-[13px] font-mono font-bold tracking-wider uppercase text-white group-hover:text-[#7CC5BE] transition-colors duration-300 leading-tight">
                    {item.title}
                  </span>
                  <span className="text-[11px] sm:text-xs text-white/65 group-hover:text-white/95 font-sans mt-1.5 leading-relaxed transition-colors duration-300 max-w-[210px]">
                    {item.line}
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
