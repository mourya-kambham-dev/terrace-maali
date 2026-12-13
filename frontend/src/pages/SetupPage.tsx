import { m } from 'framer-motion';
import { MaterialIcon } from '../components/MaterialIcon';
import { useLang } from '../context/LangContext';
import { BudgetTier, StartMode, SunlightBand } from '../types/garden';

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
  budgetTier,
  sunlightBand,
  onChangeStartMode,
  onChangeBudgetTier,
  onChangeSunlightBand,
  onNext,
  onOpenCare,
}: SetupPageProps) {
  const { t } = useLang();

  const startModeOptions: {
    id: StartMode;
    title: string;
    tag: string;
    iconName: string;
    iconClass: string;
  }[] = [
    {
      id: 'scratch',
      title: t.setup.scratchTitle,
      tag: t.setup.scratchTag,
      iconName: 'shopping_bag',
      iconClass: 'text-selected-border',
    },
    {
      id: 'existing',
      title: t.setup.existingTitle,
      tag: t.setup.existingTag,
      iconName: 'potted_plant',
      iconClass: 'text-accent-text',
    },
  ];

  const budgetOptions: {
    id: BudgetTier;
    label: string;
    shortTitle: string;
    shortRange: string;
    helper: string;
  }[] = [
    {
      id: 'starter',
      label: t.setup.budgetStarter,
      shortTitle: 'Starter',
      shortRange: '<₹1,000',
      helper: t.setup.budgetHelperStarter,
    },
    {
      id: 'balanced',
      label: t.setup.budgetBalanced,
      shortTitle: 'Balanced',
      shortRange: '₹1k–2.5k',
      helper: t.setup.budgetHelperBalanced,
    },
    {
      id: 'full',
      label: t.setup.budgetFull,
      shortTitle: 'Full',
      shortRange: '₹2,500+',
      helper: t.setup.budgetHelperFull,
    },
  ];

  const sunlightOptions: {
    id: SunlightBand;
    label: string;
    hours: string;
    shortName: string;
    iconName: string;
  }[] = [
    { id: 'full', label: t.setup.sunFull, hours: '6+ hrs', shortName: 'Full Sun', iconName: 'wb_sunny' },
    { id: 'partial', label: t.setup.sunPartial, hours: '3–5 hrs', shortName: 'Partial', iconName: 'partly_cloudy_day' },
    { id: 'shade', label: t.setup.sunShade, hours: '<3 hrs', shortName: 'Shade', iconName: 'cloud' },
  ];

  const activeModeTitle =
    startModeOptions.find((option) => option.id === startMode)?.title ?? t.setup.scratchTitle;
  const activeBudget =
    budgetOptions.find((option) => option.id === budgetTier) ?? budgetOptions[0];
  const activeSunLabel =
    sunlightOptions.find((option) => option.id === sunlightBand)?.label ?? t.setup.sunFull;

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-2xl mx-auto">
      <header className="w-full bg-bg px-4 sm:px-6 pt-4 pb-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-headline text-title-lg text-text-primary">
            {t.appName}
          </span>
          <span className="font-label text-label-md text-text-muted tabular-nums">
            {t.setup.stepLabel}
          </span>
        </div>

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
      </header>

      <main className="flex-1 flex flex-col gap-3.5 px-4 sm:px-6 py-2.5 w-full">
        <section className="flex flex-col gap-2">
          <h1 className="font-display text-headline-lg md:text-display-lg-mobile text-text-primary text-balance">
            {t.setup.heading}
          </h1>

          {/* Live setup summary */}
          <div
            aria-live="polite"
            className="warm-card-tinted rounded-xl px-3.5 py-2.5 flex flex-col gap-0.5"
          >
            <p className="font-label text-label-md text-text-primary leading-snug">
              {activeModeTitle} · {activeBudget.shortTitle} ({activeBudget.shortRange}) · {activeSunLabel}
            </p>
            <p className="font-body text-xs sm:text-body-md text-text-muted leading-snug">
              {activeBudget.helper}
            </p>
          </div>
        </section>

        {/* Starting mode: 2-column compact tile pair (staged focus) */}
        <m.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.03 }}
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
                className="relative w-full min-h-[112px] text-left rounded-xl p-3.5 flex flex-col justify-between gap-2.5 warm-card transition-colors duration-150 hover:border-primary active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
                    className="w-10 h-10 rounded-lg bg-raised border border-border flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <MaterialIcon name={option.iconName} size={22} className={option.iconClass} />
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
        </m.div>

        {onOpenCare && (
          <div className="warm-card rounded-xl p-3.5 border-l-4 border-l-accent-text flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-label text-label-md text-text-primary">
                {t.setup.midGardenPrompt}
              </div>
              <p className="font-body text-[12px] text-text-muted leading-snug">
                {t.setup.midGardenDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenCare}
              className="shrink-0 min-h-[38px] px-3 py-1.5 rounded-lg bg-raised border border-border font-label text-[12px] text-accent-text hover:border-selected-border transition-colors"
            >
              {t.setup.midGardenCta}
            </button>
          </div>
        )}

        {/* Budget tier: equal-width 3-column segmented strip */}
        <m.article
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.08 }}
          className="warm-card rounded-xl p-3.5 flex flex-col gap-2"
        >
          <span className="font-label text-label-md text-text-primary">
            {t.setup.budgetLabel}
          </span>
          <div
            className="grid grid-cols-3 gap-2"
            role="radiogroup"
            aria-label={t.setup.budgetGroupLabel}
          >
            {budgetOptions.map((option) => {
              const isSelected = budgetTier === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={option.label}
                  onClick={() => onChangeBudgetTier(option.id)}
                  className={`min-h-[52px] px-2 py-1.5 rounded-lg font-label tabular-nums flex flex-col items-center justify-center text-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-raised text-text-primary border border-border hover:border-primary'
                  }`}
                >
                  <span className="text-xs sm:text-label-md font-bold leading-tight">
                    {option.shortTitle}
                  </span>
                  <span className={`text-xs leading-tight ${isSelected ? 'opacity-90' : 'text-text-muted'}`}>
                    {option.shortRange}
                  </span>
                </button>
              );
            })}
          </div>
        </m.article>

        {/* Daily sunlight: equal-width 3-column visual sun tiles */}
        <m.article
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, delay: 0.13 }}
          className="warm-card rounded-xl p-3.5 flex flex-col gap-2"
        >
          <div className="flex items-center gap-2">
            <MaterialIcon name="wb_sunny" size={18} filled className="text-icon-gold" />
            <span className="font-label text-label-md text-text-primary">
              {t.setup.sunlightLabel}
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
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-4 sm:px-6 py-3.5 md:rounded-t-xl">
        <button
          type="button"
          onClick={onNext}
          className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{t.setup.nextButton}</span>
        </button>
      </footer>
    </div>
  );
}
