import { useEffect, useMemo, useState } from 'react';
import personalData from '../data/personalData.js';
import { getBirthdayStatus, nextLocalMidnight } from '../lib/birthday.js';

/**
 * Live, timezone-aware birthday mode + countdown.
 *
 * Ticks every `intervalMs`, and always fires right after local midnight in the
 * birthday timezone — so the countdown rolls over to "Today is officially your
 * day" at exactly 12:00 AM, even in components that only poll once a minute.
 */
export function useBirthdayStatus(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!intervalMs) return undefined;
    let boundaryTimer = 0;

    const armMidnight = () => {
      const current = new Date();
      const target = nextLocalMidnight(current, personalData.timezone);

      const fire = () => {
        const woke = new Date();
        const remaining = target.getTime() - woke.getTime();
        if (remaining >= 0) {
          // Woke a hair early — wait out the last few milliseconds.
          boundaryTimer = window.setTimeout(fire, remaining + 20);
          return;
        }
        setNow(woke);
        armMidnight();
      };

      boundaryTimer = window.setTimeout(
        fire,
        Math.max(0, target.getTime() - current.getTime()) + 20
      );
    };

    const refresh = () => {
      if (!document.hidden) setNow(new Date());
    };

    const intervalId = window.setInterval(() => setNow(new Date()), intervalMs);
    armMidnight();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(boundaryTimer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [intervalMs]);

  return useMemo(() => getBirthdayStatus(now, personalData), [now]);
}

export default useBirthdayStatus;
