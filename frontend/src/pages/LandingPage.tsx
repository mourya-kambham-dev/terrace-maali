import { AnimatePresence, m, PanInfo, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { BrandLogoMark } from '../components/BrandMark';
import { MaterialIcon } from '../components/MaterialIcon';
import { TerraceHeroIllustration } from '../components/TerraceHeroIllustration';
import { useLang } from '../context/LangContext';

const COVER_HERO_IMAGE =
  'https://images.unsplash.com/photo-1774979163719-26b41c6c8c05?auto=format&fit=crop&w=1800&q=80';

interface LandingPageProps {
  onOpenPlanner: () => void;
  onBrowseBasics: () => void;
}

const SAMPLE_MODES = {
  scratch: {
    pots: '3 Grow Bags (15×15, 12×12, 9×9)',
    budget: '₹1,450',
    savings: 'Saves ~₹350',
    soil: '18 kg Soil · 5 kg Cocopeat · 6 kg Compost',
    weight: '~44 kg wet load',
  },
  existing: {
    pots: '3 Existing Pots (soil only)',
    budget: '₹890',
    savings: 'Saves ~₹240',
    soil: '18 kg Soil · 5 kg Cocopeat · 6 kg Compost',
    weight: '~44 kg wet load',
  },
} as const;

type FeatureSlideId = 'budget' | 'safety' | 'specs' | 'checklist';

const SLIDE_DURATION_MS = 4500;

const FEATURE_SLIDES: {
  id: FeatureSlideId;
  step: string;
  label: string;
  iconName: string;
  storyTitle: string;
  storyDesc: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  badgeText: string;
}[] = [
  {
    id: 'budget',
    step: '01',
    label: 'Budget',
    iconName: 'eco',
    storyTitle: '40-30-30 Lightweight Soil Mix',
    storyDesc: 'Exact kg of garden soil, cocopeat & compost — never heavy red earth.',
    title: 'Exact 40-30-30 Mix & Cost',
    subtitle: 'Instant kg breakdown and tier comparison before visiting a nursery.',
    imageSrc:
      'https://images.unsplash.com/photo-1708223578831-5c737a3074ab?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Sunlit urban terrace container vegetable garden with potted plants',
    badgeText: '40-30-30 Mix · Terrace Ready',
  },
  {
    id: 'safety',
    step: '02',
    label: 'Safety',
    iconName: 'scale',
    storyTitle: 'RCC Slab Wet-Load Check',
    storyDesc: 'Calculates saturated water weight (~44 kg for 3 pots) to protect your roof.',
    title: 'RCC Wet-Load Check',
    subtitle: 'Calculates saturated pot weight so your terrace slab stays within safe limits.',
    imageSrc:
      'https://images.unsplash.com/photo-1780842818389-8f334a6b239d?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Rooftop terrace garden with container pots arranged safely along the slab',
    badgeText: 'RCC Slab Safe · ~44 kg Load',
  },
  {
    id: 'specs',
    step: '03',
    label: 'Specs',
    iconName: 'verified_user',
    storyTitle: 'Anti-Scam Nursery Specs',
    storyDesc: '260+ GSM UV-stabilized bags & low-EC cocopeat specs so you never overpay.',
    title: 'Anti-Scam Nursery Specs',
    subtitle: 'Exact UV-stabilized GSM bag sizes and low-EC cocopeat specs.',
    imageSrc:
      'https://images.unsplash.com/photo-1793622323324-d2003c70df1f?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Plant nursery potting soil and garden supplies ready for planting',
    badgeText: '260+ GSM · Low-EC Specs',
  },
  {
    id: 'checklist',
    step: '04',
    label: '30-Day',
    iconName: 'checklist',
    storyTitle: 'Day 1–30 Care & Guides',
    storyDesc: 'Plant-specific daily checklist and 5-Min Basics unlocked when you sign in.',
    title: 'Day 1–30 Care & Guides',
    subtitle: 'Plant-specific daily reminders plus 5-Min Basics when you sign in.',
    imageSrc:
      'https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?auto=format&fit=crop&w=1000&q=80',
    imageAlt: 'Watering and tending potted terrace garden plants',
    badgeText: 'Day 1–30 Guided Care',
  },
];

export function LandingPage({ onOpenPlanner, onBrowseBasics }: LandingPageProps) {
  const { t } = useLang();
  const shouldReduceMotion = useReducedMotion();
  const [sampleMode, setSampleMode] = useState<'scratch' | 'existing'>('scratch');
  const [activeSlide, setActiveSlide] = useState<FeatureSlideId>('budget');
  const [slideDirection, setSlideDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const activeSample = SAMPLE_MODES[sampleMode];

  const { scrollY } = useScroll();
  const scrollCueOpacity = useTransform(scrollY, [0, 140], [1, 0]);

  // Preload all 4 hero slide photos on mount so switching tabs never flashes
  useEffect(() => {
    FEATURE_SLIDES.forEach((slide) => {
      const img = new Image();
      img.src = slide.imageSrc;
    });
  }, []);

  const stepSlide = useCallback((delta: number) => {
    setSlideDirection(delta >= 0 ? 1 : -1);
    setActiveSlide((prev) => {
      const idx = FEATURE_SLIDES.findIndex((s) => s.id === prev);
      const nextIdx = (idx + delta + FEATURE_SLIDES.length) % FEATURE_SLIDES.length;
      return FEATURE_SLIDES[nextIdx].id;
    });
  }, []);

  useEffect(() => {
    if (isPaused || shouldReduceMotion) return undefined;
    const timer = window.setInterval(() => {
      stepSlide(1);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, shouldReduceMotion, stepSlide]);

  const currentIndex = FEATURE_SLIDES.findIndex((s) => s.id === activeSlide);
  const currentSlide = FEATURE_SLIDES[currentIndex] ?? FEATURE_SLIDES[0];

  const handleSelectSlide = (id: FeatureSlideId) => {
    const targetIdx = FEATURE_SLIDES.findIndex((s) => s.id === id);
    setSlideDirection(targetIdx >= currentIndex ? 1 : -1);
    setActiveSlide(id);
    setIsPaused(true);
  };

  const handleSwipeEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50) {
      setIsPaused(true);
      stepSlide(1);
    } else if (info.offset.x > 50) {
      setIsPaused(true);
      stepSlide(-1);
    }
  };

  const renderAnimatedShowcase = () => (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="warm-card rounded-2xl overflow-hidden shadow-lg border-t-[3px] border-t-primary flex flex-col"
    >
      {/* Flush Hero Photo with Mask Reveal + Subtle Vertical Rubber-Band */}
      <m.div
        initial={shouldReduceMotion ? false : { clipPath: 'inset(0 0 100% 0)', opacity: 0.6 }}
        animate={{ clipPath: 'inset(0 0 0% 0)', opacity: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        drag={shouldReduceMotion ? false : 'y'}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.14}
        dragTransition={{ bounceStiffness: 420, bounceDamping: 28 }}
        className="cursor-grab active:cursor-grabbing"
      >
        <TerraceHeroIllustration
          className="w-full rounded-none border-0"
          src={currentSlide.imageSrc}
          alt={currentSlide.imageAlt}
          badgeText={currentSlide.badgeText}
        />
      </m.div>

      <div className="p-4 sm:p-5 flex flex-col gap-3.5">
        {/* Mobile & Tablet Feature Selector Tabs (Hidden on desktop where Left Story Rail controls the card) */}
        <div
          role="tablist"
          aria-label="TerraceMaali key features"
          className="grid lg:hidden grid-cols-4 gap-1 p-1 rounded-xl bg-raised border border-line"
        >
          {FEATURE_SLIDES.map((slide) => {
            const isActive = slide.id === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectSlide(slide.id)}
                className={`relative overflow-hidden min-h-[40px] py-1.5 px-1.5 rounded-lg font-label text-[12px] text-center transition-colors ${
                  isActive ? 'text-btn-primary-text' : 'text-text-muted hover:text-main'
                }`}
              >
                {isActive && (
                  <m.span
                    layoutId="showcaseFeaturePill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-btn-primary-bg"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{slide.label}</span>
                {isActive && !isPaused && !shouldReduceMotion && (
                  <m.span
                    key={`progress-${slide.id}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left center' }}
                    className="absolute inset-x-1.5 bottom-0.5 h-[2px] rounded-full bg-on-primary opacity-75 z-10"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Swipeable Animated Slide Content (fixed min-height prevents height jump across slides) */}
        <div className="min-h-[216px] overflow-hidden flex flex-col justify-between">
          <AnimatePresence mode="wait" custom={slideDirection} initial={false}>
            <m.div
              key={currentSlide.id}
              custom={slideDirection}
              initial={{ opacity: 0, x: slideDirection * 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -slideDirection * 18 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              drag={!shouldReduceMotion ? 'x' : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.28}
              onDragEnd={handleSwipeEnd}
              className="flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-title text-title-lg text-main">
                    {currentSlide.title}
                  </h2>
                  <p className="font-body text-[13px] text-text-muted leading-snug">
                    {currentSlide.subtitle}
                  </p>
                </div>
                {currentSlide.id === 'budget' && (
                  <AnimatePresence mode="wait" initial={false}>
                    <m.span
                      key={sampleMode}
                      initial={{ opacity: 0, scale: 0.9, filter: 'blur(3px)' }}
                      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, scale: 0.9, filter: 'blur(3px)' }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-savings-bg text-savings-text font-label text-[12px] tabular-nums shrink-0"
                    >
                      <MaterialIcon name="sell" size={14} filled />
                      <span>{activeSample.savings}</span>
                    </m.span>
                  </AnimatePresence>
                )}
              </div>

              {currentSlide.id === 'budget' && (
                <div className="flex flex-col gap-2.5">
                  <div
                    role="group"
                    aria-label="Sample plan mode"
                    className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-raised border border-line"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSampleMode('scratch');
                        setIsPaused(true);
                      }}
                      className={`min-h-[36px] py-1 px-2 rounded-md font-label text-[12px] transition-colors ${
                        sampleMode === 'scratch'
                          ? 'bg-primary text-on-primary'
                          : 'text-text-muted hover:text-main'
                      }`}
                    >
                      {t.workspace.modeScratchShort}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSampleMode('existing');
                        setIsPaused(true);
                      }}
                      className={`min-h-[36px] py-1 px-2 rounded-md font-label text-[12px] transition-colors ${
                        sampleMode === 'existing'
                          ? 'bg-primary text-on-primary'
                          : 'text-text-muted hover:text-main'
                      }`}
                    >
                      {t.workspace.modeExistingShort}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-raised border border-line p-2.5">
                      <div className="font-body text-[12px] text-text-muted">
                        {t.landing.sampleBudgetLabel}
                      </div>
                      <AnimatePresence mode="wait" initial={false}>
                        <m.div
                          key={sampleMode}
                          initial={{ opacity: 0, y: 4, filter: 'blur(3px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, y: -4, filter: 'blur(3px)' }}
                          transition={{ duration: 0.16 }}
                          className="font-display text-[22px] font-bold text-main tabular-nums leading-tight"
                        >
                          {activeSample.budget}
                        </m.div>
                      </AnimatePresence>
                    </div>
                    <div className="rounded-lg bg-raised border border-line p-2.5">
                      <div className="font-body text-[12px] text-text-muted">
                        {t.landing.samplePotsLabel}
                      </div>
                      <div className="font-label text-[13px] font-semibold text-main leading-snug mt-0.5">
                        {activeSample.pots}
                      </div>
                    </div>
                  </div>

                  <div className="w-full h-2 rounded-full overflow-hidden flex border border-line" aria-hidden="true">
                    <div className="h-full bg-primary" style={{ width: '40%' }} />
                    <div className="h-full bg-tertiary" style={{ width: '30%' }} />
                    <div className="h-full bg-secondary" style={{ width: '30%' }} />
                  </div>
                </div>
              )}

              {currentSlide.id === 'safety' && (
                <div className="rounded-xl bg-raised border border-line border-l-4 border-l-status-success p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[13px] text-text-muted">
                      3-Pot Saturated Load
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[12px]">
                      Slab Safe
                    </span>
                  </div>
                  <div className="font-mono text-headline-md font-bold text-accent-text tabular-nums">
                    {activeSample.weight}
                  </div>
                  <p className="font-body text-[12px] text-text-muted">
                    {activeSample.soil}
                  </p>
                </div>
              )}

              {currentSlide.id === 'specs' && (
                <ul className="grid grid-cols-2 gap-2">
                  <li className="rounded-lg bg-raised border border-line p-3">
                    <div className="font-label text-[12px] text-main">260+ GSM HDPE Bags</div>
                    <div className="font-body text-[12px] text-text-muted mt-0.5">
                      UV-stabilized, 3–5 yr life
                    </div>
                  </li>
                  <li className="rounded-lg bg-raised border border-line p-3">
                    <div className="font-label text-[12px] text-main">Low-EC Cocopeat</div>
                    <div className="font-body text-[12px] text-text-muted mt-0.5">
                      5 kg block expands to ~60 L
                    </div>
                  </li>
                </ul>
              )}

              {currentSlide.id === 'checklist' && (
                <ul className="flex flex-col gap-2">
                  <li className="rounded-lg bg-raised border border-line px-3 py-2.5 flex items-center justify-between text-[12px]">
                    <span className="font-label text-main">Day 1 · Soak cocopeat &amp; check drainage</span>
                    <span className="text-status-success font-label">Step 1</span>
                  </li>
                  <li className="rounded-lg bg-raised border border-line px-3 py-2.5 flex items-center justify-between text-[12px]">
                    <span className="font-label text-main">Day 3 · Sow seeds &amp; shade saplings</span>
                    <span className="text-accent-text font-label">Step 2</span>
                  </li>
                </ul>
              )}
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  const scrollToDetails = () => {
    document.getElementById('landing-details')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="step-enter w-full bg-page">
      {/* Opening Full-Bleed Architectural Cover (Telha Clarke-inspired reveal) */}
      <section className="relative overflow-hidden min-h-[100dvh] w-full flex flex-col justify-between">
        {/* Full-bleed Unsplash Terrace Background */}
        <m.img
          src={COVER_HERO_IMAGE}
          alt="Potted plants on a sunlit rooftop terrace"
          loading="eager"
          initial={shouldReduceMotion ? false : { scale: 1.08, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/50 to-black/80"
          aria-hidden="true"
        />

        {/* Top Spacer */}
        <div className="relative z-10 h-10" aria-hidden="true" />

        {/* Center Content: Hero Logo + Copy */}
        <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 flex flex-col items-center lg:items-start text-center lg:text-left gap-6">
          {/* DESKTOP (>= 1024px): Horizontal Curtain & Architectural Hairline Reveal */}
          <div className="hidden lg:flex items-center gap-5">
            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="p-1.5 rounded-2xl bg-surface shadow-lg border border-white/25"
            >
              <BrandLogoMark size="md" />
            </m.div>

            <m.span
              initial={shouldReduceMotion ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'top center' }}
              className="w-[1.5px] h-14 bg-white/45"
              aria-hidden="true"
            />

            <m.div
              initial={shouldReduceMotion ? false : { clipPath: 'inset(0 100% 0 0)', opacity: 0.3 }}
              animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col"
            >
              <span className="font-display text-[32px] font-extrabold tracking-tight text-white leading-none">
                {t.appName}
              </span>
              <span className="font-label text-[13px] tracking-[0.14em] uppercase text-white/80 mt-1.5">
                {t.workspace.heroEyebrow}
              </span>
            </m.div>
          </div>

          {/* MOBILE (< 1024px): Vertical Bloom & Wordmark Rise */}
          <div className="flex lg:hidden flex-col items-center gap-3">
            <m.div
              initial={
                shouldReduceMotion
                  ? false
                  : { clipPath: 'inset(100% 0 0 0 round 18px)', scale: 0.86, opacity: 0.4 }
              }
              animate={{ clipPath: 'inset(0% 0 0 0 round 18px)', scale: 1, opacity: 1 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="confirm-pulse p-1.5 rounded-2xl bg-surface shadow-lg border border-white/25"
            >
              <BrandLogoMark size="md" />
            </m.div>

            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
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

          {/* Hero Text over Cover */}
          <m.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[32px] sm:text-[42px] lg:text-[54px] leading-[1.08] tracking-[-0.025em] font-extrabold text-white text-balance max-w-3xl"
          >
            {t.landing.headline}
          </m.h1>

          <m.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="font-body text-[16px] sm:text-[18px] leading-[1.55] text-white/85 max-w-xl text-pretty"
          >
            {t.landing.subheadline}
          </m.p>

          <m.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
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

            <button
              type="button"
              onClick={scrollToDetails}
              className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-white/15 backdrop-blur-sm border border-white/30 text-white font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-white/25 transition-colors"
            >
              <span>See How It Works</span>
              <MaterialIcon name="arrow_downward" size={17} weight={600} />
            </button>
          </m.div>
        </div>

        {/* Bottom Scroll Cue */}
        <m.div
          style={shouldReduceMotion ? undefined : { opacity: scrollCueOpacity }}
          className="relative z-10 pb-6 flex justify-center"
        >
          <button
            type="button"
            onClick={scrollToDetails}
            aria-label="Scroll down to explore TerraceMaali"
            className="inline-flex flex-col items-center gap-1.5 text-white/80 hover:text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white rounded-lg px-3 py-1"
          >
            <span className="font-label text-[12px] tracking-widest uppercase">
              Scroll to explore
            </span>
            <m.span
              animate={shouldReduceMotion ? undefined : { y: [0, 5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MaterialIcon name="arrow_downward" size={18} weight={600} />
            </m.span>
          </button>
        </m.div>
      </section>

      {/* Second Fold: Unified Responsive Option 1 (Interactive Story Rail + Synced Showcase) */}
      <section
        id="landing-details"
        className="scroll-mt-16 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-14"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left 7 Columns on Desktop: Header + (Mobile Showcase) + Story Rail + CTAs */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <header className="flex flex-col gap-2">
              <h2 className="font-display text-[26px] sm:text-[32px] lg:text-[38px] leading-[1.15] tracking-[-0.02em] font-extrabold text-main text-balance">
                Everything calculated before you visit a nursery.
              </h2>
              <p className="font-body text-[15px] sm:text-[17px] leading-[1.55] text-text-muted text-pretty max-w-2xl">
                Pick your plants and sunlight — get exact 40-30-30 soil ratios, roof wet load, and buying specs in one place.
              </p>
            </header>

            {/* Mobile/Tablet Showcase (above story rail on < 1024px) */}
            <div className="lg:hidden">{renderAnimatedShowcase()}</div>

            {/* Desktop Story Rail (Hidden on mobile/tablet where the Showcase Card tabs handle switching) */}
            <div className="hidden lg:flex flex-col gap-2.5" aria-label={t.landing.pillarsAriaLabel}>
              {FEATURE_SLIDES.map((slide) => {
                const isActive = slide.id === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectSlide(slide.id)}
                    onMouseEnter={() => handleSelectSlide(slide.id)}
                    className={`relative overflow-hidden w-full text-left rounded-xl p-4 transition-all border flex items-start gap-3.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                      isActive
                        ? 'bg-surface border-border border-l-4 border-l-primary shadow-sm'
                        : 'bg-raised border-line hover:border-selected-border'
                    }`}
                  >
                    <span
                      className={`shrink-0 font-mono text-[12px] font-bold px-2 py-1 rounded-md tabular-nums transition-colors ${
                        isActive
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface border border-border text-text-muted'
                      }`}
                    >
                      {slide.step}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-lg text-main leading-snug">
                          {slide.storyTitle}
                        </span>
                        <MaterialIcon
                          name={slide.iconName}
                          size={19}
                          className={isActive ? 'text-primary' : 'text-text-muted'}
                        />
                      </div>

                      <p className="font-body text-[14px] text-text-muted leading-snug mt-1">
                        {slide.storyDesc}
                      </p>
                    </div>

                    {isActive && !isPaused && !shouldReduceMotion && (
                      <m.span
                        key={`rail-progress-${slide.id}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }}
                        style={{ transformOrigin: 'left center' }}
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-primary opacity-75"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Desktop & Tablet Action Row */}
            <div className="hidden sm:flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="group min-h-[52px] px-7 py-3 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
                className="min-h-[52px] px-6 py-3 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors hover:bg-raised active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
              >
                <MaterialIcon name="menu_book" size={19} />
                <span>{t.landing.browseBasicsCta}</span>
              </button>
            </div>

            {/* Mobile Secondary Action + Sticky Bottom Primary CTA */}
            <div className="flex sm:hidden flex-col gap-3">
              <button
                type="button"
                onClick={onBrowseBasics}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-raised"
              >
                <MaterialIcon name="menu_book" size={18} />
                <span>{t.landing.browseBasicsCta}</span>
              </button>

              <div className="sticky bottom-3 z-20 pt-1">
                <button
                  type="button"
                  onClick={onOpenPlanner}
                  className="w-full min-h-[52px] px-5 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg shadow-lg inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985]"
                >
                  <span>{t.landing.openPlannerCta.replace(/\s*→$/, '')}</span>
                  <MaterialIcon name="arrow_forward" size={18} weight={600} />
                </button>
              </div>
            </div>
          </div>

          {/* Right 5 Columns on Desktop: Synced Showcase Card aligned with top of left column */}
          <div className="hidden lg:block lg:col-span-5">
            {renderAnimatedShowcase()}
          </div>
        </div>
      </section>
    </div>
  );
}
