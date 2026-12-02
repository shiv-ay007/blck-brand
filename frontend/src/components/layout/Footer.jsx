import { ArrowUpRight, ArrowRight, Clock, Mail } from 'lucide-react';
import { NavLink, Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo.jsx';
import { WhatsAppIcon, InstagramIcon } from '../common/SocialIcons.jsx';

export default function Footer() {
  return (
    <footer className="w-full bg-[#041a20] text-white border-t border-[#0f4a54] font-sans overflow-hidden">
      {/* Upper Hero Section */}
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto min-h-[340px] sm:min-h-[380px] flex flex-col lg:flex-row justify-between gap-8 lg:gap-10 items-start lg:items-end pt-16 sm:pt-24 pb-12 sm:pb-14 border-b border-[#0f4a54]">
        <div className="flex flex-col">
          <span className="inline-block text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-[#7CC5BE]">
            THE BLCK UNIVERSE
          </span>
          <h2 className="text-[clamp(42px,8vw,132px)] leading-[0.82] mt-5 sm:mt-6 mb-0 text-[#7CC5BE] font-serif font-black tracking-tight">
            WEAR YOUR
            <br />
            <em className="italic font-medium text-white">OWN ENERGY.</em>
          </h2>
        </div>

        <Link
          to="/contact"
          className="group relative inline-flex items-center gap-4 sm:gap-6 px-6 sm:px-8 py-4 sm:py-5 rounded-full bg-[#7CC5BE] text-[#04161d] hover:bg-white hover:text-[#04161d] transition-all duration-300 shadow-xl hover:shadow-[0_0_35px_rgba(124,197,190,0.45)] hover:scale-105 active:scale-95 no-underline flex-shrink-0 mt-6 lg:mt-0"
          aria-label="Contact BLCK"
        >
          <div className="flex flex-col text-left">
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.22em] uppercase text-[#04161d]/75 group-hover:text-[#04161d] transition-colors font-bold">
              GET IN TOUCH
            </span>
            <span className="text-base sm:text-xl font-bold font-mono tracking-wider uppercase leading-tight mt-0.5">
              LET'S TALK
            </span>
          </div>
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#04161d] text-white group-hover:bg-[#068F8F] flex items-center justify-center transition-all duration-300 group-hover:rotate-45 shadow-sm flex-shrink-0">
            <ArrowUpRight size={22} strokeWidth={2.5} />
          </div>
        </Link>
      </div>

      {/* Grid Links Section */}
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-[2fr_1fr_1.3fr_1.6fr] gap-10 lg:gap-14 pt-14 sm:pt-16 pb-16 sm:pb-20">
        <div>
          <BrandLogo teal showTM className="w-[170px] transition-opacity duration-200 hover:opacity-85" />
          <p className="max-w-[310px] text-white/70 text-[13px] leading-[1.8] my-6 font-sans">
            Unapologetic. Independent. Different by design. Streetwear from India
          </p>
        </div>

        <div>
          <p className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-[#7CC5BE] mb-5">
            EXPLORE
          </p>
          <div className="flex flex-col gap-2.5">
            <NavLink to="/" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Home</NavLink>
            <NavLink to="/collections" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Collections</NavLink>
            <NavLink to="/shop" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Shop</NavLink>
            <NavLink to="/about" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Our Story</NavLink>
            <NavLink to="/contact" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Contact</NavLink>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-[#7CC5BE] mb-5">
            HELP &amp; POLICIES
          </p>
          <div className="flex flex-col gap-2.5">
            <NavLink to="/policies/shipping" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Shipping Info</NavLink>
            <NavLink to="/policies/returns" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Returns &amp; Exchanges</NavLink>
            <NavLink to="/policies/privacy" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Privacy Policy</NavLink>
            <NavLink to="/policies/terms" className="flex items-center gap-1.5 text-white/75 hover:text-[#7CC5BE] text-[13px] leading-[1.8] transition-colors no-underline">Terms of Service</NavLink>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-[#7CC5BE] mb-5">
            CONTACT US
          </p>
          <div className="flex flex-col gap-3.5">
            <div className="flex items-start gap-2.5 text-white/75 text-[13px] leading-[1.6]">
              <span className="w-7 h-7 rounded-lg bg-[#09373f] border border-[#165863] text-[#7CC5BE] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Clock size={14} strokeWidth={2} />
              </span>
              <div className="flex flex-col">
                <span className="font-semibold text-white/95">Monday - Saturday</span>
                <span className="text-white/70">9am to 6pm IST</span>
              </div>
            </div>

            <a
              href="https://wa.me/919899733351"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 text-white/80 hover:text-[#7CC5BE] text-[13px] leading-[1.6] transition-colors no-underline"
            >
              <span className="w-7 h-7 rounded-lg bg-[#25D366]/15 border border-[#25D366]/40 group-hover:bg-[#25D366] text-[#25D366] group-hover:text-white flex items-center justify-center flex-shrink-0 transition-all duration-300">
                <WhatsAppIcon className="w-4 h-4" />
              </span>
              <span>WhatsApp: 9899733351</span>
              <ArrowUpRight size={13} className="opacity-70 group-hover:opacity-100 flex-shrink-0" />
            </a>

            <a
              href="https://www.instagram.com/b.l.c.k_apparel?evlk=d2dwbzg1emNzZXQ3"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 text-white/80 hover:text-[#7CC5BE] text-[13px] leading-[1.6] transition-colors no-underline"
            >
              <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#f58529]/20 via-[#dd2a7b]/25 to-[#8134af]/25 border border-[#dd2a7b]/40 group-hover:from-[#f58529] group-hover:via-[#dd2a7b] group-hover:to-[#8134af] text-pink-300 group-hover:text-white flex items-center justify-center flex-shrink-0 transition-all duration-300">
                <InstagramIcon className="w-4 h-4" />
              </span>
              <span>@b.l.c.k_apparel</span>
              <ArrowUpRight size={13} className="opacity-70 group-hover:opacity-100 flex-shrink-0" />
            </a>

            <a
              href="mailto:blckofficial2026@gmail.com"
              className="group flex items-center gap-2.5 text-white/80 hover:text-[#7CC5BE] text-[13px] leading-[1.6] transition-colors no-underline break-all"
            >
              <span className="w-7 h-7 rounded-lg bg-[#09373f] border border-[#165863] group-hover:border-[#7CC5BE] group-hover:bg-[#068F8F] text-[#7CC5BE] group-hover:text-white flex items-center justify-center flex-shrink-0 transition-all duration-300">
                <Mail size={14} strokeWidth={2} />
              </span>
              <span>blckofficial2026@gmail.com</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal / Copyright Bar */}
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto border-t border-[#0f4a54] min-h-[80px] py-5 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-white/60 font-mono text-[10px] font-bold tracking-[0.09em] uppercase">
        <span>© {new Date().getFullYear()} BLCK. ALL RIGHTS RESERVED.</span>
        <span className="flex items-center gap-1.5">
          <span>MADE FOR THE ONES WHO DON'T FOLLOW.</span>
          <ArrowRight size={13} />
        </span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="border-none bg-transparent text-[#7CC5BE] hover:text-white cursor-pointer font-mono font-bold tracking-[0.09em] transition-colors"
        >
          BACK TO TOP ↑
        </button>
      </div>
    </footer>
  );
}
