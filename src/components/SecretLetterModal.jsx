import { Sparkles, Stars } from 'lucide-react';
import Modal from './ui/Modal.jsx';
import personalData from '../data/personalData.js';

export default function SecretLetterModal({ open, onClose }) {
  const letter = personalData.easterEggs.secretLetter;

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="secret-letter-title"
      closeLabel="Close the hidden letter"
      panelClassName="relative w-full max-w-[42rem] overflow-hidden rounded-[1.8rem] border border-gold/30 bg-[linear-gradient(155deg,#2b0a13_0%,#140609_52%,#0a0406_100%)] px-6 py-10 text-ivory shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9),0_0_80px_-30px_rgba(212,175,122,0.45)] sm:px-12 sm:py-14"
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(212,175,122,0.38), transparent 65%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(101,13,27,0.85), transparent 65%)' }}
      />
      <Stars className="absolute right-8 top-8 text-gold/30" size={26} strokeWidth={1} aria-hidden="true" />

      <div className="relative">
        <p className="eyebrow">{letter.eyebrow}</p>
        <h2
          id="secret-letter-title"
          className="display mt-5 text-[clamp(2.4rem,6vw,4.3rem)] text-ivory"
        >
          {letter.title.split(' ').slice(0, -1).join(' ')}{' '}
          <em className="gold-text font-light">{letter.title.split(' ').slice(-1)}</em>
        </h2>

        <div className="mt-8 space-y-5 font-serif text-[1.22rem] leading-[1.65] text-ivory/82 sm:text-[1.35rem]">
          {letter.paragraphs.map((paragraph, index) => (
            <p key={index} className={index === 0 ? 'first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-6xl first-letter:leading-[0.78] first-letter:text-gold' : ''}>
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-9 flex items-end justify-between gap-6 border-t border-gold/15 pt-6">
          <Sparkles size={18} className="shrink-0 text-gold/70" aria-hidden="true" />
          <p className="script text-right text-[1.75rem] leading-none text-gold-light">{letter.signoff}</p>
        </div>
      </div>
    </Modal>
  );
}
