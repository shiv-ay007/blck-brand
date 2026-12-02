import { WhatsAppIcon } from './SocialIcons.jsx';

export default function FloatingWhatsApp() {
  const phoneNumber = '919899733351';
  const defaultMessage = encodeURIComponent(
    'Hi BLCK, I have an enquiry regarding your collections and drops.'
  );
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${defaultMessage}`;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center flex-row-reverse gap-3">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Direct WhatsApp Chat with BLCK Studio"
        className="group relative flex items-center justify-center w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#25D366] text-white shadow-[0_6px_25px_rgba(37,211,102,0.45)] hover:shadow-[0_8px_30px_rgba(37,211,102,0.65)] hover:scale-110 active:scale-95 transition-all duration-300"
      >
        {/* Pulsing Ring Indicator */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366]/40 animate-ping pointer-events-none" />

        {/* WhatsApp Vector Icon */}
        <WhatsAppIcon className="w-6 h-6 sm:w-[30px] sm:h-[30px] relative z-10 drop-shadow-sm transition-transform duration-300 group-hover:scale-105" />

        {/* Floating Tooltip Pill (Opens cleanly to the left) */}
        <span className="hidden sm:flex absolute right-full mr-3 px-3 py-1.5 rounded-full bg-[#040d12]/90 backdrop-blur-md text-white text-xs font-mono font-bold tracking-wider uppercase border border-white/10 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none whitespace-nowrap shadow-xl">
          Chat on WhatsApp
        </span>
      </a>
    </div>
  );
}
