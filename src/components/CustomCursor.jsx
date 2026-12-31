import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';

/**
 * Desktop-only heart cursor. Native cursor remains on touch devices,
 * inputs and when reduced motion is requested.
 */
export default function CustomCursor() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer || reduce) {
      setEnabled(false);
      document.documentElement.classList.remove('has-custom-cursor');
      return undefined;
    }
    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');
    return () => document.documentElement.classList.remove('has-custom-cursor');
  }, [reduce]);

  useEffect(() => {
    if (!enabled) return undefined;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return undefined;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const dotPos = { ...target };
    const ringPos = { ...target };
    let hovering = false;
    let pressed = false;
    let visible = false;
    let raf = 0;

    const onMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        visible = true;
        dotPos.x = ringPos.x = target.x;
        dotPos.y = ringPos.y = target.y;
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }
      const el = event.target instanceof Element ? event.target : null;
      const nextHover = Boolean(
        el?.closest('a, button, [role="button"], [data-cursor="hover"], label, summary')
      );
      if (nextHover !== hovering) {
        hovering = nextHover;
        ring.classList.toggle('is-hovering', hovering);
      }
    };

    const onDown = () => {
      pressed = true;
      dot.classList.add('is-down');
      ring.classList.add('is-down');
    };
    const onUp = () => {
      pressed = false;
      dot.classList.remove('is-down');
      ring.classList.remove('is-down');
    };
    const onLeave = () => {
      visible = false;
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    };
    const onEnter = () => {
      visible = true;
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
    };

    const tick = () => {
      dotPos.x += (target.x - dotPos.x) * 0.55;
      dotPos.y += (target.y - dotPos.y) * 0.55;
      ringPos.x += (target.x - ringPos.x) * (pressed ? 0.32 : 0.17);
      ringPos.y += (target.y - ringPos.y) * (pressed ? 0.32 : 0.17);
      dot.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="luxe-cursor" aria-hidden="true">
        <span className="luxe-cursor__dot" />
      </div>
      <div ref={ringRef} className="luxe-cursor" aria-hidden="true">
        <span className="luxe-cursor__ring">
          <Heart size={11} strokeWidth={2.2} fill="currentColor" />
        </span>
      </div>
    </>
  );
}
