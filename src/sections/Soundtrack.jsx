import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import personalData from '../data/personalData.js';
import { useSound } from '../context/SoundContext.jsx';
import SmartImage from '../components/ui/SmartImage.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { formatTime } from '../lib/birthday.js';

const { soundtrack } = personalData;

/* ────────────────────────────────────────────────────────────────────────── */
/*  Canvas visualizer                                                         */
/* ────────────────────────────────────────────────────────────────────────── */
function Visualizer({ analyserRef, isPlaying, bars = 46, className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const inView = useInView(wrapRef, { margin: '100px 0px 100px 0px' });
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let raf = 0;
    let running = false;
    let data = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const draw = (time = 0) => {
      const { w, h } = resize();
      ctx.clearRect(0, 0, w, h);
      const analyser = analyserRef?.current || null;
      if (analyser) {
        if (!data || data.length !== analyser.frequencyBinCount) {
          data = new Uint8Array(analyser.frequencyBinCount);
        }
        analyser.getByteFrequencyData(data);
      }

      const gap = w / bars;
      const bw = Math.max(2, gap * 0.52);
      const gradient = ctx.createLinearGradient(0, h, 0, 0);
      gradient.addColorStop(0, 'rgba(101, 13, 27, 0.85)');
      gradient.addColorStop(0.32, '#b8495f');
      gradient.addColorStop(0.66, '#d4af7a');
      gradient.addColorStop(1, '#fff4e8');

      for (let i = 0; i < bars; i++) {
        let v;
        if (analyser && data) {
          const bin = Math.min(data.length - 1, Math.floor((i / bars) * data.length * 0.7));
          const raw = data[bin] / 255;
          v = Math.pow(raw, 1.45) * 1.25;
        } else {
          const wave =
            Math.sin(time * 0.0024 + i * 0.52) * Math.sin(time * 0.0013 + i * 0.19 + 1.4);
          v = 0.2 + Math.abs(wave) * 0.62;
        }
        if (!isPlaying) {
          v = 0.1 + 0.05 * Math.sin(i * 0.9 + 0.4);
        }
        v = Math.max(0.05, Math.min(1, v));
        const bh = Math.max(3, v * h);
        const x = i * gap + (gap - bw) / 2;
        const y = h - bh;
        ctx.fillStyle = gradient;
        ctx.globalAlpha = isPlaying ? 0.5 + v * 0.5 : 0.32;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, bw, bh, bw / 2);
        } else {
          ctx.rect(x, y, bw, bh);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      if (!running) return;
      draw(now);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running) return;
      if (reduce) {
        draw(0);
        return;
      }
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    draw(0);
    if (isPlaying && inView && !reduce) start();
    else draw(0);

    const observer = new ResizeObserver(() => {
      if (!running) draw(0);
    });
    observer.observe(wrap);

    return () => {
      stop();
      observer.disconnect();
    };
  }, [analyserRef, isPlaying, bars, inView, reduce]);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/*  Section                                                                   */
