import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import personalData from '../data/personalData.js';

const SoundContext = createContext(null);
const TRACKS = personalData.playlist || [];

function readSession(key, fallback) {
  try {
    const value = sessionStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function writeSession(key, value) {
  try {
    sessionStorage.setItem(key, String(value));
  } catch {
    /* sessionStorage can be unavailable in private modes — fail quietly */
  }
}

const SFX_PATTERNS = {
  pop: [
    [659.25, 0, 0.16, 0.035],
    [987.77, 0.03, 0.18, 0.022],
  ],
  sparkle: [
    [1046.5, 0, 0.5, 0.045],
    [1318.5, 0.06, 0.55, 0.038],
    [1567.98, 0.12, 0.65, 0.032],
  ],
  unwrap: [
    [392, 0, 0.4, 0.055],
    [523.25, 0.075, 0.45, 0.05],
    [659.25, 0.15, 0.5, 0.045],
    [1046.5, 0.225, 0.75, 0.038],
  ],
  wish: [
    [783.99, 0, 0.5, 0.05],
    [1174.66, 0.09, 0.58, 0.042],
    [1567.98, 0.18, 0.7, 0.036],
    [2093, 0.28, 0.95, 0.026],
  ],
  secret: [
    [440, 0, 0.6, 0.04],
    [659.25, 0.11, 0.7, 0.034],
    [880, 0.22, 0.9, 0.028],
  ],
};

export function SoundProvider({ children }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const stored = readSession('alu:sound', null);
    return stored === null ? Boolean(personalData.musicEnabled) : stored === '1';
  });
  const [unlocked, setUnlocked] = useState(false);
  const [index, setIndex] = useState(() => {
    const stored = parseInt(readSession('alu:track', '0'), 10);
    return Number.isFinite(stored) && stored >= 0 && stored < TRACKS.length ? stored : 0;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(() => {
    const stored = parseFloat(readSession('alu:volume', '0.72'));
    return Number.isFinite(stored) ? Math.min(1, Math.max(0, stored)) : 0.72;
  });
  const [error, setError] = useState(false);

  const audioRef = useRef(null);
  const graphRef = useRef(null);
  const sfxCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const soundEnabledRef = useRef(soundEnabled);
  const unlockedRef = useRef(unlocked);
  const isPlayingRef = useRef(isPlaying);
  const indexRef = useRef(index);
  const volumeRef = useRef(volume);
  const pendingPlayRef = useRef(false);

  soundEnabledRef.current = soundEnabled;
  unlockedRef.current = unlocked;
  isPlayingRef.current = isPlaying;
  indexRef.current = index;
  volumeRef.current = volume;

  const ensureGraph = useCallback(() => {
    if (graphRef.current) return graphRef.current;
    const audio = audioRef.current;
    if (!audio) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      graphRef.current = { ctx, source, analyser };
      analyserRef.current = analyser;
      return graphRef.current;
    } catch {
      // Audio still plays natively if Web Audio is unavailable.
      return null;
    }
  }, []);

  const attemptPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audio.getAttribute('data-src')) return false;
    try {
      const graph = ensureGraph();
      if (graph?.ctx?.state === 'suspended') {
        try {
          await graph.ctx.resume();
        } catch {
          /* ignore */
        }
      }
      const result = audio.play();
      if (result && typeof result.then === 'function') await result;
      setError(false);
      return true;
    } catch (err) {
      if (err?.name === 'AbortError') return false;
      if (err?.name !== 'NotAllowedError') setError(true);
      setIsPlaying(false);
      return false;
    }
  }, [ensureGraph]);

  /* Load the active track whenever it changes. */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const track = TRACKS[index];
    if (!track) return;

    const currentSrc = audio.getAttribute('data-src');
    if (currentSrc !== track.src) {
      audio.pause();
      audio.setAttribute('data-src', track.src);
      audio.src = track.src;
      audio.load();
      setCurrentTime(0);
      setDuration(0);
      setError(false);
      writeSession('alu:track', index);
    }

    if (pendingPlayRef.current) {
      pendingPlayRef.current = false;
      if (unlockedRef.current && soundEnabledRef.current) {
        attemptPlay();
      }
    }
  }, [index, attemptPlay]);

  /* Volume is applied directly to the audio element. */
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
    writeSession('alu:volume', volume);
  }, [volume]);

  /* Native audio events. */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onDuration = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onEnded = () => {
      if (TRACKS.length < 2) {
        setIsPlaying(false);
        setCurrentTime(0);
        return;
      }
      const next = (indexRef.current + 1) % TRACKS.length;
      pendingPlayRef.current = true;
      indexRef.current = next;
      setIndex(next);
    };
    const onError = () => {
      if (audio.getAttribute('data-src')) {
        setError(true);
        setIsPlaying(false);
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onDuration);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onDuration);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, []);

  /* Cleanup on unmount. */
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      try {
        graphRef.current?.ctx?.close();
      } catch {
        /* ignore */
      }
      try {
        sfxCtxRef.current?.close();
      } catch {
        /* ignore */
      }
    };
  }, []);

  /* Called by the "Open Your Surprise" button — a real user gesture. */
  const start = useCallback(() => {
    unlockedRef.current = true;
    setUnlocked(true);
    if (soundEnabledRef.current) {
      pendingPlayRef.current = false;
      attemptPlay();
    }
  }, [attemptPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlayingRef.current) {
      audio.pause();
      return;
    }
    unlockedRef.current = true;
    setUnlocked(true);
    if (!soundEnabledRef.current) {
      soundEnabledRef.current = true;
      setSoundEnabled(true);
      writeSession('alu:sound', '1');
    }
    attemptPlay();
  }, [attemptPlay]);

  const toggleSound = useCallback(() => {
    if (soundEnabledRef.current) {
      soundEnabledRef.current = false;
      setSoundEnabled(false);
      writeSession('alu:sound', '0');
      audioRef.current?.pause();
      return;
    }
    soundEnabledRef.current = true;
    setSoundEnabled(true);
    unlockedRef.current = true;
    setUnlocked(true);
    writeSession('alu:sound', '1');
    attemptPlay();
  }, [attemptPlay]);

  const selectTrack = useCallback(
    (nextIndex) => {
      if (!TRACKS[nextIndex]) return;
      unlockedRef.current = true;
      setUnlocked(true);
      if (!soundEnabledRef.current) {
        soundEnabledRef.current = true;
        setSoundEnabled(true);
        writeSession('alu:sound', '1');
      }
      if (nextIndex === indexRef.current) {
        if (!isPlayingRef.current) attemptPlay();
        return;
      }
      pendingPlayRef.current = true;
      indexRef.current = nextIndex;
      setIndex(nextIndex);
    },
    [attemptPlay]
  );

  const stepTrack = useCallback((delta, auto = false) => {
    if (TRACKS.length === 0) return;
    const next = (indexRef.current + delta + TRACKS.length) % TRACKS.length;
    const willPlay = auto || isPlayingRef.current;
    if (willPlay) {
      unlockedRef.current = true;
      setUnlocked(true);
    }
    pendingPlayRef.current = willPlay && soundEnabledRef.current;
    indexRef.current = next;
    setIndex(next);
  }, []);

  const next = useCallback(() => stepTrack(1), [stepTrack]);
  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    stepTrack(-1);
  }, [stepTrack]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(audio.duration, Math.max(0, seconds));
    setCurrentTime(audio.currentTime);
  }, []);

  const seekPercent = useCallback(
    (percent) => {
      const audio = audioRef.current;
      if (!audio || !Number.isFinite(audio.duration)) return;
      const p = Math.min(100, Math.max(0, Number(percent)));
      audio.currentTime = (p / 100) * audio.duration;
      setCurrentTime(audio.currentTime);
    },
    []
  );

  const setVolume = useCallback((nextVolume) => {
    const v = Math.min(1, Math.max(0, Number(nextVolume)));
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  /* Lightweight synthesized chimes — respects the sound preference. */
  const playSfx = useCallback((type = 'sparkle') => {
    if (!soundEnabledRef.current) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      let ctx = graphRef.current?.ctx || sfxCtxRef.current;
      if (!ctx) {
        ctx = new Ctx();
        sfxCtxRef.current = ctx;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime + 0.01;
      const notes = SFX_PATTERNS[type] || SFX_PATTERNS.sparkle;
      for (const [freq, offset, length, gain] of notes) {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + offset);
        env.gain.setValueAtTime(0.0001, now + offset);
        env.gain.exponentialRampToValueAtTime(gain, now + offset + 0.025);
        env.gain.exponentialRampToValueAtTime(0.0001, now + offset + length);
        osc.connect(env);
        env.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + length + 0.05);
      }
    } catch {
      /* Sound effects are optional polish */
    }
  }, []);

  const currentTrack = TRACKS[index] || null;

  const value = useMemo(
    () => ({
      tracks: TRACKS,
      currentTrack,
      currentIndex: index,
      isPlaying,
      soundEnabled,
      unlocked,
      currentTime,
      duration,
      volume,
      error,
      analyserRef,
      start,
      toggleSound,
      togglePlay,
      selectTrack,
      next,
      prev,
      seekTo,
      seekPercent,
      setVolume,
      playSfx,
    }),
    [
      currentTrack,
      index,
      isPlaying,
      soundEnabled,
      unlocked,
      currentTime,
      duration,
      volume,
      error,
      start,
      toggleSound,
      togglePlay,
      selectTrack,
      next,
      prev,
      seekTo,
      seekPercent,
      setVolume,
      playSfx,
    ]
  );

  return (
    <SoundContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="metadata" playsInline className="hidden" aria-hidden="true" />
    </SoundContext.Provider>
  );
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used inside <SoundProvider>');
  return ctx;
}
