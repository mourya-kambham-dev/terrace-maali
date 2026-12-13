import { useLang } from '../context/LangContext';
import { BudgetTier, StartMode, SunlightBand } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

interface WorkbenchControlStripProps {
  startMode: StartMode;
  sunlightBand: SunlightBand;
  budgetTier: BudgetTier;
  onChangeStartMode: (mode: StartMode) => void;
  onChangeSunlightBand: (band: SunlightBand) => void;
  onChangeBudgetTier: (tier: BudgetTier) => void;
}

export function WorkbenchControlStrip({
  startMode,
  sunlightBand,
  budgetTier,
  onChangeStartMode,
  onChangeSunlightBand,
  onChangeBudgetTier,
}: WorkbenchControlStripProps) {
  const { t } = useLang();

  const modeOptions: { id: StartMode; label: string }[] = [
    { id: 'scratch', label: t.workspace.modeScratchShort },
    { id: 'existing', label: t.workspace.modeExistingShort },
  ];

  const sunlightOptions: { id: SunlightBand; label: string; ariaLabel: string }[] = [
    { id: 'full', label: '6+ hrs', ariaLabel: t.setup.sunFull },
    { id: 'partial', label: '3–5 hrs', ariaLabel: t.setup.sunPartial },
    { id: 'shade', label: '<3 hrs', ariaLabel: t.setup.sunShade },
  ];

  const budgetOptions: { id: BudgetTier; label: string }[] = [
    { id: 'starter', label: t.workspace.budgetStarterShort },
    { id: 'balanced', label: t.workspace.budgetBalancedShort },
    { id: 'full', label: t.workspace.budgetFullShort },
  ];

  return (
    <div className="rounded-2xl bg-surface border border-border p-3.5 flex flex-col gap-3">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
            {t.workspace.modeLabel}
          </span>
          <div
            role="radiogroup"
            aria-label={t.setup.startModeGroupLabel}
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-raised border border-border"
          >
            {modeOptions.map((opt) => {
              const active = startMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeStartMode(opt.id)}
                  className={`min-h-[38px] py-1.5 px-2 rounded-lg font-label text-[12px] leading-tight transition-colors ${
                    active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted inline-flex items-center gap-1">
            <MaterialIcon name="wb_sunny" size={14} filled className="text-icon-gold" />
            <span>{t.workspace.sunlightLabel}</span>
          </span>
          <div
            role="radiogroup"
            aria-label={t.setup.sunlightGroupLabel}
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-raised border border-border"
          >
            {sunlightOptions.map((opt) => {
              const active = sunlightBand === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={opt.ariaLabel}
                  onClick={() => onChangeSunlightBand(opt.id)}
                  className={`min-h-[38px] py-1.5 px-1.5 rounded-lg font-label text-[12px] leading-tight transition-colors ${
                    active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
            {t.workspace.budgetLabel}
          </span>
          <div
            role="radiogroup"
            aria-label={t.setup.budgetGroupLabel}
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-raised border border-border"
          >
            {budgetOptions.map((opt) => {
              const active = budgetTier === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeBudgetTier(opt.id)}
                  className={`min-h-[38px] py-1.5 px-1.5 rounded-lg font-label text-[12px] leading-tight transition-colors ${
                    active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
