import { motion, useReducedMotion } from 'framer-motion';
import personalData from '../data/personalData.js';
import Icon from '../components/ui/Icon.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { littleThings } = personalData;

function ThingCard({ item, index, featured }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 34, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: reduce ? 0.25 : 0.85, ease: EASE, delay: reduce ? 0 : (index % 4) * 0.07 }}
      className={`little-card group relative overflow-hidden rounded-[1.5rem] border border-gold/16 bg-[linear-gradient(155deg,rgba(40,12,20,0.72)_0%,rgba(16,7,10,0.9)_55%,rgba(9,5,7,0.96)_100%)] p-6 transition-[border-color,transform,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-gold/45 hover:shadow-[0_30px_70px_-34px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(212,175,122,0.5)] sm:p-7 ${
        featured ? 'sm:col-span-2 lg:col-span-2' : ''
      }`}
    >
      <span
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.2),transparent_66%)] blur-2xl opacity-60 transition-opacity duration-700 group-hover:opacity-100"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-5 top-4 select-none font-serif text-[0.95rem] italic text-gold/30"
        aria-hidden="true"
      >
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className={`relative flex ${featured ? 'flex-col gap-5 sm:flex-row sm:items-end sm:justify-between' : 'h-full flex-col'}`}>
        <div className={featured ? 'max-w-[22rem]' : 'flex flex-1 flex-col'}>
          <span className="relative inline-grid h-12 w-12 place-items-center rounded-2xl border border-gold/25 bg-gold/[0.06] text-gold transition-all duration-700 group-hover:rotate-[-6deg] group-hover:border-gold/60 group-hover:bg-gold/12">
            <Icon name={item.icon} size={featured ? 23 : 20} strokeWidth={1.35} />
          </span>

          <p className="mt-6 text-[0.55rem] font-semibold uppercase tracking-[0.26em] text-gold/70">
            {item.label}
          </p>
          <h3
            className={`mt-2.5 font-serif font-medium leading-[1.1] tracking-[-0.01em] text-ivory ${
              featured ? 'text-[clamp(1.9rem,3.2vw,2.7rem)] italic' : 'text-[1.55rem] sm:text-[1.68rem]'
            }`}
          >
            {item.value}
          </h3>
        </div>

        <div className={featured ? 'shrink-0 sm:pb-1 sm:text-right' : 'mt-auto pt-5'}>
          <p className="script text-[1.42rem] leading-[1.15] text-blush/80 transition-colors duration-700 group-hover:text-blush">
            {item.note}
          </p>
        </div>
      </div>

      <span
        className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        aria-hidden="true"
      />
    </motion.article>
  );
}

export default function LittleThings() {
  return (
    <section
      id="little-things"
      data-section="little-things"
      className="little-section section-shell relative overflow-clip bg-[radial-gradient(80%_60%_at_18%_10%,rgba(101,13,27,0.3),transparent_58%),linear-gradient(180deg,#080405_0%,#0c0508_55%,#080405_100%)]"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent"
        aria-hidden="true"
      />

      <div className="section-inner">
        <div className="grid items-end gap-6 md:grid-cols-[1.2fr_0.8fr] md:gap-12">
          <div>
            <Reveal>
              <p className="eyebrow">{littleThings.eyebrow}</p>
            </Reveal>
            <h2 className="display mt-6 text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.94] text-ivory">
              <Reveal as="span" className="block">
                {littleThings.titleLead}
              </Reveal>
              <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
                {littleThings.titleAccent}
              </Reveal>
            </h2>
          </div>
          <Reveal delay={0.2} y={22} className="md:pb-3">
            <p className="body-copy max-w-[24rem] md:ml-auto md:text-right">{littleThings.subtitle}</p>
            <div className="mt-5 flex items-center gap-3 md:justify-end">
              <span className="script text-[1.4rem] leading-none text-blush/70">a tiny encyclopedia</span>
              <span className="thin-rule hidden max-w-[4rem] md:block" />
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-5">
          {littleThings.items.map((item, index) => (
            <ThingCard key={item.label} item={item} index={index} featured={index === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
