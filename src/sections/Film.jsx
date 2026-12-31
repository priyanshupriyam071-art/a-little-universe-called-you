import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Film as FilmIcon,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import personalData from '../data/personalData.js';
import SmartImage from '../components/ui/SmartImage.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { formatTime } from '../lib/birthday.js';
import { EASE } from '../animations/variants.js';

const { video } = personalData;
const SLIDE_DUR = 4.4;
const slides = Array.isArray(video.slides) && video.slides.length ? video.slides : [];
const SLIDES_DURATION = Math.max(1, slides.length) * SLIDE_DUR;

export default function Film() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(SLIDES_DURATION);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);

  const videoRef = useRef(null);
  const frameRef = useRef(null);
  const rafRef = useRef(0);
  const timeRef = useRef(0);
  const lastTsRef = useRef(0);

  const isRealVideo = Boolean(video.src) && !failed;

  useEffect(() => {
    setFailed(false);
  }, [video.src]);

  /* Reset the timeline whenever playback falls back to the slideshow. */
  useEffect(() => {
    if (isRealVideo) return;
    setDuration(SLIDES_DURATION);
    timeRef.current = 0;
    setTime(0);
  }, [isRealVideo]);

  /* rAF ticker drives the placeholder film. */
  useEffect(() => {
    if (isRealVideo || !playing) return undefined;
    lastTsRef.current = performance.now();
    let lastCommit = 0;

    const tick = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTsRef.current) / 1000));
      lastTsRef.current = now;
      let next = timeRef.current + dt;
      if (next >= SLIDES_DURATION) {
        timeRef.current = SLIDES_DURATION;
        setTime(SLIDES_DURATION);
        setPlaying(false);
        return;
      }
      timeRef.current = next;
      if (now - lastCommit > 90) {
        lastCommit = now;
        setTime(next);
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRealVideo, playing]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const handleVideoError = useCallback(() => {
    if (failed) return;
    setFailed(true);
    setDuration(SLIDES_DURATION);
    timeRef.current = 0;
    setTime(0);
    if (started) setPlaying(true);
  }, [failed, started]);

  const begin = () => {
    if (started) return;
    setStarted(true);
    setPlaying(true);
    if (isRealVideo) {
      const el = videoRef.current;
      if (el) {
        el.muted = muted;
        const result = el.play();
        if (result && typeof result.catch === 'function') {
          result.catch(() => setPlaying(false));
        }
      }
    } else if (timeRef.current >= SLIDES_DURATION - 0.05) {
      timeRef.current = 0;
      setTime(0);
    }
  };

  const togglePlay = () => {
    if (isRealVideo) {
      const el = videoRef.current;
      if (!el) return;
      if (el.paused) {
        if (el.ended || (Number.isFinite(el.duration) && el.currentTime >= el.duration - 0.05)) {
          el.currentTime = 0;
        }
        const result = el.play();
        if (result && typeof result.catch === 'function') result.catch(() => setPlaying(false));
      } else {
        el.pause();
      }
      return;
    }
    if (!playing && timeRef.current >= SLIDES_DURATION - 0.05) {
      timeRef.current = 0;
      setTime(0);
    }
    setPlaying((prev) => !prev);
  };

  const seekTo = (value) => {
    const total = duration || (isRealVideo ? 0 : SLIDES_DURATION);
    const next = Math.max(0, Math.min(total, Number(value) || 0));
    if (isRealVideo) {
      const el = videoRef.current;
      if (el && Number.isFinite(el.duration)) {
        el.currentTime = Math.min(next, el.duration - 0.01);
        setTime(next);
      }
      return;
    }
    timeRef.current = next;
    setTime(next);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  };

  const enterFullscreen = () => {
    const frame = frameRef.current;
    if (!frame) return;
    const request = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (request) {
      try {
        const result = request.call(frame);
        if (result && typeof result.catch === 'function') result.catch(() => {});
      } catch {
        /* fullscreen is a bonus, never a blocker */
      }
    } else if (videoRef.current?.webkitEnterFullscreen) {
      videoRef.current.webkitEnterFullscreen();
    }
  };

  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;
  const ended = started && !playing && duration > 0 && time >= duration - 0.08;

  const slideIndex = useMemo(() => {
    if (isRealVideo || !slides.length) return 0;
    return Math.min(slides.length - 1, Math.floor(time / SLIDE_DUR + 0.0001));
  }, [isRealVideo, time]);

  const slide = slides[slideIndex] || slides[0] || null;

  const caption = useMemo(() => {
    if (!captionsOn) return '';
    if (isRealVideo) {
      const list = video.captions || [];
      if (!list.length || duration <= 0) return '';
      const idx = Math.min(list.length - 1, Math.floor((time / duration) * list.length));
      return list[Math.max(0, idx)] || '';
    }
    return slide?.caption || '';
  }, [captionsOn, isRealVideo, time, duration, slide]);

  return (
    <section
      id="film"
      data-section="film"
      className="film-section section-shell relative overflow-clip bg-[radial-gradient(80%_60%_at_50%_0%,rgba(101,13,27,0.34),transparent_56%),linear-gradient(180deg,#080405_0%,#0b0508_52%,#080405_100%)]"
    >
      <div className="section-inner">
        <div className="mx-auto max-w-[52rem] text-center">
          <Reveal>
            <p className="eyebrow eyebrow--center">{video.eyebrow}</p>
          </Reveal>
          <h2 className="display mt-6 text-[clamp(2.6rem,6.2vw,5.7rem)] leading-[0.93] text-ivory">
            <Reveal as="span" className="block">
              {video.titleLead}
            </Reveal>
            <Reveal as="em" delay={0.12} className="gold-text block pb-2 pr-2 font-light italic">
              {video.titleAccent}
            </Reveal>
          </h2>
          <Reveal delay={0.2}>
            <p className="body-copy mx-auto mt-5 max-w-[31rem]">{video.subtitle}</p>
          </Reveal>
        </div>

        <Reveal delay={0.08} y={34} amount={0.1} className="mt-10 lg:mt-12">
          <div
            ref={frameRef}
            className="film-frame relative mx-auto max-w-[72rem] overflow-hidden rounded-[1.4rem] border border-gold/22 bg-black shadow-[0_50px_120px_-46px_rgba(0,0,0,0.95),0_0_90px_-44px_rgba(212,175,122,0.45)] sm:rounded-[1.8rem]"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-[#060304]">
              {/* Media layer */}
              {isRealVideo ? (
                <video
                  ref={videoRef}
                  src={video.src}
                  poster={video.poster}
                  playsInline
                  preload="metadata"
                  muted={muted}
                  className="absolute inset-0 h-full w-full object-contain"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onTimeUpdate={(event) => setTime(event.currentTarget.currentTime || 0)}
                  onLoadedMetadata={(event) => {
                    const value = event.currentTarget.duration;
                    if (Number.isFinite(value) && value > 0) setDuration(value);
                  }}
                  onEnded={() => {
                    setPlaying(false);
                    setTime(duration);
                  }}
                  onError={handleVideoError}
                />
              ) : slide ? (
                <AnimatePresence initial={false}>
                  <motion.div
                    key={`${slide.image}-${slideIndex}`}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0.2 : 1.15, ease: 'easeInOut' }}
                  >
                    <SmartImage
                      src={slide.image}
                      alt={slide.caption || 'A frame from our film'}
                      priority
                      className={`h-full w-full object-cover ${playing && !reduce ? 'film-kenburns' : ''}`}
                      style={{ objectPosition: slide.position || '50% 50%' }}
                    />
                  </motion.div>
                </AnimatePresence>
              ) : (
                <SmartImage
                  src={video.poster}
                  alt="Our film"
                  priority
                  className="h-full w-full object-cover"
                  style={{ objectPosition: video.posterPosition || '50% 50%' }}
                />
              )}

              {/* cinematic gradients + frame lines */}
              <div
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,3,4,0.5)_0%,transparent_20%,transparent_58%,rgba(6,3,4,0.9)_100%)]"
                aria-hidden="true"
              />
              {!playing && !started && (
                <div className="pointer-events-none absolute inset-0 bg-black/35" aria-hidden="true" />
              )}
              <div
                className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 3px)',
                }}
                aria-hidden="true"
              />

              {/* top-left badge */}
              <div className="pointer-events-none absolute left-3 top-3 z-10 flex max-w-[75%] items-center gap-2 rounded-full border border-gold/25 bg-black/45 px-3 py-1.5 text-[0.48rem] font-semibold uppercase tracking-[0.2em] text-gold-light/85 backdrop-blur-md sm:left-5 sm:top-5 sm:text-[0.54rem]">
                <FilmIcon size={11} strokeWidth={1.7} aria-hidden="true" />
                <span className="truncate">
                  {isRealVideo ? 'A film starring us' : 'Placeholder film'}
                </span>
              </div>

              {/* caption */}
              {started && captionsOn && caption && (
                <div className="pointer-events-none absolute inset-x-3 bottom-[4.6rem] z-10 flex justify-center sm:bottom-[5.4rem]">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={caption}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: reduce ? 0.15 : 0.45, ease: EASE }}
                      className="max-w-[40rem] rounded-2xl border border-white/10 bg-black/45 px-4 py-2 text-center font-serif text-[0.95rem] italic leading-snug text-ivory/95 backdrop-blur-md sm:rounded-full sm:text-[1.1rem]"
                    >
                      {caption}
                    </motion.p>
                  </AnimatePresence>
                </div>
              )}

              {/* poster overlay with play */}
              {!started && (
                <button
                  type="button"
                  onClick={begin}
                  aria-label="Play the film"
                  className="group absolute inset-0 z-20 flex flex-col items-center justify-center px-5 text-center"
                >
                  <span className="film-play relative grid h-20 w-20 place-items-center rounded-full bg-[linear-gradient(135deg,#f8e7cb_0%,#e1bf90_38%,#c99b63_70%,#ad7d4b_100%)] text-[#1c0d0d] shadow-[0_18px_50px_-14px_rgba(212,175,122,0.85),inset_0_1px_0_rgba(255,255,255,0.6)] transition-transform duration-500 group-hover:scale-105 sm:h-24 sm:w-24">
                    <span className="film-play__ring" aria-hidden="true" />
                    <span className="film-play__ring film-play__ring--delay" aria-hidden="true" />
                    <Play size={28} fill="currentColor" strokeWidth={1.3} className="ml-1" aria-hidden="true" />
                  </span>
                  <span className="mt-5 font-serif text-[1.6rem] font-light italic leading-none text-ivory sm:text-[1.9rem]">
                    Play the film
                  </span>
                  <span className="mt-3 text-[0.5rem] font-semibold uppercase tracking-[0.26em] text-gold-light/70 sm:text-[0.56rem]">
                    {isRealVideo
                      ? 'With sound · A little something I made'
                      : `Cinematic placeholder · ${Math.round(SLIDES_DURATION)} seconds`}
                  </span>
                </button>
              )}

              {/* paused / ended overlay */}
              {started && !playing && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={ended ? 'Replay film' : 'Resume film'}
                  className="absolute inset-0 z-20 grid place-items-center bg-black/30 transition-colors hover:bg-black/40"
                >
                  <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/50 bg-black/55 text-gold-light shadow-[0_16px_40px_-14px_rgba(0,0,0,0.9)] backdrop-blur-md transition-transform duration-500 hover:scale-105 sm:h-[4.5rem] sm:w-[4.5rem]">
                    {ended ? (
                      <RotateCcw size={22} strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                      <Play size={22} fill="currentColor" strokeWidth={1.3} className="ml-1" aria-hidden="true" />
                    )}
                  </span>
                </button>
              )}

              {/* controls */}
              {started && (
                <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/92 via-black/60 to-transparent px-3 pb-3 pt-10 sm:px-5 sm:pb-4">
                  <input
                    type="range"
                    min="0"
                    max={duration || 1}
                    step="0.05"
                    value={Math.min(time, duration || 1)}
                    onChange={(event) => seekTo(event.target.value)}
                    aria-label="Film progress"
                    aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
                    className="range-gold w-full"
                    style={{ '--fill': `${progress}%` }}
                  />
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={playing ? 'Pause film' : 'Play film'}
                        className="grid h-10 w-10 place-items-center rounded-full text-ivory transition-colors hover:bg-white/10 hover:text-gold-light"
                      >
                        {playing ? (
                          <Pause size={16} fill="currentColor" strokeWidth={1.3} aria-hidden="true" />
                        ) : (
                          <Play size={16} fill="currentColor" strokeWidth={1.3} aria-hidden="true" />
                        )}
                      </button>
                      <span className="text-[0.56rem] font-medium uppercase tracking-[0.16em] text-ivory/70 tabular-nums sm:text-[0.62rem]">
                        {formatTime(time)} <span className="text-ivory/35">/</span> {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5">
                      {isRealVideo && (
                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={muted ? 'Unmute film' : 'Mute film'}
                          className="grid h-10 w-10 place-items-center rounded-full text-ivory/80 transition-colors hover:bg-white/10 hover:text-gold-light"
                        >
                          {muted ? (
                            <VolumeX size={16} strokeWidth={1.6} aria-hidden="true" />
                          ) : (
                            <Volume2 size={16} strokeWidth={1.6} aria-hidden="true" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setCaptionsOn((prev) => !prev)}
                        aria-pressed={captionsOn}
                        aria-label="Toggle captions"
                        className={`grid h-9 min-w-9 place-items-center rounded-full border px-2 text-[0.58rem] font-bold tracking-[0.08em] transition-colors ${
                          captionsOn
                            ? 'border-gold/45 bg-gold/10 text-gold-light'
                            : 'border-white/10 text-ivory/45 hover:text-ivory/80'
                        }`}
                      >
                        CC
                      </button>
                      <button
                        type="button"
                        onClick={enterFullscreen}
                        aria-label="Fullscreen"
                        className="grid h-10 w-10 place-items-center rounded-full text-ivory/80 transition-colors hover:bg-white/10 hover:text-gold-light"
                      >
                        <Maximize2 size={16} strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto mt-5 flex max-w-[72rem] flex-col items-center justify-between gap-2 sm:flex-row">
            <p className="max-w-[32rem] text-center text-[0.54rem] font-semibold uppercase tracking-[0.22em] text-ivory/36 sm:text-left">
              {isRealVideo
                ? 'A short film, starring us.'
                : 'Placeholder film · add your montage at /public/videos/our-story.mp4'}
            </p>
            <p className="script text-[1.4rem] leading-none text-blush/70">press play, sit close.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
