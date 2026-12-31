import { Quote } from 'lucide-react';
import Reveal, { WordReveal } from '../components/ui/Reveal.jsx';
import personalData from '../data/personalData.js';

/**
 * A quiet cinematic pause between chapters.
 * Pass `quote` explicitly, or `index` to pull from personalData.quotes.
 */
export default function QuoteInterlude({ quote, index = 0, eyebrow = 'A quiet thought' }) {
  const text = quote || personalData.quotes[index % personalData.quotes.length];
  return (
    <section
      aria-label="A quiet thought"
      data-section="quote"
      className="quote-section relative overflow-hidden bg-[#070405] py-20 sm:py-24 lg:py-28"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="quote-glow" />
        <span className="absolute left-1/2 top-1/2 h-[120%] w-px -translate-x-1/2 -translate-y-1/2 bg-gradient-to-b from-transparent via-gold/15 to-transparent" />
      </div>
      <div className="section-inner relative flex flex-col items-center text-center">
        <Reveal>
          <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/30 bg-gold/[0.05] text-gold">
            <Quote size={16} strokeWidth={1.4} aria-hidden="true" />
          </span>
        </Reveal>
        <WordReveal
          as="blockquote"
          text={text}
          className="mt-7 max-w-[52rem] font-serif text-[clamp(1.65rem,4vw,3.15rem)] font-light italic leading-[1.24] tracking-[-0.01em] text-ivory/92"
          stagger={0.055}
        />
        <Reveal delay={0.2} className="mt-6 flex items-center gap-3" aria-hidden="true">
          <span className="h-px w-8 bg-gold/35" />
          <span className="script text-[1.35rem] leading-none text-blush/70">{eyebrow}</span>
          <span className="h-px w-8 bg-gold/35" />
        </Reveal>
      </div>
    </section>
  );
}
