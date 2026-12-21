import WhyChooseBlckSection from './WhyChooseBlckSection.jsx';
import YarnStandardsSection from './YarnStandardsSection.jsx';
import IndiaStorySection from './IndiaStorySection.jsx';
import AboutCtaSection from './AboutCtaSection.jsx';

export default function AboutStorySection() {
  return (
    <section>
      {/* Editorial About Hero Banner matching Shop Hero */}
      <div className="relative w-full min-h-[290px] sm:min-h-[330px] lg:min-h-[370px] flex items-end bg-[#041a20] text-white overflow-hidden">
        <img
          src="/assets/about-hero-banner.jpg"
          alt="BLCK Streetwear Story"
          className="absolute inset-0 w-full h-full object-cover object-[center_45%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#041a20]/90 via-[#041a20]/35 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#041a20]/70 via-transparent to-[#041a20]/45 pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto relative z-10 pt-24 sm:pt-28 pb-8 sm:pb-10">
          <div className="max-w-xl">
            <span className="inline-block font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-[#7CC5BE] mb-2.5">
              WHO WE ARE / THE BLCK STORY
            </span>
            <h1 className="font-serif text-[clamp(44px,7vw,90px)] leading-[0.88] tracking-[-0.02em] text-white m-0">
              NOT HERE<br />
              <em className="text-[#7CC5BE] italic font-medium">TO FIT IN.</em>
            </h1>
            <p className="max-w-[440px] text-sm sm:text-base leading-[1.65] text-white/90 font-['Outfit',sans-serif] font-semibold mt-4 mb-0">
              An attitude. A direction. A way to show up — built for those who move differently.
            </p>
          </div>
        </div>
      </div>

      <WhyChooseBlckSection />
      <YarnStandardsSection />
      <IndiaStorySection />
      <AboutCtaSection />
    </section>
  );
}
