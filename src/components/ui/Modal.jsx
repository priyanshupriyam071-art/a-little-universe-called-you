import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { lockScroll, unlockScroll } from '../../lib/scroll.js';

/**
 * Accessible, animated modal rendered in a portal.
 * Locks page scroll, traps focus, closes on Escape / backdrop click.
 */
export default function Modal({
  open,
  onClose,
  children,
  labelledBy,
  panelClassName = '',
  overlayClassName = '',
  closeLabel = 'Close',
  hideClose = false,
  zClass = 'z-[230]',
}) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const previousFocusRef = useRef(null);
  const reduceMotion = useReducedMotion();

  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    lockScroll();

    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus({ preventScroll: true });
    }, 80);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(
        panel.querySelectorAll(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

      if (focusables.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      unlockScroll();
      const previous = previousFocusRef.current;
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        window.setTimeout(() => previous.focus({ preventScroll: true }), 0);
      }
    };
  }, [open]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal-overlay"
          className={`fixed inset-0 ${zClass} flex items-start justify-center overflow-y-auto overscroll-contain p-4 pb-16 pt-20 sm:items-center sm:p-8 ${overlayClassName}`}
          style={{
            background:
              'radial-gradient(120% 90% at 50% 20%, rgba(74, 18, 30, 0.5), rgba(4, 2, 3, 0.93) 62%, rgba(3, 2, 3, 0.97))',
            WebkitBackdropFilter: 'blur(18px)',
            backdropFilter: 'blur(18px)',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.35, ease: 'easeOut' }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onCloseRef.current?.();
          }}
          data-lenis-prevent
        >
          <motion.button
            type="button"
            onClick={() => onCloseRef.current?.()}
            aria-label={closeLabel}
            className="fixed right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-[#0d0608]/85 text-ivory backdrop-blur-md transition-colors hover:border-gold hover:bg-gold/15 hover:text-gold-light sm:right-7 sm:top-7"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ delay: reduceMotion ? 0 : 0.15, duration: 0.3 }}
          >
            <X size={18} strokeWidth={1.6} />
          </motion.button>

          {!hideClose && (
            <span className="sr-only" aria-hidden="true">
              {closeLabel}
            </span>
          )}

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            tabIndex={-1}
            className={`relative my-auto w-full max-w-2xl outline-none ${panelClassName}`}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.955, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97, filter: 'blur(6px)' }}
            transition={{ duration: reduceMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
