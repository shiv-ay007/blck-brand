import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StorySection() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] bg-[#f7f7f4] border-t border-[#deded8]">
      <div className="relative bg-[#252525] min-h-[400px] md:min-h-[600px]">
        <img
          src="/assets/model-closeup.webp"
          alt="BLCK model in black streetwear wearing green graphic socks"
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-9 right-9 bg-[rgba(14,14,14,0.82)] backdrop-blur-md text-white px-5 py-4 font-serif font-bold text-[13px] tracking-[0.08em] leading-[1.2]">
          BUILT<br />
          DIFFERENT<span className="text-[10px] align-super">®</span>
        </div>
      </div>
      <div className="p-8 sm:p-14 lg:p-[100px_92px] flex flex-col justify-between gap-10 lg:gap-[60px]">
        <div>
          <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
            02 / THE IDEA
          </span>
          <h2 className="font-serif text-[clamp(45px,6vw,85px)] leading-[0.9] text-[#112340] my-6 tracking-tight">
            BE<br />
            UNLIKE<br />
            <em>THE REST.</em>
          </h2>
        </div>
        <div>
          <p className="text-[17px] text-[#666] leading-[1.8] max-w-[500px] mb-8">
            BLCK isn't about following the room. It's about walking in with your own energy.
            Loud in the details. Quiet in the confidence.
          </p>
          <Link
            to="/about"
            className="font-serif font-bold text-xs tracking-[0.06em] inline-flex items-center gap-[22px] hover:gap-[32px] border-b border-[#111] pb-3 transition-all text-[#112340]"
          >
            <span>DISCOVER OUR STORY</span>
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </div>
    </section>
  );
}
