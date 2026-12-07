import { BrandLogoMark } from '../components/BrandMark';
import { useLang } from '../context/LangContext';
import { BudgetTier, StartMode } from '../types/garden';

interface SetupPageProps {
  startMode: StartMode;
  budgetTier: BudgetTier;
  onChangeStartMode: (mode: StartMode) => void;
  onChangeBudgetTier: (tier: BudgetTier) => void;
  onNext: () => void;
}

export function SetupPage({
  startMode,
  budgetTier,
  onChangeStartMode,
  onChangeBudgetTier,
  onNext,
}: SetupPageProps) {
  const { t } = useLang();

  const budgetOptions: { id: BudgetTier; label: string }[] = [
    { id: 'starter', label: t.setup.budgetStarter },
    { id: 'balanced', label: t.setup.budgetBalanced },
    { id: 'full', label: t.setup.budgetFull },
  ];

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-lg mx-auto">
      <header className="w-full bg-bg px-5 pt-5 pb-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogoMark size="sm" />
            <span className="font-headline text-title-lg text-text-primary tracking-tight">
              {t.appName}
            </span>
          </div>
          <span className="font-label text-label-md text-text-muted tabular-nums">
            {t.setup.stepLabel}
          </span>
        </div>

        <div
          className="w-full h-1.5 rounded-full bg-border overflow-hidden"
          role="progressbar"
          aria-valuenow={50}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t.setup.progressAriaLabel}
        >
          <div
            className="progress-fill h-full w-full rounded-full bg-secondary"
            style={{ transform: 'scaleX(0.5)' }}
          />
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-6 px-5 py-4 w-full">
        <section className="flex flex-col gap-1.5">
          <h1 className="font-display text-headline-lg md:text-display-lg-mobile text-text-primary text-balance">
            {t.setup.heading}
          </h1>
          <p className="font-body text-body-md text-text-muted text-pretty">
            {t.setup.subheading}
          </p>
        </section>

        <section
          className="flex flex-col gap-4"
          role="radiogroup"
          aria-label={t.setup.startModeGroupLabel}
        >
          <button
            type="button"
            role="radio"
            aria-checked={startMode === 'scratch'}
            onClick={() => onChangeStartMode('scratch')}
            className={`relative w-full text-left rounded-xl p-5 flex items-start gap-4 transition-all duration-150 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              startMode === 'scratch'
                ? 'warm-card-selected'
                : 'warm-card hover:border-primary'
            }`}
          >
            {startMode === 'scratch' && (
              <span
                className="absolute top-4 right-4 w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[16px]">check</span>
              </span>
            )}

            <div
              className="w-12 h-12 rounded-xl bg-surface-elevated border border-border flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M5 7H19L17.4 18.2C17.2 19.2 16.3 20 15.3 20H8.7C7.7 20 6.8 19.2 6.6 18.2L5 7Z"
                  fill="#C8432B"
                  fillOpacity="0.16"
                  stroke="#C8432B"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <rect x="4" y="4" width="16" height="3.5" rx="1.5" fill="#C8432B" />
                <path d="M9 12.5H15" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            <div className="flex flex-col gap-1 pr-8">
              <h2 className="font-title text-title-lg text-text-primary">
                {t.setup.scratchTitle}
              </h2>
              <p className="font-body text-body-md text-text-muted text-pretty">
                {t.setup.scratchDesc}
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={startMode === 'existing'}
            onClick={() => onChangeStartMode('existing')}
            className={`relative w-full text-left rounded-xl p-5 flex items-start gap-4 transition-all duration-150 active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              startMode === 'existing'
                ? 'warm-card-selected'
                : 'warm-card hover:border-primary'
            }`}
          >
            {startMode === 'existing' && (
              <span
                className="absolute top-4 right-4 w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[16px]">check</span>
              </span>
            )}

            <div
              className="w-12 h-12 rounded-xl bg-surface-elevated border border-border flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M6.5 8.5H17.5L16.2 18.2C16.1 19.2 15.2 20 14.2 20H9.8C8.8 20 7.9 19.2 7.8 18.2L6.5 8.5Z"
                  fill="#C8432B"
                  fillOpacity="0.12"
                  stroke="#C8432B"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
                <rect x="5" y="5" width="14" height="3.5" rx="1.5" stroke="#C8432B" strokeWidth="1.75" fill="#FFF2E8" />
                <path d="M9.5 14C10.5 13 13.5 13 14.5 14" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>

            <div className="flex flex-col gap-1 pr-8">
              <h2 className="font-title text-title-lg text-text-primary">
                {t.setup.existingTitle}
              </h2>
              <p className="font-body text-body-md text-text-muted text-pretty">
                {t.setup.existingDesc}
              </p>
            </div>
          </button>
        </section>

        <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-3">
          <span className="font-label text-label-md text-text-primary">
            {t.setup.budgetLabel}
          </span>

          <div className="flex flex-wrap gap-2" role="group" aria-label={t.setup.budgetGroupLabel}>
            {budgetOptions.map((option) => {
              const isSelected = budgetTier === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onChangeBudgetTier(option.id)}
                  className={`min-h-[44px] px-4 py-1.5 rounded-full font-label text-label-md inline-flex items-center justify-center transition-all duration-150 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-elevated text-text-primary border border-border hover:border-primary'
                  }`}
                >
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </article>
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-5 py-4 md:rounded-t-xl">
        <button
          type="button"
          onClick={onNext}
          className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-all duration-150 hover:bg-accent-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span>{t.setup.nextButton}</span>
        </button>
      </footer>
    </div>
  );
}
