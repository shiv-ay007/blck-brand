import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SeoHead from '../components/seo/SeoHead.jsx';

export default function NotFound() {
  return (
    <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto pt-[72px] sm:pt-[86px] pb-[120px] min-h-[65vh]">
      <SeoHead
        title="Page Not Found (404) | BLCK Official"
        description="The page you requested on BLCK Official could not be found."
        canonicalPath="/404"
        robots="noindex, nofollow"
      />
      <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
        404 / NOTHING HERE
      </span>
      <h1 className="font-serif text-[clamp(80px,12vw,170px)] leading-[0.85] text-[#112340] my-[30px] tracking-tight">
        WRONG<br />TURN.
      </h1>
      <p className="text-[#888] text-[17px] mb-[38px]">
        The page you're looking for isn't part of this drop.
      </p>
      <Link
        to="/"
        className="min-h-[55px] border border-transparent inline-flex items-center gap-4 px-6 transition-all duration-200 font-serif text-xs font-bold tracking-[0.07em] whitespace-nowrap bg-[#0e0e0e] text-white hover:bg-[#147b5b] hover:-translate-y-0.5 cursor-pointer"
      >
        <ArrowLeft size={18} /> <span>BACK TO HOME</span>
      </Link>
    </div>
  );
}
