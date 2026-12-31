import { useMemo, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

/** Elegant CSS/SVG fallback shown when WebGL is unavailable. */
export default function UniverseFallback() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 70, damping: 16, mass: 0.5 });
  const sy = useSpring(py, { stiffness: 70, damping: 16, mass: 0.5 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-17, 17]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [13, -13]);
  const ref = useRef(null);

  const stars = useMemo(() => {
    let seed = 4231;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    return Array.from({ length: 38 }, (_, index) => ({
      id: index,
      left: `${4 + rnd() * 92}%`,
      top: `${4 + rnd() * 90}%`,
      size: 1 + rnd() * 2.6,
      delay: `${rnd() * 4}s`,
      duration: `${2.4 + rnd() * 3.4}s`,
      blush: rnd() > 0.72,
    }));
  }, []);

  const onMove = (event) => {
    if (reduce) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div ref={ref} className="universe-fallback" onPointerMove={onMove} onPointerLeave={onLeave}>
      {stars.map((star) => (
        <span
          key={star.id}
          className="uf-star"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
            animationDuration: star.duration,
            background: star.blush ? '#f5c6d0' : '#f1d6ab',
          }}
        />
      ))}
      <div className="uf-glow" />
      <motion.div
        className="uf-stage"
        style={reduce ? undefined : { rotateX, rotateY }}
      >
        <span className="uf-ring uf-ring--a" />
        <span className="uf-ring uf-ring--b" />
        <svg className="uf-heart" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="uf-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8f1f33" />
              <stop offset="0.5" stopColor="#4b0d19" />
              <stop offset="1" stopColor="#1c0509" />
            </linearGradient>
            <linearGradient id="uf-stroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff4e8" />
              <stop offset="0.5" stopColor="#d4af7a" />
              <stop offset="1" stopColor="#f5c6d0" />
            </linearGradient>
          </defs>
          <path
            d="M50 86 C22 64 8 48 8 32 C8 19 18 10 30 10 C39 10 46 15 50 23 C54 15 61 10 70 10 C82 10 92 19 92 32 C92 48 78 64 50 86 Z"
            fill="url(#uf-fill)"
            stroke="url(#uf-stroke)"
            strokeWidth="1.4"
          />
          <path
            d="M50 76 C29 59 16 46 16 33 C16 23 23 17 31 17 C38 17 45 21 50 29 C55 21 62 17 69 17 C77 17 84 23 84 33 C84 46 71 59 50 76 Z"
            fill="none"
            stroke="#fff4e8"
            strokeOpacity="0.24"
            strokeWidth="0.8"
          />
          <path
            d="M28 22 C22 25 19 30 19 35"
            fill="none"
            stroke="#ffe9cf"
            strokeOpacity="0.55"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
        <span className="uf-orbit-dot uf-orbit-dot--a" />
        <span className="uf-orbit-dot uf-orbit-dot--b" />
      </motion.div>
    </div>
  );
}
