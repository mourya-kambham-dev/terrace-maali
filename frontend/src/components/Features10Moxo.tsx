import { type RefObject, useEffect, useRef, useState } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRevealButton } from "./motion";

// ============================================================================
// TYPES
// ============================================================================
export interface MoxoFeatureItem {
  key: string;
  day: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  actionLabel: string;
  onAction: () => void;
}

interface FeatureCardProps {
  item: MoxoFeatureItem;
  index: number;
  isLast?: boolean;
}

export interface Features10MoxoProps {
  badge?: string;
  heading?: string;
  items: MoxoFeatureItem[];
  sectionRef?: RefObject<HTMLElement | null>;
  className?: string;
}

// ============================================================================
// INLINE SUB-COMPONENT
// ============================================================================
function FeatureCard({ item, index, isLast }: FeatureCardProps) {
  const stepNum = String(index + 1).padStart(2, "0");

  return (
    <article className="group flex-shrink-0 w-[80vw] sm:w-[360px] lg:w-[400px] py-2 sm:py-3 flex flex-col relative">
      {/* Timeline Node + Horizontal Connector */}
      <div className="flex items-center gap-3 mb-3.5 sm:mb-4">
        <div className="inline-flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-mono text-[11px] font-bold flex items-center justify-center shadow-sm">
            {stepNum}
          </span>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-text-muted">
            {item.day}
          </span>
        </div>
        {!isLast && (
          <div
            aria-hidden="true"
            className="flex-1 h-[1.5px] bg-gradient-to-r from-primary/50 via-line to-line/40 rounded-full -mr-5 sm:-mr-7 lg:-mr-8"
          />
        )}
      </div>

      {/* Bright, Unobstructed Photo Frame */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/11] rounded-2xl overflow-hidden border border-line bg-raised mb-4 sm:mb-5 shadow-lg ring-1 ring-black/5 transition-all duration-500 group-hover:-translate-y-1 group-hover:shadow-xl">
        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>

      <div className="mt-auto flex flex-col items-start">
        <h3 className="font-title text-[20px] sm:text-[23px] font-bold text-main mb-1.5 sm:mb-2 leading-tight">
          {item.title}
        </h3>
        <p className="font-body text-[13px] sm:text-[14px] text-text-muted leading-[1.55] sm:leading-[1.6] mb-4 sm:mb-5">
          {item.description}
        </p>
        <ArrowRevealButton
          onClick={item.onAction}
          pillClassName="bg-btn-primary-bg text-btn-primary-text shadow-md"
          circleClassName="bg-btn-primary-bg text-btn-primary-text shadow-md"
        >
          {item.actionLabel}
        </ArrowRevealButton>
      </div>
    </article>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function Features10Moxo({
  badge = "Scroll ↓ to explore",
  heading = "From Day 1 soaking to your first harvest.",
  items,
  sectionRef,
  className,
}: Features10MoxoProps) {
  const internalRef = useRef<HTMLElement>(null);
  const containerRef = sectionRef ?? internalRef;
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [maxTranslate, setMaxTranslate] = useState(0);

  useEffect(() => {
    const updateMaxTranslate = () => {
      const stickyEl = stickyRef.current;
      const trackEl = trackRef.current;
      if (!stickyEl || !trackEl) return;
      const overflow = Math.max(0, trackEl.scrollWidth - stickyEl.clientWidth);
      setMaxTranslate(overflow);
    };

    updateMaxTranslate();
    const ro = new ResizeObserver(updateMaxTranslate);
    if (stickyRef.current) ro.observe(stickyRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", updateMaxTranslate);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateMaxTranslate);
    };
  }, [items.length]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [0, -maxTranslate]);

  return (
    <section
      ref={containerRef}
      aria-label={heading}
      className={
        "relative z-[25] w-full bg-page text-main border-t border-line " +
        (shouldReduceMotion ? "py-16 " : "h-[280vh] lg:h-[300vh] ") +
        (className || "")
      }
    >
      <div
        ref={stickyRef}
        className={
          shouldReduceMotion
            ? "max-w-6xl mx-auto px-5 sm:px-8 flex flex-col gap-10"
            : "sticky top-0 h-[100dvh] flex flex-col justify-center pt-10 pb-6 sm:pt-16 sm:pb-14 lg:pt-24 lg:pb-20 overflow-hidden"
        }
      >
        {/* Header Row */}
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-2 sm:pt-3 mb-5 sm:mb-8 lg:mb-12 flex flex-row items-center justify-between gap-4 z-10">
          <m.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-display text-[28px] sm:text-[42px] lg:text-[50px] font-extrabold text-main leading-[1.08] tracking-[-0.025em] text-balance max-w-3xl"
          >
            {heading}
          </m.h2>
          <m.span
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="shrink-0 self-center inline-flex items-center gap-1 whitespace-nowrap px-3 py-1 sm:px-4 sm:py-1.5 border border-line bg-surface/80 rounded-full font-mono text-[10px] sm:text-[12px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-text-muted"
          >
            {badge.includes("↓") ? (
              <>
                <span>{badge.split("↓")[0].trimEnd()}</span>
                <m.span
                  aria-hidden="true"
                  animate={shouldReduceMotion ? undefined : { y: [-1.5, 2.5, -1.5] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  className="inline-block"
                >
                  ↓
                </m.span>
                <span>{badge.split("↓")[1].trimStart()}</span>
              </>
            ) : (
              badge
            )}
          </m.span>
        </div>

        {/* Horizontal Scroll Track (Mobile + Desktop) / Reduced-Motion Grid */}
        {shouldReduceMotion ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, index) => (
              <FeatureCard
                key={item.key}
                item={item}
                index={index}
                isLast={index === items.length - 1}
              />
            ))}
          </div>
        ) : (
          <m.div
            ref={trackRef}
            style={{ x }}
            className="flex w-max gap-5 sm:gap-7 lg:gap-8 pl-[max(1.25rem,calc((100vw-72rem)/2+1.25rem))] sm:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] pr-5 sm:pr-8 will-change-transform"
          >
            {items.map((item, index) => (
              <FeatureCard
                key={item.key}
                item={item}
                index={index}
                isLast={index === items.length - 1}
              />
            ))}
          </m.div>
        )}
      </div>
    </section>
  );
}
