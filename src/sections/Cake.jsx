import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Flame, Mic, MicOff, Sparkles, Wind } from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSound } from '../context/SoundContext.jsx';
import GoldenDust from '../components/ui/GoldenDust.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { EASE } from '../animations/variants.js';

const { cake } = personalData;
const CANDLES = [150, 190, 230, 270, 310];
const CONFETTI_COLORS = ['#D4AF7A', '#F5C6D0', '#FFF4E8', '#F1D6AB', '#9c2438', '#e8b4c0', '#fffaf2'];

/* ────────────────────────────────────────────────────────────────────────── */
/*  SVG cake                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */
function Rose({ x, y, r, color }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={-r * 1.25} cy={r * 0.35} rx={r * 0.72} ry={r * 0.34} fill="#d4af7a" opacity="0.75" transform={`rotate(-28 ${-r * 1.25} ${r * 0.35})`} />
      <ellipse cx={r * 1.25} cy={r * 0.35} rx={r * 0.72} ry={r * 0.34} fill="#d4af7a" opacity="0.75" transform={`rotate(28 ${r * 1.25} ${r * 0.35})`} />
      <circle r={r} fill={color} />
      <circle r={r * 0.74} fill="rgba(255,244,232,0.22)" />
      <path
        d={`M ${-r * 0.52} 0 C ${-r * 0.52} ${-r * 0.58} ${r * 0.42} ${-r * 0.6} ${r * 0.4} ${-r * 0.05} C ${r * 0.36} ${r * 0.44} ${-r * 0.34} ${r * 0.44} ${-r * 0.24} ${r * 0.05} C ${-r * 0.17} ${-r * 0.22} ${r * 0.16} ${-r * 0.22} ${r * 0.14} ${r * 0.03}`}
        fill="none"
        stroke="rgba(255,244,232,0.62)"
        strokeWidth={r * 0.13}
        strokeLinecap="round"
      />
    </g>
  );
}

function Candle({ x, index }) {
  return (
    <g>
      {/* soft glow behind the flame */}
      <circle className="cake-flame-glow" cx={x} cy={94} r="24" fill="url(#flameGlow)" />
      {/* wax */}
      <rect x={x - 5} y="110" width="10" height="59" rx="5" fill="url(#candleWax)" />
      <rect x={x - 5} y="122" width="10" height="3.5" fill="#d4af7a" opacity="0.75" />
      <rect x={x - 5} y="138" width="10" height="3.5" fill="#d4af7a" opacity="0.6" />
      <rect x={x - 5} y="153" width="10" height="3.5" fill="#d4af7a" opacity="0.5" />
      <rect x={x - 5} y="110" width="3" height="59" rx="1.5" fill="#fff" opacity="0.28" />
      {/* wick */}
      <line x1={x} y1="110" x2={x} y2="102" stroke="#2a1710" strokeWidth="1.6" strokeLinecap="round" />
      {/* flame */}
      <g
        className="cake-flame"
        style={{ '--fd': `${1.05 + index * 0.09}s`, '--fdel': `${index * 0.17}s` }}
      >
        <path
          d={`M ${x} 84 C ${x + 8} 93, ${x + 5.5} 101.5, ${x} 104.5 C ${x - 5.5} 101.5, ${x - 8} 93, ${x} 84 Z`}
          fill="url(#flameOuter)"
        />
        <path
          d={`M ${x} 90 C ${x + 3.6} 95.5, ${x + 2.6} 100.5, ${x} 102.5 C ${x - 2.6} 100.5, ${x - 3.6} 95.5, ${x} 90 Z`}
          fill="#fff8e4"
          opacity="0.92"
        />
      </g>
      {/* smoke — visible only after blowing */}
      <g
        className="cake-smoke"
        style={{ '--sd1': `${0.1 + index * 0.08}s`, '--sd2': `${0.45 + index * 0.1}s`, '--sd3': `${0.75 + index * 0.07}s` }}
      >
        <circle cx={x} cy="98" r="4" fill="#e9ddd2" style={{ '--sx': '-7px' }} />
        <circle cx={x} cy="98" r="3" fill="#f3e9df" style={{ '--sx': '6px' }} />
        <circle cx={x} cy="98" r="2.4" fill="#d9cbc0" style={{ '--sx': '1px' }} />
      </g>
    </g>
  );
}

