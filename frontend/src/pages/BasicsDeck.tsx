import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import {
  ContainerDrainageVisual,
  PestCareVisual,
  SmartBuyingVisual,
  SoilLabVisual,
  SunFinderVisual,
  WateringSeedsVisual,
} from '../components/BasicsVisualModules';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { MaterialIcon } from '../components/MaterialIcon';
import { MaskRevealUp } from '../components/motion';
import { TerracePlanProvider, useTerracePlan } from '../context/TerracePlanContext';
import { useLang } from '../context/LangContext';
import { BasicsTopic } from '../types/garden';

type TopicFilter = 'all' | BasicsTopic;

interface BasicsDeckProps {
  embedded?: boolean;
  initialTopic?: TopicFilter;
}

const GUIDE_SECTIONS: { id: BasicsTopic; title: string; icon: string }[] = [
  { id: 'sun', title: 'Sunlight & Placement', icon: 'wb_sunny' },
  { id: 'containers', title: 'Containers & Drainage', icon: 'potted_plant' },
  { id: 'soil', title: 'Light Terrace Soil Mix', icon: 'compost' },
  { id: 'watering', title: 'Watering & Seed Starting', icon: 'water_drop' },
  { id: 'pests', title: 'Natural Pest Care', icon: 'shield' },
  { id: 'buying', title: 'Smart Nursery Buying', icon: 'shopping_bag' },
];

const CONTAINER_LABELS = {
  grow_bags: 'Grow Bags',
  terracotta: 'Terracotta',
  buckets: 'Buckets',
  self_watering: 'Self-Watering',
} as const;

const DEPTH_LABELS = {
  shallow: '6–8"',
  medium: '10–12"',
  deep: '14"+',
} as const;

const SOIL_LABELS = {
  standard: 'Standard Mix',
  herb: 'Herb Mix',
  lightweight: 'Lightweight Mix',
} as const;

