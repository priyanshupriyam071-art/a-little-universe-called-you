import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from '../../animations/variants.js';

/**
 * Soft blur-to-focus reveal used across the site.
 */
export function Reveal({
  children,
  as = 'div',
  className = '',
  delay = 0,
  y = 30,
  blur = true,
  duration = 0.9,
  once = true,
  amount = 0.2,
  ...rest
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] || motion.div;
  const hidden = reduce
    ? { opacity: 0 }
    : { opacity: 0, y, filter: blur ? 'blur(10px)' : 'blur(0px)' };
  const shown = reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' };

  return (
    <MotionTag
      className={className}
      initial={hidden}
      whileInView={shown}
      viewport={{ once, amount }}
      transition={{ duration: reduce ? 0.25 : duration, delay: reduce ? 0 : delay, ease: EASE }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Staggered word-by-word blur reveal. Give it plain text.
 */
export function WordReveal({
  text,
  as = 'p',
  className = '',
  delay = 0,
  stagger = 0.045,
  duration = 0.72,
  once = true,
  amount = 0.25,
  ...rest
}) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as] || motion.p;
  const words = String(text).split(/\s+/).filter(Boolean);

  if (reduce) {
    return (
      <MotionTag
        className={className}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once, amount }}
        transition={{ duration: 0.25 }}
        {...rest}
      >
        {text}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      transition={{ staggerChildren: stagger, delayChildren: delay }}
      {...rest}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block will-change-transform"
          style={{ marginRight: '0.24em' }}
          variants={{
            hidden: { opacity: 0, y: '0.55em', filter: 'blur(8px)' },
            show: {
              opacity: 1,
              y: 0,
              filter: 'blur(0px)',
              transition: { duration, ease: EASE },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </MotionTag>
  );
}

export default Reveal;
