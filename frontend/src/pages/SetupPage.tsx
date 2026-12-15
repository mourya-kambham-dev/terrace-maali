import { m } from 'framer-motion';
import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { BudgetTier, Season, StartMode, SunlightBand } from '../types/garden';

interface SetupPageProps {
  startMode: StartMode;
  budgetTier: BudgetTier;
  sunlightBand: SunlightBand;
  onChangeStartMode: (mode: StartMode) => void;
  onChangeBudgetTier: (tier: BudgetTier) => void;
  onChangeSunlightBand: (band: SunlightBand) => void;
  onNext: () => void;
  onOpenCare?: () => void;
}

export function SetupPage({
  startMode,
  sunlightBand,
  onChangeStartMode,
  onChangeSunlightBand,
  onNext,
  onOpenCare,
}: SetupPageProps) {
  const { t } = useLang();
  const { season, setSeason } = usePlanner();

  const startModeOptions: {
    id: StartMode;
    title: string;
    tag: string;
    iconName: string;
    iconClass: string;
  }[] = [
    {
      id: 'scratch',
      title: 'Need grow bags + soil',
      tag: 'Starting fresh or adding pots',
      iconName: 'shopping_bag',
      iconClass: 'text-selected-border',
    },
    {
      id: 'existing',
      title: 'I already have pots',
      tag: 'Only need soil & compost',
      iconName: 'potted_plant',
      iconClass: 'text-accent-text',
    },
  ];

  const sunlightOptions: {
    id: SunlightBand;
    label: string;
    hours: string;
    shortName: string;
    iconName: string;
  }[] = [
    { id: 'full', label: t.setup.sunFull, hours: '6+ hrs', shortName: 'Sunny', iconName: 'wb_sunny' },
    { id: 'partial', label: t.setup.sunPartial, hours: '3–5 hrs', shortName: 'Medium', iconName: 'partly_cloudy_day' },
    { id: 'shade', label: t.setup.sunShade, hours: '<3 hrs', shortName: 'Shady', iconName: 'cloud' },
  ];

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between">
      <PageHeroHeader
        compact
        title="Quick terrace check"
        subtitle="Two fast answers so we only suggest crops, bag sizes, and soil weights that fit your spot."
        imageUrl={PAGE_HERO_IMAGES.planner}
        imageAlt="Sunlit terrace nursery plants"
      />

      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-4">
        <div
          className="w-full h-1.5 rounded-full bg-progress-track overflow-hidden"
          role="progressbar"
          aria-valuenow={50}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.setup.progressAriaLabel}
        >
          <div
            className="progress-fill h-full w-full rounded-full bg-progress-fill-color"
            style={{ transform: 'scaleX(0.5)' }}
          />
        </div>
      </div>

      <main className="flex-1 flex flex-col gap-4 px-4 sm:px-6 py-4 w-full max-w-2xl mx-auto">

        {onOpenCare && (
          <div className="warm-card-tinted rounded-xl p-3.5 border border-border flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-label text-label-md text-text-primary">
                Already have plants growing?
              </div>
              <p className="font-body text-[12px] text-text-muted leading-snug">
                Skip buying—get stage care &amp; fix yellow leaves or pests.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCare}
              className="shrink-0 min-h-[38px] px-3 py-1.5 rounded-lg bg-surface border border-border font-label text-[12px] text-accent-text hover:border-selected-border transition-colors"
            >
              Care &amp; Fix →
            </button>
          </div>
        )}

        {/* Question 1: Pots */}
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.03 }}
          className="flex flex-col gap-2"
        >
          <span className="font-label text-label-md text-text-primary">
            1. Do you need grow bags?
          </span>
          <div
            className="grid grid-cols-2 gap-2.5"
            role="radiogroup"
            aria-label={t.setup.startModeGroupLabel}
          >
            {startModeOptions.map((option) => {
              const isSelected = startMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onChangeStartMode(option.id)}
                  className="relative w-full min-h-[104px] text-left rounded-xl p-3.5 flex flex-col justify-between gap-2 warm-card transition-colors duration-150 hover:border-primary active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {isSelected && (
                    <m.span
                      layoutId="setupModeActiveRing"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="pointer-events-none absolute inset-0 rounded-xl border-2 border-primary"
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex items-center justify-between w-full">
                    <div
                      className="w-9 h-9 rounded-lg bg-raised border border-border flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <MaterialIcon name={option.iconName} size={20} className={option.iconClass} />
                    </div>
                    {isSelected && (
                      <span
                        className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0"
                        aria-hidden="true"
                      >
                        <MaterialIcon name="check" size={13} weight={700} />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-body-md font-bold text-text-primary leading-snug">
                      {option.title}
                    </span>
                    <span className="font-label text-xs text-text-muted leading-tight">
                      {option.tag}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </m.div>

        {/* Question 2: Daily sunlight */}
        <m.article
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.08 }}
          className="warm-card rounded-xl p-3.5 flex flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <MaterialIcon name="wb_sunny" size={18} filled className="text-icon-gold" />
            <span className="font-label text-label-md text-text-primary">
              2. How much direct sunlight hits your spot?
            </span>
          </div>
          <div
            className="grid grid-cols-3 gap-2"
            role="radiogroup"
            aria-label={t.setup.sunlightGroupLabel}
          >
            {sunlightOptions.map((option) => {
              const isSelected = sunlightBand === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={option.label}
                  onClick={() => onChangeSunlightBand(option.id)}
                  className={`min-h-[60px] px-2 py-1.5 rounded-lg font-label tabular-nums flex flex-col items-center justify-center gap-0.5 text-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-raised text-text-primary border border-border hover:border-primary'
                  }`}
                >
                  <MaterialIcon
                    name={option.iconName}
                    size={19}
                    filled={isSelected}
                    className={isSelected ? 'text-on-primary' : 'text-icon-gold'}
                  />
                  <span className="text-xs sm:text-label-md font-bold leading-tight">
                    {option.hours}
                  </span>
                  <span className={`text-xs leading-tight ${isSelected ? 'opacity-90' : 'text-text-muted'}`}>
                    {option.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </m.article>

        {/* Question 3: Season */}
        <m.article
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.12 }}
          className="warm-card rounded-xl p-3.5 flex flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <MaterialIcon name="thermostat" size={18} className="text-accent-text" />
            <span className="font-label text-label-md text-text-primary">
              3. What season are you planting in?
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Planting season">
            {(
              [
                { id: 'summer', label: 'Summer', sub: '35–44°C' },
                { id: 'monsoon', label: 'Monsoon', sub: 'Heavy rain' },
                { id: 'winter', label: 'Winter', sub: 'Mild sun' },
              ] as { id: Season; label: string; sub: string }[]
            ).map((opt) => {
              const isSelected = season === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSeason(opt.id)}
                  className={`min-h-[54px] px-2 py-1.5 rounded-lg font-label flex flex-col items-center justify-center gap-0.5 text-center transition-colors ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-raised text-text-primary border border-border hover:border-primary'
                  }`}
                >
                  <span className="text-xs sm:text-label-md font-bold leading-tight">
                    {opt.label}
                  </span>
                  <span className={`text-[11px] leading-tight ${isSelected ? 'opacity-90' : 'text-text-muted'}`}>
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </m.article>
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-4 sm:px-6 py-3.5">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={onNext}
            className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>{t.setup.nextButton}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
