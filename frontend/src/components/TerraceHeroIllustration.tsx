import { AnimatePresence, m } from 'framer-motion';

const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1708223578831-5c737a3074ab?auto=format&fit=crop&w=1000&q=80';

export function TerraceHeroIllustration({
  className = '',
  src = DEFAULT_HERO_IMAGE,
  alt = 'Sunlit urban terrace container vegetable garden with potted plants',
  badgeText = '40-30-30 Mix · Terrace Ready',
  compact = false,
}: {
  className?: string;
  src?: string;
  alt?: string;
  badgeText?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-line bg-raised ${
        compact ? 'aspect-[16/9]' : 'aspect-[16/9] lg:aspect-[16/10]'
      } ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.img
          key={src}
          src={src}
          alt={alt}
          loading="eager"
          initial={{ opacity: 0.45, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.45 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full object-cover block"
        />
      </AnimatePresence>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3"
        aria-hidden="true"
      >
        <span className="px-3 py-1 rounded-full bg-surface text-text-primary font-label text-[12px] font-semibold border border-border shadow-md">
          {badgeText}
        </span>
      </div>
    </div>
  );
}
