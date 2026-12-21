import { useEffect } from 'react';
import { Instagram, ArrowUpRight, Sparkles } from 'lucide-react';

export default function InstagramFeedSection() {
  useEffect(() => {
    const scriptId = 'sociablekit-instagram-script';
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://widgets.sociablekit.com/instagram-feed/widget.js';
      script.defer = true;
      document.body.appendChild(script);
    } else {
      // Re-trigger widget parsing if the script is already present
      if (window.sk_instagram_feed && typeof window.sk_instagram_feed.load === 'function') {
        window.sk_instagram_feed.load();
      }
    }
  }, []);

  return (
    <section className="relative w-full py-16 sm:py-20 md:py-24 bg-gradient-to-b from-white via-[#f7faf9] to-white text-[#111827] font-sans overflow-hidden border-t border-gray-100">
      {/* Ambient background glow accents */}
      <div
        className="absolute top-1/4 -left-20 w-80 h-80 bg-[#7CC5BE]/15 rounded-full blur-[100px] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[#068F8F]/10 rounded-full blur-[100px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#7CC5BE]/15 border border-[#7CC5BE]/30 text-[#068F8F] text-xs font-bold uppercase tracking-widest mb-3">
            <Instagram size={14} className="text-[#068F8F]" />
            <span>@b.l.c.k_apparel // Community Feed</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#112340] font-serif">
            Styled on the Streets.
          </h2>

          <p className="mt-2.5 text-sm sm:text-base text-[#112340]/75 font-['Outfit',sans-serif] font-semibold max-w-xl mx-auto leading-relaxed">
            Tag <span className="font-bold text-black">#BLCKOfficial</span> or <span className="font-bold text-black">@b.l.c.k_apparel</span> on Instagram to get featured on our daily community spotlight.
          </p>

          <a
            href="https://www.instagram.com/b.l.c.k_apparel/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#04161d] hover:bg-[#068F8F] text-white transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 no-underline cursor-pointer border border-[#04161d]"
          >
            <Instagram size={15} className="text-white" />
            <span className="text-white font-extrabold text-xs tracking-wider uppercase">Follow @b.l.c.k_apparel</span>
            <ArrowUpRight size={14} className="text-white stroke-[2.5]" />
          </a>
        </div>

        {/* SociableKit Instagram Feed Embed Container */}
        <div className="w-full rounded-3xl bg-white/70 backdrop-blur-md border border-gray-200/80 p-3 sm:p-5 md:p-8 shadow-sm hover:shadow-md transition-shadow min-h-[300px]">
          <div className="sk-instagram-feed" data-embed-id="25732931" />
        </div>

      </div>
    </section>
  );
}
