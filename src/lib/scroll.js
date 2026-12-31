import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
let lockCount = 0;

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Create the Lenis smooth-scroll instance and connect it to GSAP's ticker. */
export function initSmoothScroll() {
  if (typeof window === 'undefined' || lenis) return lenis;
  if (prefersReducedMotion()) return null;

  lenis = new Lenis({
    duration: 1.15,
    lerp: 0.09,
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.3,
    syncTouch: false,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });

  lenis.on('scroll', ScrollTrigger.update);

  const onTick = (time) => {
    lenis?.raf(time * 1000);
  };
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  lenis.__aluTick = onTick;
  return lenis;
}

export function destroySmoothScroll() {
  if (!lenis) return;
  if (lenis.__aluTick) gsap.ticker.remove(lenis.__aluTick);
  lenis.destroy();
  lenis = null;
  lockCount = 0;
}

export function getLenis() {
  return lenis;
}

/** Reference-counted scroll lock. Works with or without Lenis. */
export function lockScroll() {
  if (typeof document === 'undefined') return;
  lockCount += 1;
  if (lockCount !== 1) return;
  lenis?.stop();
  document.body.classList.add('is-locked');
}

export function unlockScroll() {
  if (typeof document === 'undefined') return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount !== 0) return;
  lenis?.start();
  document.body.classList.remove('is-locked');
}

/** Force-release every scroll lock (used when replaying the experience). */
export function resetScrollLocks() {
  lockCount = 0;
  if (typeof document !== 'undefined') document.body.classList.remove('is-locked');
  lenis?.start();
}

/** Smoothly scroll to a section id or element. */
export function scrollToTarget(target, { offset = -8, immediate = false, duration = 1.5 } = {}) {
  if (typeof document === 'undefined') return;
  const el = typeof target === 'string' ? document.getElementById(target) : target;
  if (!el) return;

  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(el, {
      offset,
      duration,
      immediate,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }

  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function scrollToTop(options = {}) {
  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(0, { immediate: options.immediate ?? true, duration: options.duration ?? 1.6 });
    return;
  }
  window.scrollTo({ top: 0, behavior: options.immediate ? 'auto' : 'smooth' });
}

export { ScrollTrigger };
