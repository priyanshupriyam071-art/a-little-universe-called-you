import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { isLowPowerDevice } from '../../lib/webgl.js';

const PALETTES = {
  gold: ['#F6DDB4', '#D4AF7A', '#FFF4E8'],
  rose: ['#F5C6D0', '#D4AF7A', '#FFE9E3'],
  ember: ['#E8B98A', '#D4AF7A', '#F5C6D0', '#FFF4E8'],
};

function makeSprite(color) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, `${color}`);
  gradient.addColorStop(0.22, `${color}cc`);
  gradient.addColorStop(0.55, `${color}33`);
  gradient.addColorStop(1, `${color}00`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

/**
 * Lightweight canvas dust/particle field.
 * - pauses automatically when off-screen or when the tab is hidden
 * - caps device pixel ratio for performance
 * - renders a single still frame when reduced motion is requested
 */
export default function GoldenDust({
  count = 34,
  palette = 'gold',
  className = '',
  interactive = false,
  opacity = 1,
  speed = 1,
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [inView, setInView] = useState(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!interactive || reduce) return undefined;
    const onMove = (event) => {
      pointerRef.current.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [interactive, reduce]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const colors = PALETTES[palette] || PALETTES.gold;
    const sprites = colors.map(makeSprite);
    const lowPower = isLowPowerDevice();
    const width = wrap.clientWidth || 1;
    const targetCount = Math.max(
      8,
      Math.round(count * (lowPower ? 0.55 : 1) * (width < 520 ? 0.65 : 1))
    );

    const random = (a, b) => a + Math.random() * (b - a);
    const particles = Array.from({ length: targetCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * (wrap.clientHeight || 1),
      size: random(2.5, 11) * (i % 7 === 0 ? 1.4 : 1),
      vx: random(-6, 6) * speed,
      vy: random(-14, -3) * speed,
      alpha: random(0.2, 0.7),
      phase: Math.random() * Math.PI * 2,
      twinkle: random(0.5, 1.8),
      sprite: i % sprites.length,
    }));

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let height = wrap.clientHeight || 1;
    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let visible = inView;
    let running = false;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(height * dpr);
      }
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h_or(height)}px`;
    };

    function h_or(v) {
      return v;
    }

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width / dpr, height);
      ctx.globalCompositeOperation = 'lighter';

      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.035;
      ptr.y += (ptr.ty - ptr.y) * 0.035;
      const w = canvas.width / dpr;

      for (const p of particles) {
        const x = p.x + Math.sin(elapsed * 0.35 + p.phase) * 14 + ptr.x * 9;
        const y = p.y + ptr.y * 7;
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * p.twinkle + p.phase);
        const a = p.alpha * twinkle * opacity;
        const s = p.size * (0.85 + 0.25 * twinkle);
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[p.sprite], x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const step = (now) => {
      if (!running) return;
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += delta;
      const w = canvas.width / dpr;
      for (const p of particles) {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (p.y < -20) {
          p.y = height + 16;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 16;
        if (p.x > w + 20) p.x = -16;
      }
      draw(now);
      rafId = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || reduce) return;
      if (!visible || document.hidden) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    resize();
    if (reduce) {
      draw(0);
    } else {
      start();
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    resizeObserver.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    wrap.__aluSetVisible = (next) => {
      visible = next;
      if (next) {
        if (reduce) draw(elapsed);
        else start();
      } else stop();
    };

    return () => {
      stop();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      delete wrap.__aluSetVisible;
    };
  }, [count, palette, interactive, opacity, speed, reduce]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (wrap && typeof wrap.__aluSetVisible === 'function') {
      wrap.__aluSetVisible(inView);
    }
  }, [inView]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