function CakeArt({ blown }) {
  return (
    <svg
      viewBox="0 0 460 400"
      className={`cake-svg ${blown ? 'is-out' : ''}`}
      role="img"
      aria-label={blown ? 'Birthday cake with blown-out candles' : 'Birthday cake with five lit candles'}
    >
      <defs>
        <linearGradient id="cakePlate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3ddb8" />
          <stop offset="0.45" stopColor="#c79e6c" />
          <stop offset="1" stopColor="#6f4a2d" />
        </linearGradient>
        <linearGradient id="cakeCream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4e6" />
          <stop offset="0.42" stopColor="#f3dac6" />
          <stop offset="1" stopColor="#c99d88" />
        </linearGradient>
        <linearGradient id="cakeCreamDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbe8d8" />
          <stop offset="0.45" stopColor="#e9c7b2" />
          <stop offset="1" stopColor="#b98a77" />
        </linearGradient>
        <linearGradient id="cakeDrip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f1b2f" />
          <stop offset="1" stopColor="#520b16" />
        </linearGradient>
        <linearGradient id="cakeDripLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a8263e" />
          <stop offset="1" stopColor="#6a0f1f" />
        </linearGradient>
        <linearGradient id="cakeGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1d8" />
          <stop offset="0.45" stopColor="#d4af7a" />
          <stop offset="1" stopColor="#98683d" />
        </linearGradient>
        <linearGradient id="candleWax" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f7cdd6" />
          <stop offset="0.5" stopColor="#fff0f0" />
          <stop offset="1" stopColor="#e6a4b3" />
        </linearGradient>
        <radialGradient id="flameOuter" cx="50%" cy="72%" r="62%">
          <stop offset="0" stopColor="#fffbea" />
          <stop offset="0.42" stopColor="#ffd67f" />
          <stop offset="1" stopColor="#ff8f2e" />
        </radialGradient>
        <radialGradient id="flameGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.62" />
          <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <filter id="cakeBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="cakeDrop" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>

      {/* floor shadow */}
      <ellipse cx="230" cy="364" rx="170" ry="16" fill="#000" opacity="0.6" filter="url(#cakeBlur)" />

      {/* sparkles */}
      {[
        [58, 196, 5, 0],
        [404, 158, 6, 0.8],
        [416, 252, 4, 1.4],
        [48, 286, 4.5, 2.1],
        [338, 74, 5, 1.1],
        [118, 86, 3.5, 1.9],
        [392, 318, 3.5, 0.4],
      ].map(([x, y, s, d], i) => (
        <path
          key={i}
          className="cake-spark"
          style={{ '--sp-delay': `${d}s` }}
          d={`M ${x} ${y - s * 2} Q ${x} ${y} ${x + s * 2} ${y} Q ${x} ${y} ${x} ${y + s * 2} Q ${x} ${y} ${x - s * 2} ${y} Q ${x} ${y} ${x} ${y - s * 2} Z`}
          fill="#f1d6ab"
        />
      ))}

      <g filter="url(#cakeDrop)">
        {/* plate */}
        <ellipse cx="230" cy="352" rx="172" ry="20" fill="url(#cakePlate)" />
        <ellipse cx="230" cy="347" rx="152" ry="13" fill="#170a0d" opacity="0.9" />
        <ellipse cx="230" cy="351" rx="172" ry="20" fill="none" stroke="rgba(255,240,214,0.42)" strokeWidth="1" />

        {/* bottom tier */}
        <rect x="92" y="252" width="276" height="98" rx="16" fill="url(#cakeCream)" />
        <rect x="92" y="252" width="276" height="98" rx="16" fill="none" stroke="rgba(255,244,232,0.45)" strokeWidth="1" />
        <rect x="92" y="326" width="276" height="5" fill="url(#cakeGold)" opacity="0.55" />

        {/* bottom tier drip */}
        <path
          d="M 92 252 H 368 V 270 C 356 294 342 270 328 276 C 316 282 306 302 292 286 C 280 274 268 272 258 284 C 246 296 232 294 222 279 C 212 268 198 272 188 288 C 176 304 160 290 150 276 C 140 266 124 276 114 290 C 106 298 98 282 92 270 Z"
          fill="url(#cakeDrip)"
        />
        <path
          d="M 100 254 H 360"
          stroke="rgba(255,220,200,0.28)"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* bottom pearls */}
        {Array.from({ length: 13 }).map((_, i) => (
          <circle key={`bp-${i}`} cx={108 + i * 20.3} cy="341" r="3.4" fill="url(#cakeGold)" />
        ))}

        {/* bottom roses */}
        <Rose x={152} y={304} r={13} color="#e9a7b4" />
        <Rose x={230} y={310} r={10.5} color="#f0bcc4" />
        <Rose x={308} y={301} r={12.5} color="#b93a52" />
        <circle cx="186" cy="318" r="2.4" fill="#d4af7a" />
        <circle cx="272" cy="316" r="2.4" fill="#d4af7a" />
        <circle cx="196" cy="292" r="1.8" fill="#fff4e8" opacity="0.75" />
        <circle cx="266" cy="290" r="1.8" fill="#fff4e8" opacity="0.75" />

        {/* top tier */}
        <rect x="140" y="168" width="180" height="94" rx="14" fill="url(#cakeCreamDark)" />
        <rect x="140" y="168" width="180" height="94" rx="14" fill="none" stroke="rgba(255,244,232,0.4)" strokeWidth="1" />

        {/* top tier drip */}
        <path
          d="M 140 168 H 320 V 184 C 310 200 296 184 284 188 C 272 192 264 207 252 196 C 242 187 232 185 222 193 C 210 203 198 198 188 188 C 180 180 168 182 160 192 C 152 200 146 188 140 182 Z"
          fill="url(#cakeDripLight)"
        />
        <path d="M 147 170 H 313" stroke="rgba(255,224,206,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* top tier pearls */}
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={`tp-${i}`} cx={150 + i * 20} cy="254" r="3.2" fill="url(#cakeGold)" />
        ))}

        {/* small top decorations */}
        <circle cx="166" cy="222" r="2.2" fill="#fff4e8" opacity="0.8" />
        <circle cx="294" cy="222" r="2.2" fill="#fff4e8" opacity="0.8" />
        <Rose x={177} y={232} r={8} color="#e9a7b4" />
        <Rose x={283} y={232} r={8} color="#b93a52" />
        <circle cx="230" cy="236" r="3" fill="url(#cakeGold)" />
        <circle cx="212" cy="240" r="2" fill="#fff4e8" opacity="0.7" />
        <circle cx="248" cy="240" r="2" fill="#fff4e8" opacity="0.7" />
      </g>

      {/* candles */}
      {CANDLES.map((x, index) => (
        <Candle key={x} x={x} index={index} />
      ))}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Confetti                                                                  */
