import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { BrandLogoMark } from '../components/BrandMark';
import { MaterialIcon } from '../components/MaterialIcon';
import { useLang } from '../context/LangContext';

const COVER_HERO_IMAGE =
  'https://images.unsplash.com/photo-1774979163719-26b41c6c8c05?auto=format&fit=crop&w=1800&q=80';
const NURSERY_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1775681150219-b3d45dcd03f2?auto=format&fit=crop&w=1400&q=80';
const SAFETY_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1635184494625-f2f8c8c0c9e7?auto=format&fit=crop&w=1400&q=80';
const SPECS_CHAPTER_IMAGE =
  'https://images.unsplash.com/photo-1701270631125-a17435ed3976?auto=format&fit=crop&w=1400&q=80';
const CARE_WATERING_IMAGE =
  'https://images.unsplash.com/photo-1562778380-180f296dd897?auto=format&fit=crop&w=1400&q=80';
const HARVEST_BASKET_IMAGE =
  'https://images.unsplash.com/photo-1752917680382-3ac274d84103?auto=format&fit=crop&w=1400&q=80';

interface LandingPageProps {
  onOpenPlanner: () => void;
  onBrowseBasics: () => void;
  onOpenCare?: () => void;
  onOpenExamples?: () => void;
}

const NURSERY_HIGHLIGHTS = [
  { metric: '9–18 in', label: 'Pot size matched to plant' },
  { metric: 'Soil + Coco + Compost', label: 'Light mix, never plain mud' },
  { metric: 'Live Rates', label: 'Verify online before paying' },
] as const;

const SLAB_SPEC_TAGS = [
  '260+ GSM UV HDPE Bags',
  'Washed Low-EC Cocopeat',
  '2-in Brick / Drain Risers',
] as const;

