import { AnimatePresence, m, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { BrandLogoMark } from '../components/BrandMark';
import { MaterialIcon } from '../components/MaterialIcon';
import {
  ArrowRevealButton,
  FadeInTextReveal,
  MarqueeStrip,
  MaskRevealUp,
  ParallaxSection,
  ScrollImageReveal,
  ScrollProgress,
  ScrollRevealParagraph,
  SlideTextButton,
  SlidingNumber,
} from '../components/motion';
import { useCurrency } from '../context/CurrencyContext';
import { useLang } from '../context/LangContext';

const COVER_HERO_IMAGE =
  'https://images.unsplash.com/photo-1774979163719-26b41c6c8c05?auto=format&fit=crop&w=1800&q=80';
const NURSERY_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1775681150219-b3d45dcd03f2?auto=format&fit=crop&w=1400&q=80';
const SAFETY_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1635184494625-f2f8c8c0c9e7?auto=format&fit=crop&w=1400&q=80';
const SPECS_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1701270631125-a17435ed3976?auto=format&fit=crop&w=1400&q=80';
const HARVEST_STAGE_FRAMES = [
  {
    day: 'Day 01',
    title: 'Soak cocopeat & open drain holes',
    image:
      'https://images.pexels.com/photos/6913405/pexels-photo-6913405.jpeg?auto=compress&cs=tinysrgb&w=900',
    alt: 'Pouring water to soak dry cocopeat and potting mix',
  },
  {
    day: 'Day 02',
    title: 'Light soil mix raised on bricks',
    image:
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80',
    alt: 'Scooping blended 40-30-30 potting soil into containers',
  },
  {
    day: 'Day 03',
    title: '3-day damp-tissue seed test',
    image:
      'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=900&q=80',
    alt: 'Freshly sprouted seedlings ready to sow into grow bags',
  },
  {
    day: 'Days 5–7',
    title: 'Acclimatize saplings in partial shade',
    image:
      'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=80',
    alt: 'Young potted saplings resting in partial shade before full sun',
  },
  {
    day: 'Day 14',
    title: 'Knuckle moisture check & compost',
    image:
      'https://images.unsplash.com/photo-1588879460618-9249e7d947d1?auto=format&fit=crop&w=900&q=80',
    alt: 'Young coriander greens thriving over moist composted soil',
  },
  {
    day: 'Day 25+',
    title: 'Season care: summer mulch & drains',
    image:
      'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=900&q=80',
    alt: 'Mulched terrace greens thriving through seasonal weather',
  },
  {
    day: 'Day 30–60',
    title: 'Leaf-underside check & kitchen harvest',
    image:
      'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=900&q=80',
    alt: 'Ripe homegrown tomatoes ready for kitchen harvest',
  },
  {
    day: 'Day 75+',
    title: 'Sun-dry, refresh soil & rotate crops',
    image:
      'https://images.unsplash.com/photo-1611843467160-25afb8df1074?auto=format&fit=crop&w=900&q=80',
    alt: 'Hands refreshing soil and planting the next crop cycle',
  },
] as const;

interface LandingPageProps {
  onOpenPlanner: () => void;
  onBrowseBasics: () => void;
  onOpenCare?: () => void;
  onOpenExamples?: () => void;
  onOpenGrid?: () => void;
  onOpenGarden?: () => void;
  onOpenChecklist?: () => void;
}

const NURSERY_HIGHLIGHTS = [
  { metric: '9–18 in', label: 'Pot size matched to plant' },
  { metric: 'Soil + Coco + Compost', label: 'Light mix, never plain mud' },
  { metric: 'Live Rates', label: 'Verify online before paying' },
] as const;

const SLAB_SPEC_TAGS = [
  'Thick Sun-Proof Grow Bags',
  'Washed Salt-Free Cocopeat',
  '2-in Brick / Drain Risers',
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

export function LandingPage({
  onOpenPlanner,
  onBrowseBasics,
  onOpenCare,
  onOpenExamples,
  onOpenGrid,
  onOpenGarden,
  onOpenChecklist,
}: LandingPageProps) {
  const { t } = useLang();
  const { currency } = useCurrency();
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktopViewport();
  const [heroSampleMode, setHeroSampleMode] = useState<'balcony' | 'terrace'>('balcony');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [stageDirection, setStageDirection] = useState(1);
  const [stageAutoPaused, setStageAutoPaused] = useState(false);
  const [stageUserPaused, setStageUserPaused] = useState(false);
  const [hoveredToolIdx, setHoveredToolIdx] = useState<number | null>(null);
  const [hoveredNurseryIdx, setHoveredNurseryIdx] = useState<number | null>(null);
  const [nurseryPreset, setNurseryPreset] = useState<'leafy' | 'fruiting'>('leafy');

  const heroSectionRef = useRef<HTMLElement>(null);
  const page2SectionRef = useRef<HTMLElement>(null);
  const safetySectionRef = useRef<HTMLElement>(null);
  const safetyPhotoRef = useRef<HTMLDivElement>(null);
  const page4SectionRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const isPage4InView = useInView(page4SectionRef, { amount: 0.35 });

  useEffect(() => {
    if (!isPage4InView || shouldReduceMotion || stageAutoPaused || stageUserPaused) return undefined;
    const delay = isDesktop ? 3200 : 3500;
    const timer = window.setInterval(() => {
      setStageDirection(1);
      setActiveStageIdx((prev) => (prev + 1) % HARVEST_STAGE_FRAMES.length);
    }, delay);
    return () => window.clearInterval(timer);
  }, [isDesktop, isPage4InView, shouldReduceMotion, stageAutoPaused, stageUserPaused]);

  const advanceStage = () => {
    setStageAutoPaused(true);
    setStageDirection(1);
    setActiveStageIdx((prev) => (prev + 1) % HARVEST_STAGE_FRAMES.length);
  };

  const selectStage = (idx: number) => {
    setStageAutoPaused(true);
    setStageDirection(idx >= activeStageIdx ? 1 : -1);
    setActiveStageIdx(idx);
  };

  // Page 1 (Desktop · Lassie): Scroll-linked shrinking hero stage
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroImgYRaw = useTransform(heroScroll, [0, 1], ['0%', '10%']);

  // Page 3 (Desktop · Orchid | Mobile · United Carriers circle): Scroll-linked visual reveal
  const { scrollYProgress: safetyScroll } = useScroll({
    target: safetySectionRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: safetyRevealScroll } = useScroll({
    target: safetyPhotoRef,
    offset: ['start 92%', 'center 58%'],
  });
  const safetyMobileCircleClip = useTransform(
    safetyRevealScroll,
    [0, 1],
    ['circle(22% at 50% 50%)', 'circle(95% at 50% 50%)']
  );
  const safetyDesktopScaleRaw = useTransform(safetyRevealScroll, [0, 1], [0.88, 1]);
  const safetyDesktopYRaw = useTransform(safetyRevealScroll, [0, 1], [44, 0]);
  const safetyDesktopOpacity = useTransform(safetyRevealScroll, [0, 0.35, 1], [0.25, 0.9, 1]);
  const safetyInnerScaleRaw = useTransform(safetyRevealScroll, [0, 1], [1.16, 1]);
  const safetyDesktopScale = useSpring(safetyDesktopScaleRaw, { stiffness: 170, damping: 26 });
  const safetyDesktopY = useSpring(safetyDesktopYRaw, { stiffness: 170, damping: 26 });
  const safetyInnerScale = useSpring(safetyInnerScaleRaw, { stiffness: 170, damping: 26 });
  const specsParallaxYRaw = useTransform(safetyScroll, [0, 1], [56, -48]);
  const specsParallaxY = useSpring(specsParallaxYRaw, { stiffness: 160, damping: 26 });

  const scrollToDetails = () => {
    document.getElementById('landing-details')?.scrollIntoView({ behavior: 'smooth' });
  };

  const revealProps = shouldReduceMotion
    ? {}
    : {
      initial: { opacity: 0, y: 22 },
      whileInView: { opacity: 1, y: 0 },
      viewport: { once: true, amount: 'some' as const },
      transition: { duration: 0.55, ease: EASE_OUT },
    };

  const enableDesktopScroll = isDesktop && !shouldReduceMotion;
  const heroSample =
    heroSampleMode === 'balcony'
      ? {
          pots: 3,
          costInr: 1450,
          wetKg: 44,
          soilKg: 18,
          cocoKg: 5,
          compostKg: 6,
          crops: 'Tomato · Mint · Chilli',
        }
      : {
          pots: 8,
          costInr: 3850,
          wetKg: 118,
          soilKg: 48,
          cocoKg: 14,
          compostKg: 16,
          crops: 'Tomato · Okra · Spinach · Herbs',
        };

  return (
    <div className="w-full bg-page">
      <ScrollProgress />
      {/* ===================================================================
          PAGE 1 · Opening Full-Bleed Cover (Unified Nav + 7/5 Live Hero Split)
      =================================================================== */}
      <section
        ref={heroSectionRef}
        className="relative z-10 w-full bg-[#0A1615] overflow-x-clip"
      >
        <ParallaxSection
          nextSectionRef={page2SectionRef}
          yOffset={isDesktop ? 220 : 0}
          overlayOpacity={isDesktop ? 0.38 : 0}
        >
        <div className="relative overflow-hidden min-h-[100dvh] w-full flex flex-col justify-center">
          <m.img
            src={COVER_HERO_IMAGE}
            alt="Potted plants on a sunlit rooftop terrace"
            loading="eager"
            style={enableDesktopScroll ? { y: heroImgYRaw } : undefined}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#071110]/70 via-[#071110]/55 to-[#071110]/85"
            aria-hidden="true"
          />

          {/* Hero Split Stage: Left Story + Right Live Sample Preview */}
          <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-24 sm:pt-28 pb-12 sm:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Headline + Subtext + Dual CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start text-left gap-5 sm:gap-6">
              <h1 className="font-display text-[34px] sm:text-[46px] lg:text-[56px] leading-[1.12] tracking-[-0.025em] font-extrabold text-[#FFF8EB] text-balance max-w-2xl">
                <MaskRevealUp delay={80} stagger={75}>
                  {t.landing.headline}
                </MaskRevealUp>
              </h1>

              <m.p
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: 12, filter: 'blur(3px)' }
                }
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT }}
                className="font-body text-[15.5px] sm:text-[18px] leading-[1.6] text-[#FFF8EB]/85 max-w-xl text-pretty"
              >
                {t.landing.subheadline}
              </m.p>

              <m.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.26, ease: EASE_OUT }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <ArrowRevealButton
                  onClick={onOpenPlanner}
                  pillClassName="bg-btn-primary-bg text-btn-primary-text shadow-xl"
                  circleClassName="bg-btn-primary-bg text-btn-primary-text shadow-xl"
                >
                  Start Planning
                </ArrowRevealButton>

                <SlideTextButton
                  variant="ghost"
                  onClick={scrollToDetails}
                  className="min-h-[48px] px-5 py-2.5 bg-[#0E322F]/75 border border-[#FAE4B5]/35 text-[#FAE4B5] hover:bg-[#0E322F]"
                >
                  See how it works
                </SlideTextButton>
              </m.div>
            </div>

            {/* Right Column: Live Interactive Sample Preview (Refero flat card + NumberFlow) */}
            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: EASE_OUT }}
              className="lg:col-span-5 w-full"
            >
              <div className="rounded-xl bg-surface text-main p-5 sm:p-6 border border-border flex flex-col gap-5">
                {/* Segmented Toggle */}
                <div className="flex items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Sample terrace size"
                    className="inline-flex p-1 rounded-full bg-raised border border-border"
                  >
                    {(['balcony', 'terrace'] as const).map((mode) => {
                      const active = heroSampleMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setHeroSampleMode(mode)}
                          className={`relative whitespace-nowrap px-3 sm:px-3.5 py-1.5 rounded-full font-label text-[11.5px] sm:text-[12px] font-semibold transition-colors ${
                            active ? 'text-btn-primary-text' : 'text-text-muted hover:text-main'
                          }`}
                        >
                          {active && (
                            <m.span
                              layoutId="hero-sample-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-full bg-btn-primary-bg"
                            />
                          )}
                          <span className="relative z-10">
                            {mode === 'balcony' ? 'Balcony · 3 pots' : 'Terrace · 8 pots'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <span className="whitespace-nowrap font-mono text-[10.5px] sm:text-[11px] uppercase tracking-wider text-accent-text font-semibold">
                    Live preview
                  </span>
                </div>

                {/* Primary Calculated Readout */}
                <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <div className="font-label text-[12px] text-text-muted">
                      Estimated starter setup
                    </div>
                    <div className="font-display text-[36px] sm:text-[40px] leading-none font-extrabold text-main tabular-nums mt-1">
                      <AnimatedNumber
                        value={heroSample.costInr}
                        currencyCode={currency}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-label text-[12px] text-text-muted">
                      Wet roof load
                    </div>
                    <div className="font-mono text-[20px] font-bold text-secondary tabular-nums mt-1">
                      ~<AnimatedNumber value={heroSample.wetKg} /> kg
                    </div>
                  </div>
                </div>

                {/* 40-30-30 Soil Mix Proportional Bar */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[12px] font-label">
                    <span className="text-main font-semibold">40-30-30 Light Soil Mix</span>
                    <span className="text-text-muted font-mono tabular-nums">
                      {heroSample.soilKg}kg soil · {heroSample.cocoKg}kg coco · {heroSample.compostKg}kg compost
                    </span>
                  </div>
                  <div
                    className="h-2.5 w-full rounded-full overflow-hidden flex bg-raised"
                    aria-hidden="true"
                  >
                    <div className="h-full bg-secondary w-[40%]" />
                    <div className="h-full bg-tertiary w-[30%]" />
                    <div className="h-full bg-primary/60 w-[30%]" />
                  </div>
                  <div className="text-[12px] font-body text-text-muted">
                    Fits: <span className="text-main font-medium">{heroSample.crops}</span>
                  </div>
                </div>

                {/* Direct Action to Basics (avoids repeating the Planner CTA) */}
                <button
                  type="button"
                  onClick={onBrowseBasics}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-raised hover:bg-secondary hover:text-on-secondary text-main font-label text-[13px] font-semibold inline-flex items-center justify-between transition-colors"
                >
                  <span>Learn 40-30-30 soil &amp; roof basics</span>
                  <MaterialIcon name="arrow_forward" size={16} />
                </button>
              </div>
            </m.div>
          </div>
        </div>
        </ParallaxSection>
      </section>

      {/* ===================================================================
          PAGE 2 · Nursery Preparation & What to Know Before Buying
          Desktop: CoMinVi expanding frame reveal on scroll
          Mobile:  ICOMAT bottom-to-top crisp mask wipe
      =================================================================== */}
      <section
        id="landing-details"
        ref={page2SectionRef}
        className="relative z-[15] scroll-mt-14 w-full bg-page text-main border-t border-line/60 overflow-x-clip"
      >
        <ParallaxSection
          nextSectionRef={safetySectionRef}
          yOffset={isDesktop ? 220 : 0}
          overlayOpacity={isDesktop ? 0.28 : 0}
        >
        <div className="min-h-[100dvh] w-full flex items-center">
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Nursery Visual Column (SmoothUI ScrollImageReveal) */}
            <div className="relative lg:col-span-6 order-2 lg:order-1">
              <div className="relative overflow-hidden rounded-2xl border border-line/70 shadow-2xl">
                <ScrollImageReveal
                  src={NURSERY_CHAPTER_IMAGE}
                  alt="Rows of healthy potted plants inside a plant nursery"
                  mask="curtain"
                  direction="up"
                  parallax={36}
                  rounded="rounded-2xl"
                  className="aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/4.3]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent"
                  aria-hidden="true"
                />
                <m.div
                  initial={shouldReduceMotion ? false : { opacity: 0, clipPath: 'inset(100% 0 0 0)', y: 12 }}
                  whileInView={{ opacity: 1, clipPath: 'inset(0% 0 0 0)', y: 0 }}
                  viewport={{ once: true, amount: 0.45 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4"
                >
                  <div>
                    <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#FFDC80]">
                      Before You Shop
                    </span>
                    <p className="font-title text-[18px] sm:text-[20px] font-bold text-white leading-snug mt-0.5">
                      Walk into any nursery with exact quantities
                    </p>
                  </div>
                </m.div>
              </div>
            </div>

            {/* Editorial Copy, ScrollRevealParagraph + Interactive Spec Strip */}
            <m.div {...revealProps} className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-7">
              <header className="flex flex-col gap-3">
                <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[44px] leading-[1.1] tracking-[-0.025em] font-extrabold text-main text-balance">
                  <FadeInTextReveal text="Know every kilo and cost before you visit a nursery." />
                </h2>

                <ScrollRevealParagraph
                  paragraph="Skip guesswork and oversold soil bags. See the right container sizes, light potting blend, and verified store prices for your plants."
                  className="font-body text-[16px] sm:text-[17px] leading-[1.6] text-pretty"
                  ghostClassName="text-text-muted/25"
                  activeClassName="text-text-muted"
                />
              </header>

              {/* Interactive Inline Pot-Size Preview Toggle */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">
                  Live Spec Preview
                </span>
                <div className="inline-flex items-center border-b border-line">
                  <button
                    type="button"
                    onClick={() => setNurseryPreset('leafy')}
                    className={`px-3 py-1.5 font-label text-[12.5px] border-b-2 transition-colors ${
                      nurseryPreset === 'leafy'
                        ? 'border-primary text-main font-semibold'
                        : 'border-transparent text-text-muted hover:text-main'
                    }`}
                  >
                    Leafy Greens
                  </button>
                  <button
                    type="button"
                    onClick={() => setNurseryPreset('fruiting')}
                    className={`px-3 py-1.5 font-label text-[12.5px] border-b-2 transition-colors ${
                      nurseryPreset === 'fruiting'
                        ? 'border-primary text-main font-semibold'
                        : 'border-transparent text-text-muted hover:text-main'
                    }`}
                  >
                    Fruiting Pots
                  </button>
                </div>
              </div>

              <div className="relative py-5">
                <m.div
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.55, ease: EASE_OUT }}
                  style={{ transformOrigin: 'left' }}
                  aria-hidden="true"
                  className="absolute top-0 inset-x-0 h-[1px] bg-line"
                />

                <div
                  onMouseLeave={() => setHoveredNurseryIdx(null)}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                >
                  {[
                    {
                      key: 'pot',
                      metricNode: (
                        <span className="inline-flex items-baseline gap-1">
                          <SlidingNumber value={nurseryPreset === 'leafy' ? 9 : 15} />
                          <span>in</span>
                        </span>
                      ),
                      label: 'Pot size matched to plant',
                    },
                    {
                      key: 'mix',
                      metricNode: (
                        <span className="inline-flex items-baseline gap-1">
                          <SlidingNumber value={nurseryPreset === 'leafy' ? 4 : 9} />
                          <span>kg</span>
                        </span>
                      ),
                      label: '40-30-30 light soil mix',
                    },
                    {
                      key: 'rates',
                      metricNode: <span>{NURSERY_HIGHLIGHTS[2].metric}</span>,
                      label: NURSERY_HIGHLIGHTS[2].label,
                    },
                  ].map((item, idx) => (
                    <m.div
                      key={item.key}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.38, delay: 0.1 + idx * 0.08, ease: EASE_OUT }}
                      onMouseEnter={() => setHoveredNurseryIdx(idx)}
                      className="relative rounded-xl p-2.5 -m-1 transition-colors cursor-default"
                    >
                      {hoveredNurseryIdx === idx && !shouldReduceMotion && (
                        <m.span
                          layoutId="page2-spec-highlight"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl bg-raised/85 border border-line/80 pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex flex-col gap-0.5">
                        <span className="font-mono text-[16px] font-bold text-main tabular-nums">
                          {item.metricNode}
                        </span>
                        <span className="font-body text-[13px] text-text-muted leading-snug">
                          {item.label}
                        </span>
                      </div>
                    </m.div>
                  ))}
                </div>

                <m.div
                  initial={shouldReduceMotion ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
                  style={{ transformOrigin: 'left' }}
                  aria-hidden="true"
                  className="absolute bottom-0 inset-x-0 h-[1px] bg-line"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <ArrowRevealButton
                  onClick={onOpenExamples ?? onOpenPlanner}
                  pillClassName="bg-btn-primary-bg text-btn-primary-text shadow-md"
                  circleClassName="bg-btn-primary-bg text-btn-primary-text shadow-md"
                >
                  Browse Plants
                </ArrowRevealButton>
              </div>
            </m.div>
          </div>
        </div>
        </div>
        </ParallaxSection>
      </section>

      {/* ===================================================================
          PAGE 3 · Roof Wet-Load Poster & Orchid Photo Collage
          Heroic saturated load number + visual specs pills (zero text wall)
      =================================================================== */}
      <section
        ref={safetySectionRef}
        className="relative z-20 w-full bg-[#0A1615] text-[#FAE4B5] border-t border-white/10 overflow-x-clip"
      >
        <ParallaxSection
          nextSectionRef={page4SectionRef}
          yOffset={isDesktop ? 220 : 0}
          overlayOpacity={isDesktop ? 0.35 : 0}
        >
        <div className="relative min-h-[100dvh] w-full flex items-center overflow-hidden">
        {/* Orchid-inspired organic SVG clipPath definition for Desktop */}
        <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
          <defs>
            <clipPath id="terrace-orchid-clip" clipPathUnits="objectBoundingBox">
              <path d="M 0,0.22 C 0,0.04 0.18,0 0.52,0 C 0.88,0 1,0.1 1,0.28 L 1,0.84 C 1,0.96 0.88,1 0.65,1 L 0.14,1 C 0.03,1 0,0.95 0,0.86 Z" />
            </clipPath>
          </defs>
        </svg>

        <div
          className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full bg-primary/15 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left: Heroic Wet-Load Stat + Concise Headline + 3 Spec Pills */}
            <m.div {...revealProps} className="lg:col-span-6 flex flex-col gap-7">
              <div className="flex flex-col gap-2.5 pb-7 border-b border-white/15">
                <span className="font-mono text-[12px] tracking-[0.16em] uppercase text-white/60">
                  3-Pot Saturated Wet Load
                </span>
                <div className="flex flex-wrap items-baseline gap-3.5">
                  <span className="font-display text-[56px] sm:text-[72px] font-extrabold text-[#FAE4B5] leading-none tabular-nums">
                    ~56.5 kg
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#76B5B0]/20 border border-[#76B5B0]/40 text-[#A7D2CE] font-label text-[13px]">
                    Slab Safe
                  </span>
                </div>
              </div>

              <h2 className="font-display text-[32px] sm:text-[42px] lg:text-[48px] leading-[1.08] tracking-[-0.025em] font-extrabold text-[#FAE4B5] text-balance">
                Engineered for your roof slab.
              </h2>

              <p className="font-body text-[17px] sm:text-[18px] leading-[1.6] text-white/75 max-w-xl text-pretty">
                Rainwater doubles pot weight. We calculate your total roof load upfront and pair every bag with parapet riser spacing.
              </p>

              <MarqueeStrip durationSec={26} className="pt-1">
                {SLAB_SPEC_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="shrink-0 whitespace-nowrap px-4 py-2 rounded-full bg-white/10 border border-white/15 font-mono text-[12px] text-[#F5EFE4]"
                  >
                    {tag}
                  </span>
                ))}
              </MarqueeStrip>

              {onOpenGrid && (
                <div className="pt-2">
                  <ArrowRevealButton
                    onClick={onOpenGrid}
                    pillClassName="bg-[#FAE4B5] text-[#0E322F]"
                    circleClassName="bg-[#FAE4B5] text-[#0E322F]"
                  >
                    Sun-Path Grid
                  </ArrowRevealButton>
                </div>
              )}
            </m.div>

            {/* Right: Orchid Organic Shape (Desktop scroll-bloom) / Circular Reveal (Mobile) */}
            <div ref={safetyPhotoRef} className="lg:col-span-6 grid grid-cols-12 gap-4 items-end">
              <m.div
                style={
                  isDesktop
                    ? {
                      clipPath: 'url(#terrace-orchid-clip)',
                      ...(shouldReduceMotion
                        ? {}
                        : {
                          scale: safetyDesktopScale,
                          y: safetyDesktopY,
                          opacity: safetyDesktopOpacity,
                        }),
                    }
                    : shouldReduceMotion
                      ? undefined
                      : { clipPath: safetyMobileCircleClip }
                }
                className="col-span-7 overflow-hidden rounded-2xl lg:rounded-none aspect-[3/4] shadow-2xl origin-bottom"
              >
                <m.img
                  src={SAFETY_CHAPTER_IMAGE}
                  alt="Clay container pots placed along a sunlit ledge wall"
                  loading="eager"
                  style={!shouldReduceMotion ? { scale: safetyInnerScale } : undefined}
                  className="w-full h-full object-cover"
                />
              </m.div>

              <m.div
                style={enableDesktopScroll ? { y: specsParallaxY } : undefined}
                initial={shouldReduceMotion || isDesktop ? false : { opacity: 0, y: 18 }}
                whileInView={isDesktop ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.5, ease: EASE_OUT }}
                className="col-span-5 flex flex-col gap-4"
              >
                <div className="overflow-hidden rounded-2xl aspect-[4/5] border border-white/15 shadow-xl">
                  <img
                    src={SPECS_CHAPTER_IMAGE}
                    alt="Watering potted herbs gently with a watering can"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
              </m.div>
            </div>
          </div>
        </div>
        </div>
        </ParallaxSection>
      </section>

      {/* ===================================================================
          PAGE 4 · Auto-Animated Day 1 -> Harvest Strip + Functionalities
          Desktop: Continuous smooth horizontal stage reel (pauses on hover)
          Mobile:  Auto-advancing single-frame slide spotlight with day pills
      =================================================================== */}
      <section
        ref={page4SectionRef}
        className="relative z-[25] w-full bg-page text-main border-t border-line overflow-x-clip"
      >
        <ParallaxSection
          nextSectionRef={footerRef}
          yOffset={isDesktop ? 160 : 0}
          overlayOpacity={isDesktop ? 0.25 : 0}
        >
        <div className="relative overflow-hidden min-h-[100dvh] w-full flex items-center">
        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 lg:py-20 flex flex-col items-center gap-8 sm:gap-10">
          <m.div
            {...revealProps}
            className="flex flex-col items-center text-center max-w-2xl"
          >
            <h2 className="font-display text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.08] tracking-[-0.025em] font-extrabold text-main text-balance">
              From Day 1 soaking to your first harvest.
            </h2>
          </m.div>

          {/* Auto-Animated Stage Photos:
              Desktop: Layered Photo Deck (Left) + Real App Functionalities (Right)
              Mobile:  Auto-advancing single-frame slide + minimal progress dots + Functionalities below */}
          {shouldReduceMotion ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {HARVEST_STAGE_FRAMES.map((frame) => (
                <article
                  key={frame.day}
                  className="relative overflow-hidden rounded-2xl aspect-[4/3] border border-line shadow-md"
                >
                  <img
                    src={frame.image}
                    alt={frame.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 flex flex-col gap-0.5">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#EDAE1C]">
                      {frame.day}
                    </span>
                    <span className="font-title text-[14px] font-bold text-white leading-snug">
                      {frame.title}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : isDesktop ? (
            <div
              className="w-full grid grid-cols-12 gap-10 items-center"
              onMouseEnter={() => setStageAutoPaused(true)}
              onMouseLeave={() => setStageAutoPaused(false)}
              aria-label="Terrace garden lifecycle and tools"
            >
              {/* Left 7 cols: Peel-Back Photo Deck Stack + Ken Burns */}
              <div className="col-span-7">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={advanceStage}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      advanceStage();
                    }
                  }}
                  aria-label={`${HARVEST_STAGE_FRAMES[activeStageIdx].day}: ${HARVEST_STAGE_FRAMES[activeStageIdx].title}. Click to view next stage.`}
                  className="relative w-full pr-7 pb-5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-2xl"
                >
                  {/* 3rd card in stack */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-5 right-0 bottom-0 left-10 rounded-2xl overflow-hidden border border-line/60 opacity-35 scale-[0.94]"
                  >
                    <img
                      src={
                        HARVEST_STAGE_FRAMES[
                          (activeStageIdx + 2) % HARVEST_STAGE_FRAMES.length
                        ].image
                      }
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/55" />
                  </div>

                  {/* 2nd card in stack (springs slightly as active peels away) */}
                  <m.div
                    key={`peek-${activeStageIdx}`}
                    aria-hidden="true"
                    initial={{ scale: 0.94, opacity: 0.35 }}
                    animate={{ scale: 0.97, opacity: 0.6 }}
                    transition={{ duration: 0.45, ease: EASE_OUT }}
                    className="pointer-events-none absolute top-2.5 right-3 bottom-2.5 left-5 rounded-2xl overflow-hidden border border-line/75"
                  >
                    <img
                      src={
                        HARVEST_STAGE_FRAMES[
                          (activeStageIdx + 1) % HARVEST_STAGE_FRAMES.length
                        ].image
                      }
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40" />
                  </m.div>

                  {/* Active Stage Card (Peel-back exit + Ken Burns slow zoom + masked text rise) */}
                  <div className="relative w-full aspect-[16/10]">
                    <AnimatePresence mode="popLayout" custom={stageDirection}>
                      <m.article
                        key={HARVEST_STAGE_FRAMES[activeStageIdx].day}
                        custom={stageDirection}
                        initial={{
                          opacity: 0,
                          x: stageDirection > 0 ? 36 : -36,
                          scale: 0.94,
                          rotate: stageDirection > 0 ? 2 : -2,
                        }}
                        animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                        exit={{
                          opacity: 0,
                          x: stageDirection > 0 ? -96 : 96,
                          y: -12,
                          scale: 0.92,
                          rotate: stageDirection > 0 ? -4 : 4,
                        }}
                        transition={{ duration: 0.48, ease: EASE_OUT }}
                        className="relative w-full h-full rounded-2xl overflow-hidden border border-line shadow-2xl bg-[#0A1615]"
                      >
                        <m.img
                          src={HARVEST_STAGE_FRAMES[activeStageIdx].image}
                          alt={HARVEST_STAGE_FRAMES[activeStageIdx].alt}
                          loading="eager"
                          initial={{ scale: 1 }}
                          animate={{ scale: 1.07 }}
                          transition={{ duration: 3.4, ease: 'linear' }}
                          className="w-full h-full object-cover"
                        />
                        <div
                          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                          aria-hidden="true"
                        />
                        <m.div
                          initial={{ opacity: 0, clipPath: 'inset(100% 0 0 0)', y: 10 }}
                          animate={{ opacity: 1, clipPath: 'inset(0% 0 0 0)', y: 0 }}
                          transition={{ duration: 0.4, delay: 0.1, ease: EASE_OUT }}
                          className="absolute inset-x-0 bottom-0 p-6 flex flex-col gap-1"
                        >
                          <span className="font-mono text-[12px] font-bold uppercase tracking-[0.16em] text-[#EDAE1C]">
                            {HARVEST_STAGE_FRAMES[activeStageIdx].day}
                          </span>
                          <span className="font-display text-[22px] font-bold text-white leading-snug">
                            {HARVEST_STAGE_FRAMES[activeStageIdx].title}
                          </span>
                        </m.div>
                      </m.article>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Accessible Stage Controls: Pause/Play + Jump Pills */}
                <div className="mt-4 flex items-center justify-between gap-4 pr-7">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Harvest stages">
                    {HARVEST_STAGE_FRAMES.map((frame, idx) => (
                      <button
                        key={frame.day}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeStageIdx}
                        aria-label={`${frame.day}: ${frame.title}`}
                        onClick={() => selectStage(idx)}
                        className={`h-2 rounded-full transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                          idx === activeStageIdx
                            ? 'w-7 bg-primary'
                            : 'w-2 bg-line hover:bg-text-muted'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setStageUserPaused((prev) => !prev)}
                    className="min-h-[32px] px-3 py-1 rounded-full bg-raised border border-line text-main font-mono text-[11px] inline-flex items-center gap-1.5 hover:border-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <MaterialIcon name={stageUserPaused ? 'play_arrow' : 'pause'} size={14} />
                    <span>{stageUserPaused ? 'Play' : 'Pause'}</span>
                  </button>
                </div>
              </div>

              {/* Right 5 cols: Real App Functionalities (Direct Tool Navigation with shared hover highlight) */}
              <nav
                aria-label="Terrace gardening tools"
                onMouseLeave={() => setHoveredToolIdx(null)}
                className="col-span-5 flex flex-col divide-y divide-line border-y border-line"
              >
                {[
                  ...(onOpenGarden
                    ? [
                        {
                          key: 'garden',
                          icon: 'potted_plant',
                          iconClass: 'text-accent-text',
                          title: 'My Garden Tracker',
                          desc: 'Log watering, compost, neem spray & growth stages',
                          onClick: onOpenGarden,
                        },
                      ]
                    : []),
                  ...(onOpenChecklist
                    ? [
                        {
                          key: 'checklist',
                          icon: 'checklist',
                          iconClass: 'text-primary',
                          title: 'Day 1–30 Setup Checklist',
                          desc: 'Step-by-step protocol from cocopeat soak to harvest',
                          onClick: onOpenChecklist,
                        },
                      ]
                    : []),
                  {
                    key: 'basics',
                    icon: 'menu_book',
                    iconClass: 'text-accent-text',
                    title: t.landing.browseBasicsCta,
                    desc: 'Visual interactive guide on sun, pots, soil, watering & neem care',
                    onClick: onBrowseBasics,
                  },
                  ...(onOpenCare
                    ? [
                        {
                          key: 'care',
                          icon: 'healing',
                          iconClass: 'text-primary',
                          title: t.nav.care,
                          desc: '5-second physical checks for yellow leaves, curl & pests',
                          onClick: onOpenCare,
                        },
                      ]
                    : []),
                ].map((tool, idx) => (
                  <button
                    key={tool.key}
                    type="button"
                    onClick={tool.onClick}
                    onMouseEnter={() => setHoveredToolIdx(idx)}
                    onFocus={() => setHoveredToolIdx(idx)}
                    onBlur={() => setHoveredToolIdx(null)}
                    className="group relative text-left py-4 px-3 flex items-center justify-between gap-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {hoveredToolIdx === idx && (
                      <m.span
                        layoutId="landing-tool-highlight"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 bg-raised/70 rounded-lg pointer-events-none"
                      />
                    )}
                    <div className="relative z-10 flex items-start gap-3.5 min-w-0">
                      <MaterialIcon name={tool.icon} size={20} className={`${tool.iconClass} mt-0.5 shrink-0`} />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-title text-[16px] font-bold text-main">
                          {tool.title}
                        </span>
                        <span className="font-body text-[13px] text-text-muted leading-snug">
                          {tool.desc}
                        </span>
                      </div>
                    </div>
                    <MaterialIcon
                      name="arrow_forward"
                      size={18}
                      className="relative z-10 text-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0"
                    />
                  </button>
                ))}
              </nav>
            </div>
          ) : (
            <div
              className="w-full"
              onMouseEnter={() => setStageAutoPaused(true)}
              onMouseLeave={() => setStageAutoPaused(false)}
              onTouchStart={() => setStageAutoPaused(true)}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={advanceStage}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    advanceStage();
                  }
                }}
                aria-label={`${HARVEST_STAGE_FRAMES[activeStageIdx].day}: ${HARVEST_STAGE_FRAMES[activeStageIdx].title}. Tap to view next stage.`}
                className="relative w-full pb-2.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary rounded-2xl"
              >
                {/* Next card subtle stack peek underneath */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-2 bottom-0 rounded-2xl overflow-hidden border border-line/70 opacity-50 scale-[0.97]"
                >
                  <img
                    src={
                      HARVEST_STAGE_FRAMES[
                        (activeStageIdx + 1) % HARVEST_STAGE_FRAMES.length
                      ].image
                    }
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/45" />
                </div>

                <div className="relative w-full aspect-[16/11]">
                  <AnimatePresence mode="popLayout" custom={stageDirection}>
                    <m.article
                      key={HARVEST_STAGE_FRAMES[activeStageIdx].day}
                      custom={stageDirection}
                      initial={{
                        opacity: 0,
                        x: stageDirection > 0 ? 28 : -28,
                        scale: 0.95,
                        rotate: stageDirection > 0 ? 1.5 : -1.5,
                      }}
                      animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
                      exit={{
                        opacity: 0,
                        x: stageDirection > 0 ? -72 : 72,
                        y: -8,
                        scale: 0.92,
                        rotate: stageDirection > 0 ? -3.5 : 3.5,
                      }}
                      transition={{ duration: 0.42, ease: EASE_OUT }}
                      className="relative w-full h-full rounded-2xl overflow-hidden border border-line shadow-lg bg-[#0A1615]"
                    >
                      <m.img
                        src={HARVEST_STAGE_FRAMES[activeStageIdx].image}
                        alt={HARVEST_STAGE_FRAMES[activeStageIdx].alt}
                        loading="eager"
                        initial={{ scale: 1 }}
                        animate={{ scale: 1.07 }}
                        transition={{ duration: 3.6, ease: 'linear' }}
                        className="w-full h-full object-cover"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                        aria-hidden="true"
                      />
                      <m.div
                        initial={{ opacity: 0, clipPath: 'inset(100% 0 0 0)', y: 8 }}
                        animate={{ opacity: 1, clipPath: 'inset(0% 0 0 0)', y: 0 }}
                        transition={{ duration: 0.36, delay: 0.08, ease: EASE_OUT }}
                        className="absolute inset-x-0 bottom-0 p-4 flex flex-col gap-0.5"
                      >
                        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#EDAE1C]">
                          {HARVEST_STAGE_FRAMES[activeStageIdx].day}
                        </span>
                        <span className="font-title text-[17px] font-bold text-white leading-snug">
                          {HARVEST_STAGE_FRAMES[activeStageIdx].title}
                        </span>
                      </m.div>
                    </m.article>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Harvest stages">
                  {HARVEST_STAGE_FRAMES.map((frame, idx) => (
                    <button
                      key={frame.day}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeStageIdx}
                      aria-label={`${frame.day}: ${frame.title}`}
                      onClick={() => selectStage(idx)}
                      className={`h-2 rounded-full transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        idx === activeStageIdx
                          ? 'w-6 bg-primary'
                          : 'w-2 bg-line hover:bg-text-muted'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setStageUserPaused((prev) => !prev)}
                  className="min-h-[32px] px-3 py-1 rounded-full bg-raised border border-line text-main font-mono text-[11px] inline-flex items-center gap-1.5 hover:border-primary transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <MaterialIcon name={stageUserPaused ? 'play_arrow' : 'pause'} size={14} />
                  <span>{stageUserPaused ? 'Play' : 'Pause'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Functionalities Under Photos (Mobile & Reduced Motion — matches Desktop tool list) */}
          {(!isDesktop || shouldReduceMotion) && (
            <nav
              aria-label="Terrace gardening tools"
              className="w-full flex flex-col divide-y divide-line border-y border-line pt-1"
            >
              {[
                ...(onOpenGarden
                  ? [
                      {
                        key: 'garden',
                        icon: 'potted_plant',
                        iconClass: 'text-accent-text',
                        title: 'My Garden Tracker',
                        desc: 'Log watering, compost, neem spray & growth stages',
                        onClick: onOpenGarden,
                      },
                    ]
                  : []),
                ...(onOpenChecklist
                  ? [
                      {
                        key: 'checklist',
                        icon: 'checklist',
                        iconClass: 'text-primary',
                        title: 'Day 1–30 Setup Checklist',
                        desc: 'Step-by-step protocol from cocopeat soak to harvest',
                        onClick: onOpenChecklist,
                      },
                    ]
                  : []),
                {
                  key: 'basics',
                  icon: 'menu_book',
                  iconClass: 'text-accent-text',
                  title: t.landing.browseBasicsCta,
                  desc: 'Visual interactive guide on sun, pots, soil, watering & neem care',
                  onClick: onBrowseBasics,
                },
                ...(onOpenCare
                  ? [
                      {
                        key: 'care',
                        icon: 'healing',
                        iconClass: 'text-primary',
                        title: t.nav.care,
                        desc: '5-second physical checks for yellow leaves, curl & pests',
                        onClick: onOpenCare,
                      },
                    ]
                  : []),
              ].map((tool) => (
                <button
                  key={tool.key}
                  type="button"
                  onClick={tool.onClick}
                  className="group text-left py-4 px-2 flex items-center justify-between gap-4 active:bg-raised/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <div className="flex items-start gap-3.5">
                    <MaterialIcon
                      name={tool.icon}
                      size={20}
                      className={`${tool.iconClass} mt-0.5 shrink-0`}
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-[16px] font-semibold text-main">
                        {tool.title}
                      </span>
                      <span className="font-body text-[13px] text-text-muted leading-snug">
                        {tool.desc}
                      </span>
                    </div>
                  </div>
                  <MaterialIcon
                    name="arrow_forward"
                    size={17}
                    className="text-text-muted shrink-0"
                  />
                </button>
              ))}
            </nav>
          )}
        </div>
        </div>
        </ParallaxSection>
      </section>

      {/* ===================================================================
          DEDICATED FOOTER
      =================================================================== */}
      <footer
        ref={footerRef}
        className="relative z-30 w-full border-t border-white/15 bg-[#0A1615] text-[#FAE4B5]/75"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: shouldReduceMotion ? 'auto' : 'smooth',
                })
              }
              className="flex items-center gap-2.5 text-left rounded-lg hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <BrandLogoMark size="sm" />
              <span className="font-display text-[18px] font-bold text-[#FAE4B5]">
                {t.appName}
              </span>
            </button>
            <p className="font-body text-[14px] text-white/65 max-w-xs leading-relaxed">
              {t.landing.eyebrow}. Practical soil weights, pot sizes, and plant care for home growers.
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 gap-8 font-label text-[13px] md:justify-self-end">
            <div className="flex flex-col items-start gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                Plan &amp; Track
              </span>
              <button
                type="button"
                onClick={onOpenExamples ?? onOpenPlanner}
                className="text-white/80 hover:text-white transition-colors"
              >
                {t.nav.planner}
              </button>
              {onOpenGrid && (
                <button
                  type="button"
                  onClick={onOpenGrid}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  Sun-Path Floorplan
                </button>
              )}
              {onOpenGarden && (
                <button
                  type="button"
                  onClick={onOpenGarden}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  My Garden Tracker
                </button>
              )}
              {onOpenChecklist && (
                <button
                  type="button"
                  onClick={onOpenChecklist}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  Setup Checklist
                </button>
              )}
            </div>

            <div className="flex flex-col items-start gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">
                Learn &amp; Care
              </span>
              <button
                type="button"
                onClick={onBrowseBasics}
                className="text-white/80 hover:text-white transition-colors"
              >
                {t.nav.basics}
              </button>
              {onOpenCare && (
                <button
                  type="button"
                  onClick={onOpenCare}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  {t.nav.care}
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