function BasicsDeckContent({ embedded = false, initialTopic = 'sun' }: BasicsDeckProps) {
  const { t } = useLang();
  const shouldReduceMotion = useReducedMotion();
  const [activeTopic, setActiveTopic] = useState<BasicsTopic>(
    initialTopic === 'all' ? 'sun' : initialTopic
  );
  const [topicGroup, setTopicGroup] = useState<'all' | 'setup' | 'mix' | 'care'>('all');
  const [summaryOpenMobile, setSummaryOpenMobile] = useState(false);

  const {
    terraceCrops,
    containerType,
    depth,
    soilPreset,
    buyingChecklist,
    interactedSteps,
    markStepInteracted,
  } = useTerracePlan();

  const topics: { id: BasicsTopic; label: string; icon: string }[] = [
    { id: 'sun', label: t.basics.topicSun, icon: 'wb_sunny' },
    { id: 'containers', label: t.basics.topicContainers, icon: 'potted_plant' },
    { id: 'soil', label: t.basics.topicSoil, icon: 'compost' },
    { id: 'watering', label: t.basics.topicWatering, icon: 'water_drop' },
    { id: 'pests', label: t.basics.topicPests, icon: 'shield' },
    { id: 'buying', label: t.basics.topicBuying, icon: 'shopping_bag' },
  ];

  const activeIndex = GUIDE_SECTIONS.findIndex((s) => s.id === activeTopic);
  const currentSection = GUIDE_SECTIONS[activeIndex] ?? GUIDE_SECTIONS[0];
  const progressRatio = interactedSteps.length / GUIDE_SECTIONS.length;

  const handleSelectTopic = (id: BasicsTopic) => {
    markStepInteracted(id);
    setActiveTopic(id);
  };

  const goPrev = () => {
    if (activeIndex > 0) {
      const prevId = GUIDE_SECTIONS[activeIndex - 1].id;
      markStepInteracted(prevId);
      setActiveTopic(prevId);
    }
  };

  const handleSaveAndContinue = () => {
    markStepInteracted(currentSection.id);
    if (activeIndex < GUIDE_SECTIONS.length - 1) {
      const nextId = GUIDE_SECTIONS[activeIndex + 1].id;
      markStepInteracted(nextId);
      setActiveTopic(nextId);
    }
  };

  useEffect(() => {
    if (embedded) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') handleSaveAndContinue();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const renderVisualModule = (topic: BasicsTopic) => {
    switch (topic) {
      case 'sun':
        return <SunFinderVisual compact={embedded} />;
      case 'containers':
        return <ContainerDrainageVisual />;
      case 'soil':
        return <SoilLabVisual />;
      case 'watering':
        return <WateringSeedsVisual />;
      case 'pests':
        return <PestCareVisual />;
      case 'buying':
        return <SmartBuyingVisual />;
    }
  };

  const isLastStep = activeIndex >= GUIDE_SECTIONS.length - 1;
  const isCurrentDone = interactedSteps.includes(currentSection.id);

  const summaryText = `${terraceCrops.length} ${
    terraceCrops.length === 1 ? 'Crop' : 'Crops'
  } · ${DEPTH_LABELS[depth]} ${CONTAINER_LABELS[containerType]} · ${
    SOIL_LABELS[soilPreset]
  } · ${buyingChecklist.length} ${buyingChecklist.length === 1 ? 'Item' : 'Items'} Ready`;

  const RootTag = embedded ? 'div' : 'main';

  return (
    <RootTag
      className={
        embedded
          ? 'w-full flex flex-col gap-4'
          : 'step-enter w-full bg-page min-h-[100dvh] flex flex-col'
      }
    >
      <div
        className={
          embedded
            ? 'w-full flex flex-col gap-4'
            : 'w-full max-w-2xl lg:max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-4 lg:pb-8 flex flex-col gap-5 flex-1'
        }
      >
        {!embedded && (
          <header className="flex flex-col gap-1.5 pb-4 border-b border-line">
            <h1 className="font-display font-extrabold tracking-[-0.02em] text-[26px] sm:text-[34px] text-text-main text-balance leading-[1.18]">
              <MaskRevealUp delay={40} stagger={70}>
                {t.basics.heading}
              </MaskRevealUp>
            </h1>
            <p className="font-body text-[14px] sm:text-[15.5px] text-text-muted max-w-2xl text-pretty">
              {t.basics.subheading}
            </p>
          </header>
        )}

        {/* Open Hairline "My Terrace Plan" Summary Strip */}
        {!embedded && (
          <div className="pb-4 border-b border-line flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <MaterialIcon name="yard" size={18} className="text-secondary shrink-0" />
                <div>
                  <div className="font-label text-[12.5px] font-semibold text-text-main">My Terrace Plan</div>
                  <div className="hidden sm:block font-body text-[12.5px] text-text-muted">
                    {summaryText}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] font-bold text-secondary tabular-nums">
                  <AnimatedNumber value={interactedSteps.length} />/{GUIDE_SECTIONS.length} steps
                </span>
                <button
                  type="button"
                  onClick={() => setSummaryOpenMobile((v) => !v)}
                  className="sm:hidden px-2.5 py-1 rounded-lg guide-subcard font-label text-[11.5px] text-text-main inline-flex items-center gap-1"
                >
                  <span>{summaryOpenMobile ? 'Hide' : 'View'}</span>
                  <MaterialIcon
                    name={summaryOpenMobile ? 'expand_less' : 'expand_more'}
                    size={15}
                  />
                </button>
              </div>
            </div>

            {summaryOpenMobile && (
              <div className="sm:hidden font-body text-[12.5px] text-text-muted pt-1 border-t border-line">
                {summaryText}
              </div>
            )}

            <div className="w-full h-1.5 rounded-full bg-progress-track overflow-hidden">
              <div
                className="progress-fill h-full w-full rounded-full bg-secondary"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
          </div>
        )}

        {/* jiro.build Category Filter Strip + Topic Pills */}
        <div className="flex flex-col gap-3">
          <div
            role="group"
            aria-label="Filter guide chapters"
            className="inline-flex self-start p-1 rounded-full bg-raised border border-border overflow-x-auto max-w-full"
          >
            {(
              [
                { id: 'all', label: 'All (6)' },
                { id: 'setup', label: 'Sun & Pots' },
                { id: 'mix', label: 'Soil & Water' },
                { id: 'care', label: 'Care & Buying' },
              ] as const
            ).map((grp) => {
              const isGroupActive = topicGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  aria-pressed={isGroupActive}
                  onClick={() => {
                    setTopicGroup(grp.id);
                    const groupMap: Record<typeof grp.id, BasicsTopic[]> = {
                      all: ['sun', 'containers', 'soil', 'watering', 'pests', 'buying'],
                      setup: ['sun', 'containers'],
                      mix: ['soil', 'watering'],
                      care: ['pests', 'buying'],
                    };
                    const allowed = groupMap[grp.id];
                    if (!allowed.includes(activeTopic)) {
                      handleSelectTopic(allowed[0]);
                    }
                  }}
                  className={`relative h-8 px-3.5 rounded-full whitespace-nowrap font-label text-[12px] transition-colors ${
                    isGroupActive
                      ? 'font-semibold text-on-primary'
                      : 'font-medium text-text-muted hover:text-text-main'
                  }`}
                >
                  {isGroupActive && (
                    <m.span
                      layoutId="basics-group-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{grp.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative">
            <nav
              aria-label={t.basics.heading}
              className="flex items-center gap-2 overflow-x-auto scroll-smooth pb-1 pr-10"
            >
              {topics
                .filter((topic) => {
                  if (topicGroup === 'all') return true;
                  if (topicGroup === 'setup') return topic.id === 'sun' || topic.id === 'containers';
                  if (topicGroup === 'mix') return topic.id === 'soil' || topic.id === 'watering';
                  return topic.id === 'pests' || topic.id === 'buying';
                })
                .map((topic) => {
                  const isActive = activeTopic === topic.id;
                  const isDone = interactedSteps.includes(topic.id);
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectTopic(topic.id)}
                      className={`relative shrink-0 whitespace-nowrap min-h-[40px] px-4 rounded-full font-label text-[13px] inline-flex items-center gap-1.5 transition-colors ${
                        isActive
                          ? 'text-on-primary'
                          : 'guide-card text-text-main hover:border-primary'
                      }`}
                    >
                      {isActive && (
                        <m.span
                          layoutId="basicsTopicActivePill"
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                      <MaterialIcon
                        name={isDone && !isActive ? 'check_circle' : topic.icon}
                        size={15}
                        filled={isDone && !isActive}
                        className={`relative z-10 ${
                          isActive ? 'text-on-primary' : isDone ? 'text-secondary' : 'text-text-muted'
                        }`}
                      />
                      <span className="relative z-10">{topic.label}</span>
                    </button>
                  );
                })}
            </nav>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-1 w-10 bg-gradient-to-l from-page to-transparent lg:hidden"
            />
          </div>
        </div>

        {/* Single focused visual guide */}
        <AnimatePresence mode="wait" initial={false}>
          <m.section
            key={currentSection.id}
            aria-label={currentSection.title}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-4 flex-1"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-title-lg text-text-main inline-flex items-center gap-2">
                <MaterialIcon name={currentSection.icon} size={22} className="text-primary" />
                <span>{currentSection.title}</span>
              </h2>
              {isCurrentDone && (
                <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-[11.5px] inline-flex items-center gap-1">
                  <MaterialIcon name="check" size={13} />
                  <span>Saved</span>
                </span>
              )}
            </div>
            {renderVisualModule(currentSection.id)}
          </m.section>
        </AnimatePresence>

        {/* Actionable Footer (sticky on mobile, static on desktop) */}
        <footer className="sticky bottom-0 z-20 -mx-4 px-4 py-3 bg-page/95 backdrop-blur-md border-t border-line lg:static lg:mx-0 lg:px-0 lg:py-2 lg:bg-transparent lg:backdrop-blur-none lg:border-t-0 flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-[12px] font-label text-text-muted tabular-nums">
            <span>
              Step <AnimatedNumber value={activeIndex + 1} /> of {GUIDE_SECTIONS.length}
            </span>
            <span>
              <AnimatedNumber value={interactedSteps.length} /> of {GUIDE_SECTIONS.length} explored
            </span>
          </div>

          <div
            className="w-full h-1.5 rounded-full bg-progress-track overflow-hidden"
            role="progressbar"
            aria-label="Basics guide progress"
            aria-valuenow={activeIndex + 1}
            aria-valuemin={1}
            aria-valuemax={GUIDE_SECTIONS.length}
          >
            <div
              className="progress-fill h-full w-full rounded-full bg-progress-fill-color"
              style={{ transform: `scaleX(${(activeIndex + 1) / GUIDE_SECTIONS.length})` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-0.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={activeIndex <= 0}
              className="min-h-[42px] px-4 py-2 rounded-xl guide-card font-label text-[13.5px] text-text-main disabled:opacity-40 hover:border-primary inline-flex items-center gap-1.5"
            >
              <MaterialIcon name="arrow_back" size={16} />
              <span>{t.basics.prevButton}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAndContinue}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-primary text-on-primary font-label text-[13.5px] hover:bg-primary-hover transition-colors shadow-sm inline-flex items-center gap-1.5"
            >
              <span>
                {isLastStep ? 'Guide Completed' : 'Save & Continue'}
              </span>
              <MaterialIcon name={isLastStep ? 'check' : 'arrow_forward'} size={16} />
            </button>
          </div>
        </footer>
      </div>
    </RootTag>
  );
}

export function BasicsDeck(props: BasicsDeckProps) {
  return (
    <TerracePlanProvider>
      <BasicsDeckContent {...props} />
    </TerracePlanProvider>
  );
}
