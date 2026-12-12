import { Bag, Check, Plant, Sparkle, Sun } from '@phosphor-icons/react';
import { m } from 'framer-motion';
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
}

export function SetupPage({
  startMode,
  budgetTier,
  sunlightBand,
  onChangeStartMode,
  onChangeBudgetTier,
  onChangeSunlightBand,
  onNext,
}: SetupPageProps) {
  const { t } = useLang();

  const sunlightOptions: { id: SunlightBand; label: string }[] = [
    { id: 'full', label: t.setup.sunFull },
    { id: 'partial', label: t.setup.sunPartial },
    { id: 'shade', label: t.setup.sunShade },
  ];

  const budgetOptions: { id: BudgetTier; label: string; helper: string }[] = [
    { id: 'starter', label: t.setup.budgetStarter, helper: t.setup.budgetHelperStarter },
    { id: 'balanced', label: t.setup.budgetBalanced, helper: t.setup.budgetHelperBalanced },
    { id: 'full', label: t.setup.budgetFull, helper: t.setup.budgetHelperFull },
  ];

  const activeHelper =
    budgetOptions.find((option) => option.id === budgetTier)?.helper ??
    t.setup.budgetHelperStarter;

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-2xl mx-auto">
      <header className="w-full bg-bg px-4 sm:px-6 pt-5 pb-3 flex flex-col gap-2.5">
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

      <main className="flex-1 flex flex-col gap-6 px-4 sm:px-6 py-4 w-full">
        <section className="flex flex-col gap-1.5">
          <h1 className="font-display text-headline-lg md:text-display-lg-mobile text-text-primary text-balance">
            {t.setup.heading}
          </h1>
          <p className="font-body text-body-md text-text-muted text-pretty">
            {t.setup.subheading}
          </p>
        </section>

        <div
          className="flex flex-col gap-4"
          role="radiogroup"
          aria-label={t.setup.startModeGroupLabel}
        >
          <button
            type="button"
            role="radio"
            aria-checked={startMode === 'scratch'}
            onClick={() => onChangeStartMode('scratch')}
            className="relative w-full text-left rounded-xl p-5 flex items-start gap-4 warm-card transition-colors duration-150 hover:border-primary active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {startMode === 'scratch' && (
              <m.span
                layoutId="setupModeActiveRing"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="pointer-events-none absolute inset-0 rounded-xl border-2 border-primary"
                aria-hidden="true"
              />
            )}

            {startMode === 'scratch' && (
              <span
                className="absolute top-4 right-4 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center"
                aria-hidden="true"
              >
                <Check size={14} weight="bold" />
              </span>
            )}

            <div
              className="w-12 h-12 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0 text-primary"
              aria-hidden="true"
            >
              <Bag size={26} weight="duotone" className="text-selected-border" />
            </div>

            <div className="flex flex-col gap-1.5 pr-7">
              <span className="font-title text-title-lg text-text-primary">
                {t.setup.scratchTitle}
              </span>
              <span className="font-body text-body-md text-text-muted text-pretty">
                {t.setup.scratchDesc}
              </span>
              <span className="inline-flex self-start items-center gap-1 px-2.5 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[13px]">
                <Sparkle size={13} weight="fill" className="text-status-warning" aria-hidden="true" />
                <span>{t.setup.scratchTag}</span>
              </span>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={startMode === 'existing'}
            onClick={() => onChangeStartMode('existing')}
            className="relative w-full text-left rounded-xl p-5 flex items-start gap-4 warm-card transition-colors duration-150 hover:border-primary active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {startMode === 'existing' && (
              <m.span
                layoutId="setupModeActiveRing"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="pointer-events-none absolute inset-0 rounded-xl border-2 border-primary"
                aria-hidden="true"
              />
            )}

            {startMode === 'existing' && (
              <span
                className="absolute top-4 right-4 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center"
                aria-hidden="true"
              >
                <Check size={14} weight="bold" />
              </span>
            )}

            <div
              className="w-12 h-12 rounded-xl bg-surface border border-border flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <Plant size={26} weight="duotone" className="text-accent-text" />
            </div>

            <div className="flex flex-col gap-1.5 pr-7">
              <span className="font-title text-title-lg text-text-primary">
                {t.setup.existingTitle}
              </span>
              <span className="font-body text-body-md text-text-muted text-pretty">
                {t.setup.existingDesc}
              </span>
              <span className="inline-flex self-start items-center gap-1 px-2.5 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[13px]">
                <span>{t.setup.existingTag}</span>
              </span>
            </div>
          </button>
        </div>

        <article className="warm-card rounded-xl p-5 flex flex-col gap-3">
          <span className="font-label text-label-md text-text-primary">
            {t.setup.budgetLabel}
          </span>
          <div
            className="flex flex-wrap gap-2"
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
                  onClick={() => onChangeBudgetTier(option.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-full font-label text-label-md tabular-nums inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isSelected
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-elevated text-text-primary border border-border hover:border-primary'
                    }`}
                >
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
          <p className="font-body text-body-md text-text-muted">{activeHelper}</p>
        </article>

        <article className="warm-card rounded-xl p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Sun size={18} weight="duotone" className="text-icon-gold" aria-hidden="true" />
            <span className="font-label text-label-md text-text-primary">
              {t.setup.sunlightLabel}
            </span>
          </div>
          <div
            className="flex flex-wrap gap-2"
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
                  onClick={() => onChangeSunlightBand(option.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-full font-label text-label-md inline-flex items-center justify-center transition-colors duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isSelected
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface text-text-primary border border-border hover:border-primary'
                    }`}
                >
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </article>
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-4 sm:px-6 py-4 md:rounded-t-xl">
        <button
          type="button"
          onClick={onNext}
          className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-primary text-white font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>{t.setup.nextButton}</span>
        </button>
      </footer>
    </div>
  );
}
