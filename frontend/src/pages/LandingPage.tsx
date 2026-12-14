import { AnimatePresence, m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { BrandLogoMark } from '../components/BrandMark';
import { MaterialIcon } from '../components/MaterialIcon';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';
import { CURRENCY_CONFIGS, CURRENCY_ORDER } from '../utils/currency';

const COVER_HERO_IMAGE =
  'https://images.unsplash.com/photo-1774979163719-26b41c6c8c05?auto=format&fit=crop&w=1800&q=80';
const SOIL_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1708223578831-5c737a3074ab?auto=format&fit=crop&w=1400&q=80';
const SAFETY_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1780842818389-8f334a6b239d?auto=format&fit=crop&w=1400&q=80';
const SPECS_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1793622323324-d2003c70df1f?auto=format&fit=crop&w=1400&q=80';
const CARE_FINALE_IMAGE =
  'https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?auto=format&fit=crop&w=1800&q=80';

interface LandingPageProps {
  onOpenPlanner: () => void;
  onBrowseBasics: () => void;
  onOpenCare?: () => void;
}

const SAMPLE_MODES = {
  scratch: {
    pots: '3 Grow Bags (15×15, 12×12, 9×9)',
    baseBudget: 1450,
    savings: 'Saves ~30%',
    soilBreakdown: [
      { label: 'Garden Soil', share: '40%', weight: '18 kg', colorClass: 'bg-primary' },
      { label: 'Low-EC Cocopeat', share: '30%', weight: '5 kg', colorClass: 'bg-tertiary' },
      { label: 'Vermicompost', share: '30%', weight: '6 kg', colorClass: 'bg-secondary' },
    ],
    weight: '~44 kg',
  },
  existing: {
    pots: '3 Existing Pots (soil only)',
    baseBudget: 890,
    savings: 'Saves ~30%',
    soilBreakdown: [
      { label: 'Garden Soil', share: '40%', weight: '18 kg', colorClass: 'bg-primary' },
      { label: 'Low-EC Cocopeat', share: '30%', weight: '5 kg', colorClass: 'bg-tertiary' },
      { label: 'Vermicompost', share: '30%', weight: '6 kg', colorClass: 'bg-secondary' },
    ],
    weight: '~44 kg',
  },
} as const;

const NURSERY_SPECS = [
  {
    code: '260+ GSM',
    title: 'UV-Stabilized HDPE Grow Bags',
    detail: '3–5 year rooftop sun life without splitting, sized per plant root depth (9×9 to 18×18).',
  },
  {
    code: 'Low-EC',
    title: 'Washed Cocopeat Blocks',
    detail: '5 kg dry block expands to ~60 L of fluffy aeration medium—preventing summer bricking.',
  },
  {
    code: 'Risers',
    title: 'Parapet & Drain-Cell Spacing',
    detail: 'Keeps pots elevated off the waterproof screed so excess water drains cleanly without damp patches.',
  },
] as const;

const CARE_MILESTONES = [
  {
    day: 'Day 01',
    title: 'Soak cocopeat & verify drainage holes',
    detail: 'Buffer salts out of compressed cocopeat and confirm side-bottom outflow on every bag.',
  },
  {
    day: 'Day 03',
    title: 'Damp-tissue germination & shade prep',
    detail: 'Pre-test seed viability and acclimatize nursery saplings before full terrace sun.',
  },
  {
    day: 'Day 14',
    title: 'First vermicompost top-dress & knuckle check',
    detail: 'Test moisture below the top inch before watering—never water on a blind calendar.',
  },
  {
    day: 'Day 30+',
    title: '5-second diagnosis when leaves curl or yellow',
    detail: 'Use Mid-Garden Care & Fix for exact 48-hour recovery steps before spraying anything.',
  },
] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export function LandingPage({ onOpenPlanner, onBrowseBasics, onOpenCare }: LandingPageProps) {
  const { t } = useLang();
  const { currency, setCurrency, formatWhole } = useCurrency();
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktopViewport();
  const [sampleMode, setSampleMode] = useState<'scratch' | 'existing'>('scratch');
  const activeSample = SAMPLE_MODES[sampleMode];

  const heroSectionRef = useRef<HTMLElement>(null);
  const soilPhotoRef = useRef<HTMLDivElement>(null);
  const safetySectionRef = useRef<HTMLElement>(null);
  const safetyPhotoRef = useRef<HTMLDivElement>(null);
  const careSectionRef = useRef<HTMLElement>(null);

  // Page 1 (Desktop · Lassie): Scroll-linked shrinking hero stage
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroScaleRaw = useTransform(heroScroll, [0, 1], [1, 0.92]);
  const heroRadiusRaw = useTransform(heroScroll, [0, 0.85], [0, 28]);
  const heroYRaw = useTransform(heroScroll, [0, 1], [0, 24]);
  const heroScale = useSpring(heroScaleRaw, { stiffness: 180, damping: 28, restDelta: 0.001 });

  // Page 2 (Desktop · CoMinVi | Mobile · ICOMAT wipe): Scroll-linked frame reveal
  const { scrollYProgress: soilScroll } = useScroll({
    target: soilPhotoRef,
    offset: ['start 95%', 'center 60%'],
  });
  const soilFrameClip = useTransform(
    soilScroll,
    [0, 1],
    ['inset(14% 14% 14% 14% round 28px)', 'inset(0% 0% 0% 0% round 16px)']
  );
  const soilMobileClip = useTransform(
    soilScroll,
    [0, 1],
    ['inset(28% 0% 0% 0% round 16px)', 'inset(0% 0% 0% 0% round 16px)']
  );
  const soilInnerScale = useTransform(soilScroll, [0, 1], [1.14, 1]);

  // Page 3 (Desktop · Orchid | Mobile · United Carriers circle): Scroll-linked visual reveal
  const { scrollYProgress: safetyScroll } = useScroll({
    target: safetySectionRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: safetyRevealScroll } = useScroll({
    target: safetyPhotoRef,
    offset: ['start 95%', 'center 60%'],
  });
  const safetyMobileCircleClip = useTransform(
    safetyRevealScroll,
    [0, 1],
    ['circle(22% at 50% 50%)', 'circle(95% at 50% 50%)']
  );
  const specsParallaxY = useTransform(safetyScroll, [0, 1], [24, -24]);

  // Page 4 (Desktop · United Carriers | Mobile · Subtle Drift): Radial aperture & backdrop parallax
  const { scrollYProgress: careScroll } = useScroll({
    target: careSectionRef,
    offset: ['start end', 'center center'],
  });
  const careCircleClip = useTransform(
    careScroll,
    [0.08, 0.95],
    ['circle(18% at 72% 48%)', 'circle(140% at 72% 48%)']
  );
  const careMobileParallaxY = useTransform(careScroll, [0, 1], [-18, 18]);

  const scrollToDetails = () => {
    document.getElementById('landing-details')?.scrollIntoView({ behavior: 'smooth' });
  };

  const revealProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 22 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.1 },
        transition: { duration: 0.55, ease: EASE_OUT },
      };

  const enableDesktopScroll = isDesktop && !shouldReduceMotion;
  const brandLetters = Array.from(t.appName);

  return (
    <div className="step-enter w-full bg-page">
      {/* ===================================================================
          PAGE 1 · Opening Full-Bleed Cover
          Desktop: Telha Clarke letter curtain + Lassie scroll-shrink
          Mobile:  ICOMAT vertical bloom + Better Off masked headline rise
      =================================================================== */}
      <section
        ref={heroSectionRef}
        className="relative w-full bg-[#0A1615] overflow-hidden"
      >
        <m.div
          style={
            enableDesktopScroll
              ? {
                  scale: heroScale,
                  borderRadius: heroRadiusRaw,
                  y: heroYRaw,
                }
              : undefined
          }
          className="relative overflow-hidden min-h-[100dvh] w-full flex flex-col justify-center origin-center"
        >
          <m.img
            src={COVER_HERO_IMAGE}
            alt="Potted plants on a sunlit rooftop terrace"
            loading="eager"
            initial={shouldReduceMotion ? false : { scale: 1.08, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/50 to-black/85"
            aria-hidden="true"
          />

          {/* Center Content: Hero Logo + Copy */}
          <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 py-12 flex flex-col items-center lg:items-start text-center lg:text-left gap-6">
            {/* DESKTOP (>= 1024px): Telha Clarke Letter Curtain & Hairline Reveal */}
            <div className="hidden lg:flex items-center gap-5">
              <m.div
                initial={shouldReduceMotion ? false : { opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="p-1.5 rounded-2xl bg-surface shadow-lg border border-white/25"
              >
                <BrandLogoMark size="md" />
              </m.div>

              <m.span
                initial={shouldReduceMotion ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.35, delay: 0.14, ease: EASE_OUT }}
                style={{ transformOrigin: 'top center' }}
                className="w-[1.5px] h-14 bg-white/45"
                aria-hidden="true"
              />

              <div className="flex flex-col">
                <span
                  aria-label={t.appName}
                  className="font-display text-[32px] font-extrabold tracking-tight text-white leading-none inline-flex overflow-hidden pb-1.5 -mb-1.5"
                >
                  {brandLetters.map((char, idx) => (
                    <m.span
                      key={`${char}-${idx}`}
                      aria-hidden="true"
                      initial={shouldReduceMotion ? false : { y: '105%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{
                        duration: 0.42,
                        delay: 0.16 + idx * 0.02,
                        ease: EASE_OUT,
                      }}
                      className="inline-block"
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </m.span>
                  ))}
                </span>
                <m.span
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.36, delay: 0.32, ease: EASE_OUT }}
                  className="font-label text-[13px] tracking-[0.14em] uppercase text-white/80 mt-1.5"
                >
                  {t.workspace.heroEyebrow}
                </m.span>
              </div>
            </div>

            {/* MOBILE (< 1024px): ICOMAT Vertical Bloom & Minimal Swipe */}
            <div className="flex lg:hidden flex-col items-center gap-3">
              <m.div
                initial={
                  shouldReduceMotion
                    ? false
                    : { clipPath: 'inset(100% 0 0 0 round 18px)', scale: 0.86, opacity: 0.4 }
                }
                animate={{ clipPath: 'inset(0% 0 0 0 round 18px)', scale: 1, opacity: 1 }}
                transition={{ duration: 0.42, ease: EASE_OUT }}
                className="confirm-pulse p-1.5 rounded-2xl bg-surface shadow-lg border border-white/25"
              >
                <BrandLogoMark size="md" />
              </m.div>

              <m.div
                initial={
                  shouldReduceMotion
                    ? false
                    : { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 }
                }
                animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
                transition={{ duration: 0.38, delay: 0.14, ease: EASE_OUT }}
                className="flex flex-col items-center"
              >
                <span className="font-display text-[26px] font-extrabold tracking-tight text-white leading-none">
                  {t.appName}
                </span>
                <span className="font-label text-[12px] tracking-[0.12em] uppercase text-white/80 mt-1">
                  {t.workspace.heroEyebrow}
                </span>
              </m.div>
            </div>

            {/* Hero Text over Cover (Masked Typography Rise) */}
            <div className="overflow-hidden pb-2 -mb-2">
              <m.h1
                initial={
                  shouldReduceMotion
                    ? false
                    : isDesktop
                      ? { opacity: 0, y: 24 }
                      : { opacity: 0, clipPath: 'inset(100% 0 0 0)', y: 18 }
                }
                animate={{ opacity: 1, clipPath: 'inset(0% 0 0 0)', y: 0 }}
                transition={{ duration: 0.48, delay: 0.28, ease: EASE_OUT }}
                className="font-display text-[32px] sm:text-[42px] lg:text-[54px] leading-[1.12] tracking-[-0.025em] font-extrabold text-white text-balance max-w-3xl pb-2 -mb-2"
              >
                {t.landing.headline}
              </m.h1>
            </div>

            <m.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.34, ease: EASE_OUT }}
              className="font-body text-[16px] sm:text-[18px] leading-[1.55] text-white/85 max-w-xl text-pretty"
            >
              {t.landing.subheadline}
            </m.p>

            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.4, ease: EASE_OUT }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1 w-full sm:w-auto"
            >
              <button
                type="button"
                onClick={onOpenPlanner}
                className="group w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg shadow-xl inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>{t.landing.openPlannerCta.replace(/\s*→$/, '')}</span>
                <MaterialIcon
                  name="arrow_forward"
                  size={18}
                  weight={600}
                  className="transition-transform duration-150 group-hover:translate-x-1"
                />
              </button>

              {onOpenCare ? (
                <button
                  type="button"
                  onClick={onOpenCare}
                  className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-white/15 backdrop-blur-sm border border-white/30 text-white font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-white/25 transition-colors"
                >
                  <MaterialIcon name="healing" size={18} />
                  <span>{t.landing.openCareCta}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={scrollToDetails}
                  className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-white/15 backdrop-blur-sm border border-white/30 text-white font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-white/25 transition-colors"
                >
                  <span>See How It Works</span>
                  <MaterialIcon name="arrow_downward" size={17} weight={600} />
                </button>
              )}
            </m.div>
          </div>
        </m.div>
      </section>

      {/* ===================================================================
          PAGE 2 · 40-30-30 Soil Science & Transparent Nursery Budget
          Desktop: CoMinVi expanding frame reveal on scroll
          Mobile:  ICOMAT bottom-to-top crisp mask wipe
      =================================================================== */}
      <section
        id="landing-details"
        className="scroll-mt-14 min-h-[90dvh] w-full bg-page text-main border-t border-line/60 flex items-center"
      >
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Visual Column */}
            <div ref={soilPhotoRef} className="lg:col-span-6 order-2 lg:order-1">
              <m.div
                style={
                  shouldReduceMotion
                    ? undefined
                    : { clipPath: isDesktop ? soilFrameClip : soilMobileClip }
                }
                className="relative overflow-hidden rounded-2xl aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/4.3] shadow-2xl border border-line/70"
              >
                <m.img
                  src={SOIL_CHAPTER_IMAGE}
                  alt="Sunlit urban terrace container vegetable garden with potted plants"
                  loading="eager"
                  style={enableDesktopScroll ? { scale: soilInnerScale } : undefined}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/75">
                      Sample 3-Pot Terrace
                    </span>
                    <p className="font-title text-[18px] sm:text-[20px] font-bold text-white leading-snug mt-0.5">
                      Tomato, Green Chilli &amp; Coriander
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white font-mono text-[12px] shrink-0">
                    40 · 30 · 30
                  </span>
                </div>
              </m.div>
            </div>

            {/* Editorial Copy & Clean Hairline Breakdown */}
            <m.div {...revealProps} className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-7">
              <header className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[12px] tracking-[0.18em] uppercase text-accent-text font-semibold">
                    01 · Lightweight Soil Math
                  </span>
                  <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>

                <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[44px] leading-[1.1] tracking-[-0.025em] font-extrabold text-main text-balance">
                  Know every kilo and cost before you visit a nursery.
                </h2>

                <p className="font-body text-[16px] sm:text-[17px] leading-[1.6] text-text-muted text-pretty">
                  Heavy red earth turns into concrete under summer sun and waterlogs your terrace slab. We balance garden soil, cocopeat, and compost to your exact pot sizes.
                </p>
              </header>

              {/* Minimal Mode Switcher */}
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="group"
                    aria-label="Sample plan mode"
                    className="inline-grid grid-cols-2 p-1 rounded-xl bg-surface/80 border border-line"
                  >
                    <button
                      type="button"
                      onClick={() => setSampleMode('scratch')}
                      className={`min-h-[38px] px-4 py-1.5 rounded-lg font-label text-[13px] transition-colors ${
                        sampleMode === 'scratch'
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'text-text-muted hover:text-main'
                      }`}
                    >
                      {t.workspace.modeScratchShort}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSampleMode('existing')}
                      className={`min-h-[38px] px-4 py-1.5 rounded-lg font-label text-[13px] transition-colors ${
                        sampleMode === 'existing'
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'text-text-muted hover:text-main'
                      }`}
                    >
                      {t.workspace.modeExistingShort}
                    </button>
                  </div>

                  <AnimatePresence mode="wait" initial={false}>
                    <m.span
                      key={sampleMode}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-savings-bg text-savings-text font-label text-[12px] tabular-nums"
                    >
                      <MaterialIcon name="sell" size={14} filled />
                      <span>{activeSample.savings} vs pre-mixed kits</span>
                    </m.span>
                  </AnimatePresence>
                </div>

                {/* Hairline Metric Rows (Editorial rather than Boxed Cards) */}
                <div className="border-y border-line divide-y divide-line">
                  <div className="py-4 flex items-baseline justify-between gap-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-label text-[12px] tracking-[0.12em] uppercase text-text-muted">
                          {t.landing.sampleBudgetLabel}
                        </span>
                        <div
                          role="radiogroup"
                          aria-label="Currency"
                          className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-surface/80 border border-line"
                        >
                          {CURRENCY_ORDER.map((code) => {
                            const cfg = CURRENCY_CONFIGS[code];
                            const active = currency === code;
                            return (
                              <button
                                key={code}
                                type="button"
                                role="radio"
                                aria-checked={active}
                                onClick={() => setCurrency(code)}
                                className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors ${
                                  active
                                    ? 'bg-primary text-on-primary font-semibold'
                                    : 'text-text-muted hover:text-main'
                                }`}
                              >
                                {cfg.symbol}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="font-body text-[14px] text-text-muted">
                        {activeSample.pots}
                      </div>
                    </div>

                    <AnimatePresence mode="wait" initial={false}>
                      <m.div
                        key={`${sampleMode}-${currency}`}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="font-display text-[32px] sm:text-[38px] font-extrabold text-main tabular-nums leading-none shrink-0"
                      >
                        {formatWhole(activeSample.baseBudget)}
                      </m.div>
                    </AnimatePresence>
                  </div>

                  <div className="py-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[12px] tracking-[0.12em] uppercase text-text-muted">
                        40-30-30 Mix Breakdown
                      </span>
                      <span className="font-mono text-[12px] text-accent-text">
                        29 kg dry blend
                      </span>
                    </div>

                    <div
                      className="w-full h-2.5 rounded-full overflow-hidden flex border border-line/80"
                      aria-hidden="true"
                    >
                      <div className="h-full bg-primary" style={{ width: '40%' }} />
                      <div className="h-full bg-tertiary" style={{ width: '30%' }} />
                      <div className="h-full bg-secondary" style={{ width: '30%' }} />
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-1">
                      {activeSample.soilBreakdown.map((part) => (
                        <div key={part.label} className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${part.colorClass}`}
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[13px] font-semibold text-main tabular-nums">
                              {part.weight}
                            </span>
                          </div>
                          <span className="font-body text-[12px] text-text-muted mt-0.5">
                            {part.share} {part.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </m.div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PAGE 3 · Roof Wet-Load Safety & Anti-Scam Nursery Specs
          Desktop: Better Off masked bold typography + Orchid abstract shape
          Mobile:  United Carriers circular reveal on rooftop frame
      =================================================================== */}
      <section
        ref={safetySectionRef}
        className="relative min-h-[95dvh] w-full bg-[#0A1615] text-[#F5EFE4] border-t border-white/10 overflow-hidden flex items-center"
      >
        {/* Orchid-inspired organic SVG clipPath definition for Desktop */}
        <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
          <defs>
            <clipPath id="terrace-orchid-clip" clipPathUnits="objectBoundingBox">
              <path d="M 0,0.22 C 0,0.04 0.18,0 0.52,0 C 0.88,0 1,0.1 1,0.28 L 1,0.84 C 1,0.96 0.88,1 0.65,1 L 0.14,1 C 0.03,1 0,0.95 0,0.86 Z" />
            </clipPath>
          </defs>
        </svg>

        {/* Subtle Architectural Background Glow */}
        <div
          className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-primary/15 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 lg:py-28 flex flex-col gap-12 lg:gap-16">
          {/* Chapter Eyebrow + Headline + Heroic Wet-Load Stat */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-10 border-b border-white/15">
            <m.div {...revealProps} className="lg:col-span-7 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] tracking-[0.18em] uppercase text-[#76B5B0]">
                  02 · Structural &amp; Buying Clarity
                </span>
                <span className="h-px flex-1 bg-white/15" aria-hidden="true" />
              </div>

              <div className="overflow-hidden pb-2 -mb-2">
                <m.h2
                  initial={shouldReduceMotion ? false : { y: '100%', opacity: 0.2 }}
                  whileInView={{ y: '0%', opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                  className="font-display text-[30px] sm:text-[38px] lg:text-[44px] leading-[1.12] tracking-[-0.025em] font-extrabold text-white text-balance pb-1 -mb-1"
                >
                  Engineered for your roof slab. Built to stop nursery guesswork.
                </m.h2>
              </div>

              <p className="font-body text-[16px] sm:text-[17px] leading-[1.6] text-white/75 max-w-2xl text-pretty">
                Soil weight doubles after heavy rain. We calculate saturated pot load before you plant—and give you exact specs so you never buy thin bags or salty cocopeat.
              </p>
            </m.div>

            <m.div
              {...revealProps}
              className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-10 flex flex-col gap-2"
            >
              <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/60">
                3-Pot Saturated Wet Load
              </span>
              <div className="overflow-hidden flex items-baseline gap-3 pb-2.5 -mb-2.5">
                <m.span
                  initial={shouldReduceMotion ? false : { y: '100%', opacity: 0 }}
                  whileInView={{ y: '0%', opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
                  className="font-display text-[48px] sm:text-[56px] font-extrabold text-white leading-none tabular-nums inline-block pb-2 -mb-2"
                >
                  {activeSample.weight}
                </m.span>
                <span className="px-2.5 py-1 rounded-full bg-[#76B5B0]/20 border border-[#76B5B0]/40 text-[#A7D2CE] font-label text-[12px]">
                  Slab Safe
                </span>
              </div>
              <p className="font-body text-[13px] text-white/65">
                Includes full water retention + parapet beam placement guidance.
              </p>
            </m.div>
          </div>

          {/* Dual Photo Framing + Anti-Scam Specs List */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Architectural Specs Hairline List */}
            <m.div {...revealProps} className="lg:col-span-6 flex flex-col">
              <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/55 mb-4">
                Anti-Scam Nursery Checklist
              </div>

              <div className="divide-y divide-white/15 border-y border-white/15">
                {NURSERY_SPECS.map((spec) => (
                  <div key={spec.code} className="py-5 flex items-start gap-5">
                    <span className="shrink-0 w-24 font-mono text-[13px] font-semibold text-[#EDAE1C] pt-0.5 tabular-nums">
                      {spec.code}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-title text-[17px] font-bold text-white leading-snug">
                        {spec.title}
                      </h3>
                      <p className="font-body text-[14px] text-white/70 leading-relaxed mt-1">
                        {spec.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </m.div>

            {/* Right: Orchid Organic Shape (Desktop) / United Carriers Circle Reveal (Mobile) */}
            <div ref={safetyPhotoRef} className="lg:col-span-6 grid grid-cols-12 gap-4 items-end">
              <m.div
                style={
                  isDesktop
                    ? { clipPath: 'url(#terrace-orchid-clip)' }
                    : shouldReduceMotion
                      ? undefined
                      : { clipPath: safetyMobileCircleClip }
                }
                className="col-span-7 overflow-hidden rounded-2xl lg:rounded-none aspect-[3/4] shadow-2xl"
              >
                <img
                  src={SAFETY_CHAPTER_IMAGE}
                  alt="Rooftop terrace garden with container pots arranged safely along the slab"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </m.div>

              <m.div
                style={enableDesktopScroll ? { y: specsParallaxY } : undefined}
                className="col-span-5 flex flex-col gap-4"
              >
                <div className="overflow-hidden rounded-2xl aspect-[4/5] border border-white/15 shadow-xl">
                  <img
                    src={SPECS_CHAPTER_IMAGE}
                    alt="Plant nursery potting soil and garden supplies ready for planting"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-xl bg-white/5 backdrop-blur-sm border border-white/15 p-3.5">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#76B5B0]">
                    Export Ready
                  </span>
                  <p className="font-body text-[13px] text-white/80 leading-snug mt-1">
                    Send your exact shopping list straight to WhatsApp or PDF.
                  </p>
                </div>
              </m.div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PAGE 4 · Day 1–30 Guided Care & Full-Bleed Closing Invitation
          Desktop: United Carriers wide circular aperture reveal on scroll
          Mobile:  Subtle backdrop parallax + crisp single-beat settle
      =================================================================== */}
      <section
        ref={careSectionRef}
        className="relative overflow-hidden min-h-[95dvh] w-full bg-[#0A1615] flex flex-col justify-between"
      >
        <m.div
          style={enableDesktopScroll ? { clipPath: careCircleClip } : undefined}
          className="absolute inset-0 overflow-hidden"
        >
          <m.img
            src={CARE_FINALE_IMAGE}
            alt="Watering and tending potted terrace garden plants"
            loading="eager"
            style={
              !isDesktop && !shouldReduceMotion
                ? { y: careMobileParallaxY, scale: 1.08 }
                : undefined
            }
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#0E1B1A]/90 via-black/70 to-black/90"
            aria-hidden="true"
          />
        </m.div>

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-12 flex-1 flex flex-col justify-center gap-10 lg:gap-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Editorial Finale Copy & CTAs (immediately interactive) */}
            <m.div {...revealProps} className="lg:col-span-6 flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] tracking-[0.18em] uppercase text-white/75">
                  03 · Beyond Setup
                </span>
                <span className="h-px flex-1 bg-white/25" aria-hidden="true" />
              </div>

              <h2 className="font-display text-[32px] sm:text-[40px] lg:text-[48px] leading-[1.08] tracking-[-0.025em] font-extrabold text-white text-balance">
                Guided from Day 1 soaking to your first harvest.
              </h2>

              <p className="font-body text-[16px] sm:text-[18px] leading-[1.55] text-white/80 max-w-xl text-pretty">
                Unlock your plant-specific Day 1–30 checklist, 5-Min Basics deck, and instant Mid-Garden Care &amp; Fix troubleshooter.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenPlanner}
                  className="group w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg shadow-xl inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>{t.landing.openPlannerCta.replace(/\s*→$/, '')}</span>
                  <MaterialIcon
                    name="arrow_forward"
                    size={18}
                    weight={600}
                    className="transition-transform duration-150 group-hover:translate-x-1"
                  />
                </button>

                <button
                  type="button"
                  onClick={onBrowseBasics}
                  className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-white/15 backdrop-blur-sm border border-white/30 text-white font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-white/25 transition-colors"
                >
                  <MaterialIcon name="menu_book" size={18} />
                  <span>{t.landing.browseBasicsCta}</span>
                </button>
              </div>

              <p className="font-mono text-[12px] text-white/60 tracking-wide">
                {t.landing.ctaMicrocopy}
              </p>
            </m.div>

            {/* Right: Frosted Glass Day 1–30 Milestones (Unified Group Arrival) */}
            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT }}
              className="lg:col-span-6 flex flex-col gap-3"
            >
              {CARE_MILESTONES.map((item) => (
                <div
                  key={item.day}
                  className="rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5 flex items-start gap-4"
                >
                  <span className="shrink-0 font-mono text-[12px] font-semibold px-2.5 py-1 rounded-md bg-white/15 text-white tabular-nums">
                    {item.day}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-title text-[16px] font-bold text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="font-body text-[13px] text-white/75 leading-relaxed mt-1">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </m.div>
          </div>
        </div>

        {/* Minimal Architectural Footer */}
        <footer className="relative z-10 w-full border-t border-white/15">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-white/70">
            <div className="flex items-center gap-2.5">
              <BrandLogoMark size="sm" />
              <span className="font-display text-[16px] font-bold text-white">
                {t.appName}
              </span>
              <span className="hidden sm:inline text-white/35">·</span>
              <span className="hidden sm:inline font-body text-[13px]">
                {t.landing.eyebrow}
              </span>
            </div>

            <div className="flex items-center gap-5 font-label text-[13px]">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="hover:text-white transition-colors"
              >
                {t.nav.planner}
              </button>
              <button
                type="button"
                onClick={onBrowseBasics}
                className="hover:text-white transition-colors"
              >
                {t.nav.basics}
              </button>
              {onOpenCare && (
                <button
                  type="button"
                  onClick={onOpenCare}
                  className="hover:text-white transition-colors"
                >
                  {t.nav.care}
                </button>
              )}
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
}