/* ────────────────────────────────────────────────────────────────────────── */
export default function Soundtrack() {
  const {
    tracks,
    currentTrack,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    error,
    analyserRef,
    togglePlay,
    selectTrack,
    next,
    prev,
    seekPercent,
    setVolume,
  } = useSound();

  const [lastVolume, setLastVolume] = useState(0.72);
  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const isMuted = volume <= 0.001;

  const handleMute = () => {
    if (isMuted) {
      setVolume(lastVolume > 0.02 ? lastVolume : 0.7);
    } else {
      setLastVolume(volume);
      setVolume(0);
    }
  };

  const progressText = useMemo(
    () => `${formatTime(currentTime)} of ${duration > 0 ? formatTime(duration) : currentTrack?.durationLabel || '0:00'}`,
    [currentTime, duration, currentTrack]
  );

  if (!currentTrack) return null;

  return (
    <section
      id="soundtrack"
      data-section="soundtrack"
      className="soundtrack-section section-shell relative overflow-clip bg-[radial-gradient(80%_60%_at_80%_10%,rgba(101,13,27,0.34),transparent_56%),linear-gradient(180deg,#080405_0%,#0d0609_50%,#080405_100%)]"
    >
      <div className="section-inner">
        <div className="grid items-end gap-6 md:grid-cols-[1.2fr_0.8fr] md:gap-12">
          <div>
            <Reveal>
              <p className="eyebrow">{soundtrack.eyebrow}</p>
            </Reveal>
            <h2 className="display mt-6 text-[clamp(2.6rem,6.2vw,5.7rem)] leading-[0.93] text-ivory">
              <Reveal as="span" className="block">
                {soundtrack.titleLead}
              </Reveal>
              <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
                {soundtrack.titleAccent}
              </Reveal>
            </h2>
          </div>
          <Reveal delay={0.2} y={22} className="md:pb-3">
            <p className="body-copy max-w-[24rem] md:ml-auto md:text-right">{soundtrack.subtitle}</p>
          </Reveal>
        </div>

        <Reveal delay={0.08} y={34} amount={0.12} className="mt-12 lg:mt-14">
          <div className="soundtrack-player glass-panel relative overflow-hidden rounded-[1.8rem] p-5 sm:p-8 lg:p-10">
            <div
              className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(101,13,27,0.55),transparent_66%)] blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.18),transparent_66%)] blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid gap-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-12">
              {/* Cover + vinyl */}
              <div className="mx-auto w-full max-w-[19rem] lg:mx-0">
                <div className="vinyl-wrap relative">
                  <div className={`vinyl-disc ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true">
                    <span className="vinyl-grooves" />
                    <span className="vinyl-label">
                      <SmartImage src={currentTrack.cover} alt="" className="h-full w-full rounded-full object-cover" />
                    </span>
                  </div>
                  <div className="relative z-10 aspect-square overflow-hidden rounded-[1.35rem] border border-gold/25 bg-[#12070a] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95),0_0_60px_-30px_rgba(212,175,122,0.4)]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentTrack.id}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full w-full"
                      >
                        <SmartImage
                          src={currentTrack.cover}
                          alt={`Cover for ${currentTrack.title}`}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </motion.div>
                    </AnimatePresence>
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgba(8,4,5,0.78)_100%)]" />
                    <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                      <span className="rounded-full border border-gold/30 bg-black/35 px-3 py-1.5 text-[0.5rem] font-semibold uppercase tracking-[0.22em] text-gold-light backdrop-blur-md">
                        {currentTrack.mood}
                      </span>
                      <span className="font-serif text-[0.82rem] italic text-ivory/60">
                        {String(currentIndex + 1).padStart(2, '0')} / {String(tracks.length).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Now playing + controls */}
              <div className="flex min-w-0 flex-col justify-center">
                <div className="flex items-center justify-between gap-4">
                  <p className="eyebrow !text-[0.54rem]">{soundtrack.nowPlayingLabel}</p>
                  {isPlaying && (
                    <span className="flex items-center gap-2 text-[0.5rem] font-semibold uppercase tracking-[0.24em] text-gold-light/80">
                      <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className="nav-eq-bar w-[2px] rounded-full bg-gold"
                            style={{ animationDelay: `${i * 0.14}s` }}
                          />
                        ))}
                      </span>
                      Playing
                    </span>
                  )}
                </div>

                <div className="mt-3 min-h-[4.6rem] sm:min-h-[5.2rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentTrack.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <h3 className="font-serif text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ivory">
                        {currentTrack.title}
                      </h3>
                      <p className="mt-1.5 font-serif text-[1.02rem] italic text-ivory/58">
                        {currentTrack.artist} · {currentTrack.album}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <Visualizer
                  analyserRef={analyserRef}
                  isPlaying={isPlaying}
                  bars={44}
                  className="mt-4 h-14 w-full sm:h-16"
                />

                {error && (
                  <p role="status" className="mt-3 text-[0.78rem] text-blush/80">
                    This track couldn’t be loaded. Check the file inside <code className="text-gold">public/music/</code>.
                  </p>
                )}

                {/* progress */}
                <div className="mt-5">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="0.1"
                    value={progress}
                    onChange={(event) => seekPercent(event.target.value)}
                    aria-label="Track progress"
                    aria-valuetext={progressText}
                    className="range-gold w-full"
                    style={{ '--fill': `${progress}%` }}
                  />
                  <div className="mt-2 flex items-center justify-between text-[0.6rem] font-medium uppercase tracking-[0.2em] text-ivory/42 tabular-nums">
                    <span>{formatTime(currentTime)}</span>
                    <span>{duration > 0 ? formatTime(duration) : currentTrack.durationLabel}</span>
                  </div>
                </div>

                {/* controls */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-5">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous track"
                      className="icon-button !h-11 !w-11"
                    >
                      <SkipBack size={17} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause music' : 'Play music'}
                      className="soundtrack-play group relative grid h-16 w-16 place-items-center rounded-full bg-[linear-gradient(135deg,#f8e7cb_0%,#e1bf90_38%,#c99b63_70%,#ad7d4b_100%)] text-[#1c0d0d] shadow-[0_16px_45px_-14px_rgba(212,175,122,0.8),inset_0_1px_0_rgba(255,255,255,0.6)] transition-transform duration-500 hover:scale-105 active:scale-95"
                    >
                      <span className="absolute inset-0 rounded-full border border-gold-light/60" aria-hidden="true" />
                      {isPlaying ? (
                        <Pause size={22} fill="currentColor" strokeWidth={1.4} aria-hidden="true" />
                      ) : (
                        <Play size={22} fill="currentColor" strokeWidth={1.4} className="ml-1" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next track"
                      className="icon-button !h-11 !w-11"
                    >
                      <SkipForward size={17} strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex min-w-[9.5rem] flex-1 items-center gap-3 sm:max-w-[13rem]">
                    <button
                      type="button"
                      onClick={handleMute}
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ivory/65 transition-colors hover:text-gold-light"
                    >
                      {isMuted ? (
                        <VolumeX size={18} strokeWidth={1.6} aria-hidden="true" />
                      ) : volume < 0.5 ? (
                        <Volume1 size={18} strokeWidth={1.6} aria-hidden="true" />
                      ) : (
                        <Volume2 size={18} strokeWidth={1.6} aria-hidden="true" />
                      )}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(event) => setVolume(event.target.value)}
                      aria-label="Volume"
                      className="range-gold w-full"
                      style={{ '--fill': `${volume * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* tracklist */}
            <div className="relative mt-9 border-t border-gold/12 pt-7">
              <p className="eyebrow !text-[0.54rem]">{soundtrack.playlistLabel}</p>
              <div className="mt-4 flex flex-col gap-2">
                {tracks.map((track, index) => {
                  const isActive = index === currentIndex;
                  const playingThis = isActive && isPlaying;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => selectTrack(index)}
                      aria-current={isActive ? 'true' : undefined}
                      aria-label={`${isActive ? 'Current track' : 'Play'} ${track.title} by ${track.artist}`}
                      className={`group flex items-center gap-4 rounded-2xl border px-3 py-2.5 text-left transition-all duration-500 sm:px-4 ${
                        isActive
                          ? 'border-gold/35 bg-gold/[0.08]'
                          : 'border-transparent hover:border-gold/20 hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-gold/20">
                        <SmartImage src={track.cover} alt="" className="h-full w-full object-cover" />
                        <span
                          className={`absolute inset-0 grid place-items-center bg-black/45 text-ivory transition-opacity duration-300 ${
                            isActive ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'
                          }`}
                          aria-hidden="true"
                        >
                          <Play size={14} fill="currentColor" />
                        </span>
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline gap-2.5">
                          <span className="text-[0.55rem] font-semibold tracking-[0.16em] text-gold/55 tabular-nums">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={`truncate font-serif text-[1.16rem] font-medium leading-tight ${
                              isActive ? 'text-gold-light' : 'text-ivory/88 group-hover:text-ivory'
                            }`}
                          >
                            {track.title}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate pl-[1.65rem] text-[0.7rem] text-ivory/42">
                          {track.artist} · <span className="italic">{track.mood}</span>
                        </span>
                      </span>

                      {playingThis ? (
                        <span className="flex h-4 items-end gap-[2px]" aria-hidden="true">
                          {[0, 1, 2].map((i) => (
                            <span
                              key={i}
                              className="nav-eq-bar w-[2.5px] rounded-full bg-gold"
                              style={{ animationDelay: `${i * 0.16}s` }}
                            />
                          ))}
                        </span>
                      ) : (
                        <span className="text-[0.62rem] font-medium tracking-[0.14em] text-ivory/40 tabular-nums">
                          {track.durationLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[0.52rem] font-semibold uppercase tracking-[0.22em] text-ivory/34">
                <span>{soundtrack.permissionNote}</span>
                <span>Your sound preference is remembered for this visit</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
