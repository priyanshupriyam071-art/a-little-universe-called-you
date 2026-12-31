import personalData from '../data/personalData.js';
import CountUp from '../components/ui/CountUp.jsx';
import Reveal from '../components/ui/Reveal.jsx';

const { photos, reasons, memories, messages, birthdayWishes } = personalData;

const STATS = [
  { value: photos.length, label: 'photographs', note: 'and every one is my favourite' },
  { value: reasons.length, label: 'reasons why', note: 'I could keep going forever' },
  { value: memories.length, label: 'chapters of us', note: 'with so many left to write' },
  { value: messages.length + birthdayWishes.length, label: 'wishes & whispers', note: 'all saying the same thing' },
];

export default function StatsBand() {
  return (
    <section
      aria-label="A few numbers that feel like love"
      data-section="stats"
      className="stats-section relative overflow-hidden border-y border-gold/12 bg-[linear-gradient(100deg,#12060a_0%,#2a0a14_42%,#3a0d19_58%,#12060a_100%)] py-14 sm:py-16 lg:py-20"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(50% 120% at 50% 50%, rgba(212,175,122,0.14), transparent 65%)',
        }}
      />
      <div className="section-inner relative">
        <div className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
          {STATS.map((stat, index) => (
            <Reveal
              key={stat.label}
              delay={index * 0.08}
              y={24}
              className="relative px-3 text-center sm:px-6 lg:border-l lg:border-gold/12 lg:first:border-l-0"
            >
              <div className="font-serif text-[clamp(3rem,7vw,5.2rem)] font-light leading-none tracking-[-0.03em] text-ivory">
                <span className="gold-text">
                  <CountUp to={stat.value} duration={1700 + index * 160} separator={stat.value > 999} />
                </span>
              </div>
              <p className="mt-3 text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-gold">
                {stat.label}
              </p>
              <p className="mt-2 hidden font-serif text-[0.98rem] italic text-ivory/45 sm:block">
                {stat.note}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
