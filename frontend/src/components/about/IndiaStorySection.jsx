const stats = [
  { value: '24', label: 'Signature Pairs' },
  { value: '200', label: 'Needle Knit' },
  { value: '100+', label: 'Wash Elastic Test' },
  { value: '2–5 Days', label: 'Pan-India Dispatch' },
];

const milestones = [
  { step: '01', title: 'Indian Roots', text: 'Started to fix saggy, dull basics.' },
  { step: '02', title: 'Arts of Socks', text: '6 bold graphic crew editions.' },
  { step: '03', title: 'Color & Bamboo', text: '8 solids & 10 bamboo pairs.' },
  { step: '04', title: 'Across India', text: 'Small-batch drops delivered fast.' },
];

export default function IndiaStorySection() {
  return (
    <section
      className="w-full py-20 sm:py-28 bg-[#f7f7f4] text-[#112340] border-b border-[#deded8]"
      aria-label="Our Story and Milestones in India"
    >
      <div className="w-[min(100%-32px,1460px)] sm:w-[min(100%-92px,1460px)] mx-auto max-w-6xl">
        {/* Minimal Split Header + Typographic Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-12 lg:gap-16 items-end">
          <div>
            <span className="block text-[10.5px] font-mono font-bold tracking-[0.2em] uppercase text-[#068F8F] mb-3">
              02 / BUILT IN INDIA
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-[#112340] leading-[1.04] m-0 mb-5">
              Crafted in India.{' '}
              <em className="italic font-medium text-[#068F8F]">Worn Everywhere.</em>
            </h2>
            <p className="text-sm sm:text-[16.5px] text-[#112340]/80 font-['Outfit',sans-serif] font-semibold leading-relaxed m-0 max-w-xl">
              BLCK started with one simple focus—turn everyday socks into durable, expressive streetwear crafted specifically for Indian weather and daily rotation.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-8 pt-2">
            {stats.map((stat) => (
              <div key={stat.label} className="border-l-2 border-[#068F8F]/40 pl-4">
                <span className="block font-serif text-3xl sm:text-4xl font-black text-[#041a20] leading-none">
                  {stat.value}
                </span>
                <span className="block text-[11px] font-mono font-bold uppercase tracking-wider text-gray-500 mt-2">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clean Airy 4-Step Hairline Timeline */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-14 sm:mt-16 pt-10 sm:pt-12 border-t border-[#deded8]">
          {milestones.map((item) => (
            <div key={item.step}>
              <span className="block text-[11px] font-mono font-bold tracking-[0.16em] text-[#068F8F] mb-2">
                {item.step}
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#112340] m-0 mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-relaxed m-0">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
