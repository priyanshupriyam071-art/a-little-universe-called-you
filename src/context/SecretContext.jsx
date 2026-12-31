import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useSound } from './SoundContext.jsx';
import SecretLetterModal from '../components/SecretLetterModal.jsx';

const SecretContext = createContext(null);

export const SECRET_IDS = ['moon', 'star', 'heart', 'photo', 'page'];
export const VISIT_THRESHOLD = 6;

function readStoredArray(key) {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredArray(key, values) {
  try {
    sessionStorage.setItem(key, JSON.stringify(values));
  } catch {
    /* ignore */
  }
}

const DEFAULT_TOASTS = {
  moon: 'The moon shared something it has been keeping for you.',
  star: 'A star whispered a little compliment.',
  heart: 'Three little taps — and the universe noticed.',
  photo: 'A hidden note, tucked behind a photograph.',
  page: 'The last hidden page is now yours.',
};

export function SecretProvider({ children }) {
  const { playSfx } = useSound();
  const [found, setFound] = useState(() => new Set(readStoredArray('alu:secrets')));
  const [visited, setVisited] = useState(() => new Set(readStoredArray('alu:visited')));
  const [toast, setToast] = useState(null);
  const [secretLetterOpen, setSecretLetterOpen] = useState(false);
  const foundRef = useRef(found);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const showToast = useCallback((title, message) => {
    window.clearTimeout(timerRef.current);
    setToast({ id: Date.now(), title, message });
    timerRef.current = window.setTimeout(() => setToast(null), 5200);
  }, []);

  const discover = useCallback(
    (id, payload = {}) => {
      const isNew = !foundRef.current.has(id);
      if (isNew) {
        const next = new Set(foundRef.current);
        next.add(id);
        foundRef.current = next;
        setFound(next);
        writeStoredArray('alu:secrets', Array.from(next));
        playSfx(id === 'page' ? 'secret' : 'sparkle');
      }
      if (!payload.silent) {
        showToast(
          payload.title || (isNew ? 'A little secret found' : 'A little secret'),
          payload.message || DEFAULT_TOASTS[id] || 'A little secret, just for you.'
        );
      }
      return isNew;
    },
    [playSfx, showToast]
  );

  const visitSection = useCallback((id) => {
    setVisited((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      writeStoredArray('alu:visited', Array.from(next));
      return next;
    });
  }, []);

  const openSecretLetter = useCallback(() => {
    discover('page', { silent: true });
    setSecretLetterOpen(true);
  }, [discover]);

  const closeSecretLetter = useCallback(() => setSecretLetterOpen(false), []);

  const explorerReady = visited.size >= VISIT_THRESHOLD;
  const total = SECRET_IDS.length;

  const value = useMemo(
    () => ({
      found,
      foundCount: found.size,
      totalSecrets: total,
      discovered: (id) => found.has(id),
      discover,
      visited,
      visitSection,
      explorerReady,
      openSecretLetter,
      secretLetterOpen,
      closeSecretLetter,
      showToast,
    }),
    [
      found,
      total,
      discover,
      visited,
      visitSection,
      explorerReady,
      openSecretLetter,
      secretLetterOpen,
      closeSecretLetter,
      showToast,
    ]
  );

  return (
    <SecretContext.Provider value={value}>
      {children}
      <SecretLetterModal open={secretLetterOpen} onClose={closeSecretLetter} />

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[190] flex justify-center px-4 sm:bottom-8">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 24, scale: 0.95, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 14, scale: 0.96, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-w-[min(92vw,26rem)] items-start gap-3 rounded-2xl border border-gold/30 bg-[#130709]/92 px-4 py-3.5 text-ivory shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
            >
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold/12 text-gold">
                <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-serif text-[1.1rem] leading-tight text-gold-light">
                  {toast.title}
                </span>
                <span className="mt-1 block text-[0.78rem] leading-relaxed text-ivory/70">
                  {toast.message}
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SecretContext.Provider>
  );
}

export function useSecrets() {
  const ctx = useContext(SecretContext);
  if (!ctx) throw new Error('useSecrets must be used inside <SecretProvider>');
  return ctx;
}
