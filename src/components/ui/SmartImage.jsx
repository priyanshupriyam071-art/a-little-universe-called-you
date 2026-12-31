import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';

/**
 * Image with a graceful, on-brand fallback if a file is ever missing.
 * `priority` switches to eager loading + high fetch priority for the hero.
 */
export default function SmartImage({
  src,
  alt = '',
  className = '',
  style,
  priority = false,
  imgRef,
  ...rest
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || 'A memory is waiting here'}
        className={`${className} grid place-items-center bg-[radial-gradient(circle_at_35%_30%,rgba(101,13,27,0.75),#120609_62%,#070405)]`}
        style={style}
      >
        <span className="flex flex-col items-center gap-2 text-gold/55">
          <Heart size={26} strokeWidth={1.2} aria-hidden="true" />
          <span className="px-4 text-center font-serif text-base italic text-ivory/55">
            A memory is waiting here
          </span>
        </span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
      style={style}
      {...rest}
    />
  );
}
