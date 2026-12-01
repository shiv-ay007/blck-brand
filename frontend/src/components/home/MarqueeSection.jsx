export default function MarqueeSection() {
  return (
    <section className="bg-[#101010] text-[#f7f7f4] overflow-hidden border-y border-[#222] py-[17px]" aria-label="BLCK message">
      <div className="flex gap-9 w-max animate-marquee" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <span key={index} className="font-serif font-bold text-xs tracking-[0.12em] uppercase">
            BLCK IS A STATE OF MIND <b className="text-[#14a36d] mx-2">✳</b> NOT HERE TO FIT IN <b className="text-[#14a36d] mx-2">✳</b>
          </span>
        ))}
      </div>
    </section>
  );
}
