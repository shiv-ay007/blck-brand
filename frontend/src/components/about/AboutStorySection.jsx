import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutStorySection() {
  return (
    <section>
      <div className="min-h-[650px] lg:min-h-[680px] flex items-end pt-[155px] pb-20 text-white relative bg-[#00343f] bg-[url('/assets/hero-editorial.webp')] bg-cover bg-no-repeat bg-[center_35%] before:content-[''] before:absolute before:inset-0 before:bg-[linear-gradient(90deg,rgba(0,0,0,0.72),rgba(0,0,0,0.1)),linear-gradient(0deg,rgba(0,0,0,0.55),transparent)]">
        <div className="relative z-10 w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto">
          <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-white/90">
            WHO WE ARE / THE BLCK STORY
          </span>
          <h1 className="font-serif text-[clamp(80px,12.5vw,190px)] leading-[0.84] text-white my-7 tracking-tight">
            NOT HERE<br />
            TO <em>FIT IN.</em>
          </h1>
          <p className="font-serif font-bold text-[11px] tracking-[0.15em] text-white/90 m-0">
            AN ATTITUDE. A DIRECTION. A WAY TO SHOW UP.
          </p>
        </div>
      </div>

      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-[50px] pt-[100px] lg:pt-[140px] pb-[100px] lg:pb-[145px]">
        <span className="inline-block font-serif text-[11px] font-bold tracking-[0.16em] uppercase text-[#112340]">
          001 / WHAT WE BELIEVE
        </span>
        <div>
          <h2 className="font-serif text-[clamp(50px,7vw,110px)] leading-[0.93] text-[#112340] mb-10 tracking-tight">
            THE DIFFERENCE<br />
            IS IN THE <em>DETAILS.</em>
          </h2>
          <p className="text-[18px] text-[#777] leading-[1.9] max-w-[750px] mb-6">
            BLCK is a New Delhi streetwear project with its own point of view.
            An independent expression of individuality, brought to life through
            bold graphics and considered everyday pieces.
          </p>
          <p className="text-[18px] text-[#777] leading-[1.9] max-w-[750px] mb-6">
            Our first spotlight is the 310 Green Monster socks. This is where
            the story starts – and the next chapter is yours to write.
          </p>
          <Link
            to="/shop"
            className="font-serif font-bold text-xs tracking-[0.06em] inline-flex items-center gap-[22px] hover:gap-[32px] border-b border-[#111] pb-3 transition-all mt-7 text-[#112340]"
          >
            <span>SEE THE FIRST DROP</span>
            <ArrowUpRight size={20} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 px-2.5">
        <div className="h-[min(72vw,700px)] bg-[#d8dedb] overflow-hidden">
          <img
            src="/assets/editorial-crop.webp"
            alt="BLCK editorial streetwear style"
            className="w-full h-full object-cover object-top"
          />
        </div>
        <div className="h-[min(72vw,700px)] bg-[#d8dedb] overflow-hidden">
          <img
            src="/assets/blck-310-green-socks.webp"
            alt="BLCK 310 Green Monster socks"
            className="w-full h-full object-cover object-top"
          />
        </div>
      </div>

      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto flex items-center justify-between pt-20 pb-[110px] font-serif font-bold text-[11px] tracking-[0.1em] text-[#112340]">
        <p className="m-0">INDEPENDENT BY DESIGN.</p>
        <img src="/assets/blck-wordmark.png" alt="BLCK" className="w-[190px]" />
      </div>
    </section>
  );
}