/* ────────────────────────────────────────────────────────────────────────── */
function Confetti({ burstKey, pieces }) {
  if (!burstKey) return null;
  return (
    <div key={burstKey} className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {pieces.map((piece, index) => (
        <span
          key={`${burstKey}-${index}`}
          className="confetti-piece"
          style={{
            '--x': `${piece.x}%`,
            '--dx': `${piece.dx}px`,
            '--fall': `${piece.fall}vh`,
            '--rot': `${piece.rot}deg`,
            '--dur': `${piece.dur}s`,
            '--delay': `${piece.delay}s`,
            '--w': `${piece.w}px`,
            '--h': `${piece.h}px`,
            '--c': piece.color,
            borderRadius: piece.round ? '999px' : '2px',
          }}
        />
      ))}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Section                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
export default function Cake() {
  const reduce = useReducedMotion();
  const { playSfx } = useSound();
  const [blown, setBlown] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [micState, setMicState] = useState('idle'); // idle | requesting | listening | denied | unavailable
  const meterRef = useRef(null);
  const stageRef = useRef(null);
  const micRef = useRef(null);

  const pieces = useMemo(
    () =>
      Array.from({ length: 64 }, (_, i) => {
        const spread = 20 + Math.random() * 60;
        return {
          x: spread,
          dx: (Math.random() - 0.5) * 320,
          fall: 62 + Math.random() * 42,
          rot: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 900),
          dur: 2.4 + Math.random() * 1.8,
          delay: Math.random() * 0.35,
          w: 5 + Math.random() * 5,
          h: 9 + Math.random() * 9,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          round: Math.random() > 0.72,
        };
      }),
    [burstKey]
  );

  const stopMic = useCallback(() => {
    const m = micRef.current;
    micRef.current = null;
    if (!m) return;
    cancelAnimationFrame(m.raf);
    try {
      m.source?.disconnect();
    } catch {
      /* ignore */
    }
    try {
      m.ctx?.close();
    } catch {
      /* ignore */
    }
    m.stream?.getTracks().forEach((track) => track.stop());
  }, []);

  const blowCandles = useCallback(() => {
    stopMic();
    setMicState('idle');
    setBlown(true);
    setBurstKey((k) => k + 1);
    playSfx('wish');
  }, [playSfx, stopMic]);

  const relight = () => {
    setBlown(false);
    setBurstKey(0);
  };

  /* Confetti pieces are cleaned up shortly after the burst. */
  useEffect(() => {
    if (!burstKey) return undefined;
    const timer = window.setTimeout(() => {
      /* keep the key for React, just stop re-rendering confetti after it settles */
      const stage = stageRef.current;
      if (stage) stage.dataset.burst = String(burstKey);
    }, 4800);
    return () => window.clearTimeout(timer);
  }, [burstKey]);

  useEffect(() => () => stopMic(), [stopMic]);

  const startMic = async () => {
    if (micState === 'listening' || micState === 'requesting') {
      stopMic();
      setMicState('idle');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicState('unavailable');
      return;
    }
    setMicState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) {
        stream.getTracks().forEach((track) => track.stop());
        setMicState('unavailable');
        return;
      }
      const ctx = new AudioCtor();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.55;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      const session = {
        stream,
        ctx,
        source,
        analyser,
        raf: 0,
        startedAt: performance.now(),
        loudFrames: 0,
      };
      micRef.current = session;
      setMicState('listening');

      const loop = () => {
        if (micRef.current !== session) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        if (meterRef.current) {
          meterRef.current.style.transform = `scaleX(${Math.min(1, rms * 6).toFixed(3)})`;
        }
        if (rms > 0.075) session.loudFrames += 1;
        else session.loudFrames = Math.max(0, session.loudFrames - 1.4);

        if (session.loudFrames >= 7) {
          blowCandles();
          return;
        }
        if (performance.now() - session.startedAt > 16000) {
          stopMic();
          setMicState('idle');
          return;
        }
        session.raf = requestAnimationFrame(loop);
      };
      session.raf = requestAnimationFrame(loop);
    } catch (err) {
      if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') setMicState('denied');
      else setMicState('unavailable');
    }
  };

  const micMessage =
    micState === 'denied' ? cake.micDenied : micState === 'unavailable' ? cake.micUnavailable : '';

  return (
    <section
      id="cake"
      data-section="cake"
      className={`cake-section section-shell relative overflow-clip bg-[radial-gradient(90%_70%_at_50%_34%,rgba(101,13,27,0.42),transparent_58%),linear-gradient(180deg,#080405_0%,#0e0508_45%,#090405_100%)] ${
        blown ? 'cake-section--blown' : ''
      }`}
    >
      {/* darkening veil after the wish */}
      <div className="cake-veil pointer-events-none absolute inset-0 z-[1]" aria-hidden="true" />

      <div className="section-inner relative z-10">
        {/* Header */}
        <div className="mx-auto max-w-[48rem] text-center">
          <Reveal>
            <p className="eyebrow eyebrow--center">{cake.eyebrow}</p>
          </Reveal>
          <h2 className="display mt-6 text-[clamp(2.7rem,6.6vw,6rem)] leading-[0.93] text-ivory">
            <Reveal as="span" className="block">
              {cake.titleLead}
            </Reveal>
            <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
              {cake.titleAccent}
            </Reveal>
          </h2>
          <Reveal delay={0.2}>
            <p className="body-copy mx-auto mt-5 max-w-[30rem]">{cake.subtitle}</p>
          </Reveal>
        </div>

        {/* Stage */}
        <Reveal delay={0.12} y={34} amount={0.12} className="relative mt-8 sm:mt-10">
          <div ref={stageRef} className="cake-stage relative mx-auto w-full max-w-[37rem]">
            <div className="cake-spotlight" aria-hidden="true" />
            <div className="cake-rings" aria-hidden="true">
              <span />
              <span />
            </div>
            <div className="pointer-events-none absolute inset-[-12%] z-[2]" aria-hidden="true">
              <GoldenDust count={40} palette="ember" opacity={blown ? 0.95 : 0.45} />
            </div>
            <Confetti burstKey={burstKey} pieces={pieces} />
            <CakeArt blown={blown} />
            <div className="cake-dim" aria-hidden="true" />
          </div>
        </Reveal>

        {/* Controls */}
        <div className="relative mx-auto mt-4 flex max-w-[40rem] flex-col items-center gap-4 sm:mt-6">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            {blown ? (
              <button type="button" onClick={relight} className="btn btn-ghost">
                <Flame size={15} strokeWidth={1.7} aria-hidden="true" />
                {cake.relightButton}
              </button>
            ) : (
              <button type="button" onClick={blowCandles} className="btn btn-gold group !px-8">
                <Wind
                  size={16}
                  strokeWidth={1.7}
                  className="transition-transform duration-500 group-hover:-translate-x-0.5 group-hover:scale-110"
                  aria-hidden="true"
                />
                {cake.button}
              </button>
            )}

            {!blown && (
              <button
                type="button"
                onClick={startMic}
                aria-pressed={micState === 'listening'}
                className={`btn btn-sm ${
                  micState === 'listening'
                    ? 'border border-blush/60 bg-blush/12 text-blush'
                    : 'btn-ghost'
                }`}
              >
                {micState === 'listening' ? (
                  <MicOff size={14} strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <Mic size={14} strokeWidth={1.7} aria-hidden="true" />
                )}
                {micState === 'requesting'
                  ? 'Listening for your breath…'
                  : micState === 'listening'
                    ? cake.micListening
                    : cake.micButton}
              </button>
            )}
          </div>

          {micState === 'listening' && (
            <div className="w-full max-w-[17rem]" aria-hidden="true">
              <div className="mic-meter">
                <span ref={meterRef} className="mic-meter__fill" />
              </div>
              <p className="mt-2 text-center text-[0.56rem] uppercase tracking-[0.22em] text-blush/65">
                {cake.micListening}
              </p>
            </div>
          )}

          {micMessage && (
            <p role="status" className="max-w-[26rem] text-center text-[0.78rem] leading-relaxed text-ivory/55">
              {micMessage}
            </p>
          )}

          {!blown && !micMessage && micState !== 'listening' && (
            <p className="mx-auto max-w-[15.5rem] text-balance px-2 text-center text-[0.56rem] font-medium uppercase leading-[1.9] tracking-[0.16em] text-ivory/38 sm:max-w-[26rem] sm:text-[0.58rem] sm:tracking-[0.22em]">
              {cake.hint}
            </p>
          )}

          <div aria-live="polite" className="w-full">
            <AnimatePresence>
              {blown && (
                <motion.div
                  key="wish"
                  role="status"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 26, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: 'blur(6px)' }}
                  transition={{ duration: reduce ? 0.25 : 0.9, ease: EASE, delay: reduce ? 0 : 0.25 }}
                  className="relative mx-auto mt-5 w-full overflow-hidden rounded-[1.6rem] border border-gold/28 bg-[linear-gradient(150deg,rgba(48,13,23,0.78)_0%,rgba(18,8,11,0.9)_55%,rgba(10,5,7,0.95)_100%)] px-6 py-8 text-center shadow-[0_34px_90px_-36px_rgba(0,0,0,0.95),0_0_70px_-34px_rgba(212,175,122,0.45)] sm:px-10 sm:py-9"
                >
                  <div
                    className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.3),transparent_66%)] blur-2xl"
                    aria-hidden="true"
                  />
                  <span className="relative inline-grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                    <Sparkles size={18} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="relative mt-4 font-serif text-[clamp(1.8rem,3.4vw,2.5rem)] font-medium leading-tight text-ivory">
                    <span className="gold-text">{cake.wishTitle}</span>
                  </h3>
                  <p className="relative mx-auto mt-4 max-w-[34rem] font-serif text-[1.06rem] leading-[1.75] text-ivory/78 sm:text-[1.16rem]">
                    {cake.wishMessage}
                  </p>
                  <p className="script relative mt-5 text-[1.65rem] leading-none text-blush/90">{cake.wishFooter}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