const CARE_MILESTONES = [
  { day: 'Day 01', title: 'Soak cocopeat & check drain holes' },
  { day: 'Day 03', title: 'Quick seed test & shade prep' },
  { day: 'Day 14', title: 'Knuckle moisture check & compost' },
  { day: 'Day 30+', title: '5-second leaf & pest fix' },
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
}: LandingPageProps) {
  const { t } = useLang();
  const shouldReduceMotion = useReducedMotion();
  const isDesktop = useIsDesktopViewport();

  const heroSectionRef = useRef<HTMLElement>(null);
  const soilPhotoRef = useRef<HTMLDivElement>(null);
  const safetySectionRef = useRef<HTMLElement>(null);
  const safetyPhotoRef = useRef<HTMLDivElement>(null);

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
  const brandLetters = Array.from(t.appName);

  return (
    <div className="w-full bg-page">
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
            initial={shouldReduceMotion ? false : { scale: 1.04 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/50 to-black/85"
            aria-hidden="true"
          />

          {/* Hero Split Stage: Left Story + Right Two Path Cards (Desktop 12-col / Mobile Stacked) */}
          <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Brand + Headline + Subtext */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-5 sm:gap-6">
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
                  className="font-display text-[30px] sm:text-[42px] lg:text-[52px] leading-[1.1] tracking-[-0.025em] font-extrabold text-white text-balance max-w-2xl pb-2 -mb-2"
                >
                  {t.landing.headline}
                </m.h1>
              </div>

              <m.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.34, ease: EASE_OUT }}
                className="font-body text-[15px] sm:text-[18px] leading-[1.55] text-white/85 max-w-xl text-pretty"
              >
                {t.landing.subheadline}
              </m.p>

              <m.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, delay: 0.38, ease: EASE_OUT }}
                className="flex items-center justify-center lg:justify-start"
              >
                <button
                  type="button"
                  onClick={scrollToDetails}
                  className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/25 text-white/95 hover:bg-white/20 hover:text-white font-label text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Wanna become a Maali? See how</span>
                </button>
              </m.div>
            </div>

            {/* Right Column: Two Plain-English "Start Here" Path Cards */}
            <div className="lg:col-span-5 flex flex-col gap-3.5 w-full max-w-lg mx-auto lg:max-w-none">
              <m.button
                type="button"
                onClick={onOpenPlanner}
                initial={shouldReduceMotion ? false : { y: 12 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
                style={{ WebkitBackdropFilter: 'blur(12px)' }}
                className="group w-full text-left rounded-2xl bg-black/45 backdrop-blur-md border border-white/25 hover:border-[#EDAE1C]/80 hover:bg-black/55 p-5 sm:p-6 flex flex-col gap-2.5 shadow-2xl transition-colors active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-btn-primary-bg text-btn-primary-text font-label text-[11px] uppercase tracking-wide">
                    <MaterialIcon name="potted_plant" size={14} />
                    <span>New Garden</span>
                  </span>
                  <MaterialIcon
                    name="arrow_forward"
                    size={18}
                    weight={600}
                    className="text-white/80 transition-transform duration-150 group-hover:translate-x-1 group-hover:text-white"
                  />
                </div>
                <h2 className="font-title text-[19px] sm:text-[21px] font-bold text-white leading-snug">
                  {t.landing.openPlannerCta.replace(/\s*→$/, '')}
                </h2>
                <p className="font-body text-[14px] text-white/80 leading-relaxed">
                  Pick your plants &amp; sunlight to get exact pot sizes, light soil weights, and a nursery shopping list.
                </p>
              </m.button>

              {onOpenCare ? (
                <m.button
                  type="button"
                  onClick={onOpenCare}
                  initial={shouldReduceMotion ? false : { y: 16 }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT }}
                  style={{ WebkitBackdropFilter: 'blur(12px)' }}
                  className="group w-full text-left rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 hover:border-[#76B5B0]/80 hover:bg-white/20 p-5 sm:p-6 flex flex-col gap-2.5 shadow-xl transition-colors active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#76B5B0]/25 border border-[#76B5B0]/40 text-[#A7D2CE] font-label text-[11px] uppercase tracking-wide">
                      <MaterialIcon name="healing" size={14} />
                      <span>Existing Plants</span>
                    </span>
                  </div>
                  <h2 className="font-title text-[19px] sm:text-[21px] font-bold text-white leading-snug">
                    {t.landing.openCareCta}
                  </h2>
                  <p className="font-body text-[14px] text-white/80 leading-relaxed">
                    Yellow leaves, curling tips, or slow growth? Run a 5-second check and get a 48-hour recovery plan.
                  </p>
                </m.button>
              ) : (
                <button
                  type="button"
                  onClick={scrollToDetails}
                  style={{ WebkitBackdropFilter: 'blur(12px)' }}
                  className="group w-full text-left rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 hover:border-white/40 hover:bg-white/20 p-5 sm:p-6 flex items-center justify-between gap-3 shadow-xl transition-colors"
                >
                  <span className="font-title text-[17px] font-bold text-white">
                    See How It Works
                  </span>
                </button>
              )}
            </div>
          </div>
        </m.div>
      </section>

      {/* ===================================================================
          PAGE 2 · Nursery Preparation & What to Know Before Buying
          Desktop: CoMinVi expanding frame reveal on scroll
          Mobile:  ICOMAT bottom-to-top crisp mask wipe
      =================================================================== */}
      <section
        id="landing-details"
        className="scroll-mt-14 min-h-[100dvh] w-full bg-page text-main border-t border-line/60 flex items-center"
      >
        <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Nursery Visual Column */}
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
                  src={NURSERY_CHAPTER_IMAGE}
                  alt="Rows of healthy potted plants inside a plant nursery"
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
                      Before You Shop
                    </span>
                    <p className="font-title text-[18px] sm:text-[20px] font-bold text-white leading-snug mt-0.5">
                      Walk into any nursery with exact quantities
                    </p>
                  </div>
                </div>
              </m.div>
            </div>

            {/* Editorial Copy, 3 Scannable Facts & Redirect Button */}
            <m.div {...revealProps} className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-7">
              <header className="flex flex-col gap-3">
                <h2 className="font-display text-[30px] sm:text-[38px] lg:text-[44px] leading-[1.1] tracking-[-0.025em] font-extrabold text-main text-balance">
                  Know every kilo and cost before you visit a nursery.
                </h2>

                <p className="font-body text-[16px] sm:text-[17px] leading-[1.6] text-text-muted text-pretty">
                  Skip guesswork and oversold soil bags. See the right container sizes, light potting blend, and verified store prices for your plants.
                </p>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-line py-5">
                {NURSERY_HIGHLIGHTS.map((item) => (
                  <div key={item.metric} className="flex flex-col gap-0.5">
                    <span className="font-mono text-[15px] font-bold text-main">
                      {item.metric}
                    </span>
                    <span className="font-body text-[13px] text-text-muted leading-snug">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenExamples ?? onOpenPlanner}
                  className="group w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-md shadow-md inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>See Example Costs, Soil Math &amp; Live Prices</span>
                  <MaterialIcon
                    name="arrow_forward"
                    size={17}
                    weight={600}
                    className="transition-transform duration-150 group-hover:translate-x-1"
                  />
                </button>
              </div>
            </m.div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          PAGE 3 · Roof Wet-Load Poster & Orchid Photo Collage
          Heroic saturated load number + visual specs pills (zero text wall)
      =================================================================== */}
      <section
        ref={safetySectionRef}
        className="relative min-h-[100dvh] w-full bg-[#0A1615] text-[#F5EFE4] border-t border-white/10 overflow-hidden flex items-center"
      >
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
                  <span className="font-display text-[56px] sm:text-[72px] font-extrabold text-white leading-none tabular-nums">
                    ~56.5 kg
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#76B5B0]/20 border border-[#76B5B0]/40 text-[#A7D2CE] font-label text-[13px]">
                    Slab Safe
                  </span>
                </div>
              </div>

              <h2 className="font-display text-[32px] sm:text-[42px] lg:text-[48px] leading-[1.08] tracking-[-0.025em] font-extrabold text-white text-balance">
                Engineered for your roof slab.
              </h2>

              <p className="font-body text-[17px] sm:text-[18px] leading-[1.6] text-white/75 max-w-xl text-pretty">
                Rainwater doubles pot weight. We calculate your total roof load upfront and pair every bag with parapet riser spacing.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                {SLAB_SPEC_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-2 rounded-full bg-white/10 border border-white/15 font-mono text-[12px] text-[#F5EFE4]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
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
      </section>

      {/* ===================================================================
          PAGE 4 · Minimalist Editorial Timeline & Closing Invitation
          Zero cards — open hairline step strip + centered CTA
      =================================================================== */}
      <section className="relative overflow-hidden min-h-[100dvh] w-full bg-surface text-main border-t border-line flex items-center">
        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16 lg:py-20 flex flex-col items-center gap-8 sm:gap-10">
          <m.div
            {...revealProps}
            className="flex flex-col items-center text-center gap-5 max-w-2xl"
          >
            <h2 className="font-display text-[34px] sm:text-[44px] lg:text-[52px] leading-[1.08] tracking-[-0.025em] font-extrabold text-main text-balance">
              From Day 1 soaking to your first harvest.
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="group w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg shadow-lg inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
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
                className="w-full sm:w-auto min-h-[52px] px-6 py-3 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-raised transition-colors"
              >
                <MaterialIcon name="menu_book" size={18} />
                <span>{t.landing.browseBasicsCta}</span>
              </button>
            </div>
          </m.div>

          {/* Two-Frame Visual Story: Daily Care -> Fresh Home Harvest */}
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
              className="md:col-span-5 relative overflow-hidden rounded-2xl aspect-[16/10] md:aspect-auto md:h-[220px] lg:h-[240px] border border-line shadow-md"
            >
              <img
                src={CARE_WATERING_IMAGE}
                alt="Tending and watering potted herbs and greens"
                loading="eager"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span className="absolute left-4 bottom-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/90">
                Day 1–20 · Root &amp; Leaf Care
              </span>
            </m.div>

            <m.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
              className="md:col-span-7 relative overflow-hidden rounded-2xl aspect-[16/10] md:aspect-auto md:h-[220px] lg:h-[240px] border border-line shadow-md"
            >
              <img
                src={HARVEST_BASKET_IMAGE}
                alt="Freshly harvested homegrown tomatoes and vegetables in a basket"
                loading="eager"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span className="absolute left-4 bottom-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/90">
                Day 30+ · Kitchen Harvest
              </span>
            </m.div>
          </div>

          {/* Borderless Hairline Timeline (No Cards) */}
          <ol className="w-full grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 border-t border-line pt-8">
            {CARE_MILESTONES.map((item, idx) => (
              <m.li
                key={item.day}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.4, delay: idx * 0.07, ease: EASE_OUT }}
                className="flex flex-col gap-1.5"
              >
                <span className="font-mono text-[13px] font-bold tracking-wide text-primary tabular-nums">
                  {item.day}
                </span>
                <span className="font-title text-[16px] sm:text-[17px] font-bold text-main leading-snug">
                  {item.title}
                </span>
              </m.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===================================================================
          DEDICATED FOOTER
      =================================================================== */}
      <footer className="w-full border-t border-white/15 bg-[#0A1615] text-white/75">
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
              <span className="font-display text-[18px] font-bold text-white">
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
                Start
              </span>
              <button
                type="button"
                onClick={onOpenPlanner}
                className="text-white/80 hover:text-white transition-colors"
              >
                {t.nav.planner}
              </button>
              {onOpenExamples && (
                <button
                  type="button"
                  onClick={onOpenExamples}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  Examples &amp; Prices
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
