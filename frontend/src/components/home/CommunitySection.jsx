import { ArrowUpRight, MessageCircle, Sparkles, ShieldCheck, Zap, Instagram, Package, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CommunitySection() {
  return (
    <section className="relative w-full py-16 sm:py-20 md:py-24 bg-[#041a20] text-white font-sans overflow-hidden border-t border-[#0f4a54]">
      {/* Ambient Radial Lights in Signature Teal */}
      <div
        className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-[#7CC5BE]/10 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] bg-[#068F8F]/15 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Full-width seamless grid layout (No floating box cards!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          
          {/* Left Column: Heading & VIP Perks */}
          <div className="lg:col-span-7">
            {/* VIP Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7CC5BE]/15 border border-[#7CC5BE]/30 text-[#7CC5BE] text-xs font-bold uppercase tracking-widest mb-4">
              <span className="w-2 h-2 rounded-full bg-[#7CC5BE] animate-ping" />
              03 // BLCK Drop Squad · VIP Access
            </div>

            {/* Giant Title */}
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.05] mb-4 font-serif">
              STAY IN <span className="text-[#7CC5BE]">THE LOOP.</span>
            </h2>

            {/* Description */}
            <p className="text-white/70 text-sm sm:text-base max-w-xl leading-relaxed mb-8 font-sans">
              Never miss an exclusive release. Get direct alerts for limited capsule drops, private restocks, and members-only secret perks before items sell out.
            </p>

            {/* VIP Perks Pill Badges */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-[13px] font-sans">
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white/90 backdrop-blur-sm">
                <Zap size={14} className="text-[#7CC5BE]" />
                1-Hour Early Access
              </span>
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white/90 backdrop-blur-sm">
                <Package size={14} className="text-[#7CC5BE]" />
                Secret Capsule Restocks
              </span>
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white/90 backdrop-blur-sm">
                <Gift size={14} className="text-[#7CC5BE]" />
                Private Community Drops
              </span>
            </div>
          </div>

          {/* Right Column: Sleek Direct WhatsApp VIP Connect */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#09373f]/60 border border-[#165863] backdrop-blur-md shadow-2xl relative overflow-hidden group">
              {/* Subtle Light Reflection Swipe */}
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none" />

              <div className="flex items-center gap-2.5 mb-2">
                <Sparkles size={18} className="text-[#7CC5BE]" />
                <h3 className="text-base sm:text-lg font-extrabold uppercase text-white tracking-wider font-sans">
                  Join The Inner Circle
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-white/65 mb-6 font-sans leading-relaxed">
                Connect directly with the BLCK design studio on WhatsApp for instant drop alerts, priority sizing help, and private VIP access.
              </p>

              {/* High-Contrast WhatsApp CTA Button */}
              <a
                href="https://wa.me/919899733351?text=Hi%20BLCK%2C%20please%20add%20me%20to%20the%20VIP%20Drop%20Squad."
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 px-6 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-black font-extrabold tracking-wider text-xs sm:text-sm uppercase flex items-center justify-center gap-2.5 transition-all shadow-[0_10px_25px_rgba(37,211,102,0.3)] hover:shadow-[0_12px_30px_rgba(37,211,102,0.45)] hover:scale-[1.02] active:scale-98 no-underline"
              >
                <MessageCircle size={19} strokeWidth={2.5} />
                <span>Connect on WhatsApp</span>
                <ArrowUpRight size={17} strokeWidth={2.5} />
              </a>

              {/* Secondary Community Link */}
              <div className="mt-4 flex items-center justify-between pt-4 border-t border-white/10 text-xs text-white/50 font-sans">
                <span className="flex items-center gap-1.5 text-white/70">
                  <ShieldCheck size={14} className="text-[#7CC5BE]" />
                  India Studio
                </span>
                <span className="text-[#7CC5BE] font-bold tracking-wider uppercase text-[11px]">
                  ● 100% Independent
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
