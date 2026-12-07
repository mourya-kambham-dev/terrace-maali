import { useMemo, useState } from 'react';
import { useLang } from '../context/LangContext';
import { PLANT_CATALOG } from '../data/plants';
import { PlantId, StartMode } from '../types/garden';

interface PlanResultProps {
  startMode: StartMode;
  selectedPlants: Record<PlantId, number>;
  onBack: () => void;
  onEdit: () => void;
}

export function PlanResult({
  startMode,
  selectedPlants,
  onBack,
  onEdit,
}: PlanResultProps) {
  const { t } = useLang();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const summary = useMemo(() => {
    const activeItems = PLANT_CATALOG.filter((p) => (selectedPlants[p.id] || 0) > 0).map(
      (p) => ({
        ...p,
        qty: selectedPlants[p.id] || 0,
      })
    );

    const plantVarietyCount = activeItems.length;
    const totalPots = activeItems.reduce((acc, item) => acc + item.qty, 0);
    const totalSoilKg = activeItems.reduce(
      (acc, item) => acc + item.soilKgPerPot * item.qty,
      0
    );

    const gardenSoilKg = Math.max(1, Math.round(totalSoilKg * 0.5));
    const dryCocopeatKg = Math.max(1, Math.round(totalSoilKg * 0.14));
    const cocopeatExpandedL = dryCocopeatKg * 12;
    const vermicompostKg = Math.max(1, Math.round(totalSoilKg * 0.34));
    const neemCakeGrams = Math.max(250, totalPots * 150);

    const bagsCost =
      startMode === 'scratch'
        ? activeItems.reduce((acc, item) => acc + item.bagCostInr * item.qty, 0)
        : 0;
    const soilAndSeedsCost = Math.round(totalSoilKg * 28) + totalPots * 40;
    const estimatedBudget = bagsCost + soilAndSeedsCost;
    const estimatedSavings = Math.max(150, Math.round(estimatedBudget * 0.24));

    const bagGroups = new Map<
      string,
      { count: number; bagSize: string; bagStyle: 'hdpe' | 'wide'; names: string[] }
    >();
    for (const item of activeItems) {
      const key = `${item.bagSize}-${item.bagStyle}`;
      const existing = bagGroups.get(key);
      const plantName = t.picker.plants[item.id];
      if (existing) {
        existing.count += item.qty;
        existing.names.push(plantName);
      } else {
        bagGroups.set(key, {
          count: item.qty,
          bagSize: item.bagSize,
          bagStyle: item.bagStyle,
          names: [plantName],
        });
      }
    }

    return {
      plantVarietyCount,
      totalPots,
      gardenSoilKg,
      dryCocopeatKg,
      cocopeatExpandedL,
      vermicompostKg,
      neemCakeGrams,
      estimatedBudget,
      estimatedSavings,
      bagGroups: Array.from(bagGroups.values()),
    };
  }, [selectedPlants, startMode, t.picker.plants]);

  const plantCountText =
    summary.plantVarietyCount === 1
      ? t.result.summarySinglePlant
      : `${summary.plantVarietyCount} ${t.result.summaryPluralPlants}`;

  const potCountText =
    summary.totalPots === 1
      ? t.result.summaryTotalPotsSingle
      : `${summary.totalPots} ${t.result.summaryTotalPotsPlural}`;

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col justify-between max-w-2xl mx-auto">
      <header className="w-full bg-bg px-5 pt-5 pb-3 border-b border-border">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.result.backAriaLabel}
              className="w-11 h-11 -ml-2 rounded-full bg-transparent text-text-primary inline-flex items-center justify-center transition-colors hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <h1 className="font-display text-headline-md text-text-primary">
              {t.result.heading}
            </h1>
          </div>

          <button
            type="button"
            onClick={onEdit}
            className="min-h-[44px] px-3 rounded-lg bg-transparent text-accent font-label text-label-md inline-flex items-center justify-center hover:bg-accent-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{t.result.editButton}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-5 px-5 py-5 w-full">
        <p className="font-body text-body-md text-text-muted tabular-nums">
          {plantCountText} · {potCountText} ·{' '}
          {startMode === 'scratch' ? t.result.summaryModeScratch : t.result.summaryModeExisting}
        </p>

        <article className="warm-card w-full rounded-xl border-t-4 border-t-secondary p-5 flex flex-col items-start gap-2.5">
          <span className="font-body text-body-md text-text-muted">
            {t.result.budgetHeading}
          </span>
          <div className="font-display text-display-lg-mobile md:text-display-lg text-text-primary tabular-nums">
            ₹{summary.estimatedBudget.toLocaleString('en-IN')}
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-savings-bg text-savings-text font-label text-label-md tabular-nums">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              savings
            </span>
            <span>
              {t.result.savingsPrefix}
              {summary.estimatedSavings.toLocaleString('en-IN')} {t.result.savingsSuffix}
            </span>
          </span>
        </article>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-2">
            <header>
              <h2 className="font-title text-title-lg text-text-primary">
                {t.result.soilHeading}
              </h2>
            </header>

            <ul className="divide-y divide-border">
              <li className="py-2.5 flex items-center justify-between gap-4">
                <span className="font-body text-body-md text-text-primary">
                  {t.result.soilGardenSoil}
                </span>
                <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                  {summary.gardenSoilKg} {t.result.unitKg}
                </span>
              </li>
              <li className="py-2.5 flex items-center justify-between gap-4">
                <span className="font-body text-body-md text-text-primary">
                  {t.result.soilCocopeat} {t.result.soilCocopeatExpandsPrefix}
                  {summary.cocopeatExpandedL} {t.result.soilCocopeatExpandsSuffix}
                </span>
                <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                  {summary.dryCocopeatKg} {t.result.unitKg}
                </span>
              </li>
              <li className="py-2.5 flex items-center justify-between gap-4">
                <span className="font-body text-body-md text-text-primary">
                  {t.result.soilVermicompost}
                </span>
                <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                  {summary.vermicompostKg} {t.result.unitKg}
                </span>
              </li>
              <li className="pt-2.5 flex items-center justify-between gap-4">
                <span className="font-body text-body-md text-text-primary">
                  {t.result.soilNeemCake}
                </span>
                <span className="font-mono text-mono-md text-text-primary tabular-nums shrink-0">
                  {summary.neemCakeGrams} {t.result.unitG}
                </span>
              </li>
            </ul>
          </article>

          <article className="warm-card w-full rounded-xl p-5 flex flex-col gap-2">
            <header>
              <h2 className="font-title text-title-lg text-text-primary">
                {t.result.bagsHeading}
              </h2>
            </header>

            {startMode === 'existing' ? (
              <p className="font-body text-body-md text-text-muted">
                {t.result.bagsExistingNote}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {summary.bagGroups.map((group) => (
                  <li
                    key={`${group.bagSize}-${group.bagStyle}`}
                    className="py-2.5 first:pt-1 last:pb-0 flex items-center gap-2.5"
                  >
                    <span
                      className="material-symbols-outlined text-primary text-[20px] shrink-0"
                      aria-hidden="true"
                    >
                      potted_plant
                    </span>
                    <span className="font-body text-body-md text-text-primary tabular-nums">
                      {group.count} × {group.bagSize}{' '}
                      {group.bagStyle === 'hdpe' ? t.result.bagHdpeLabel : t.result.bagWideLabel}{' '}
                      ({group.names.join(', ')})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>

        <aside
          className="w-full rounded-xl bg-warning-bg border border-secondary p-4 flex items-start gap-2.5"
          aria-label={t.result.proTipLabel}
        >
          <span
            className="material-symbols-outlined text-warning text-[22px] shrink-0 mt-0.5"
            aria-hidden="true"
          >
            lightbulb
          </span>
          <p className="font-body text-body-md text-warning-text text-pretty">
            <strong className="font-label">{t.result.proTipLabel}</strong> {t.result.proTipBody}
          </p>
        </aside>

        <section
          className="grid grid-cols-2 gap-3 items-stretch"
          aria-label={t.result.shareGroupAriaLabel}
        >
          <button
            type="button"
            onClick={() => setStatusMessage(t.result.statusPdfReady)}
            className="w-full min-h-[48px] px-3 py-2.5 rounded-lg bg-surface-elevated border-2 border-accent text-accent font-label text-label-md inline-flex items-center justify-center transition-all duration-150 hover:bg-accent-95 active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{t.result.downloadPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => setStatusMessage(t.result.statusWhatsAppCopied)}
            className="w-full min-h-[48px] px-3 py-2.5 rounded-lg bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center transition-all duration-150 hover:bg-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>{t.result.sendWhatsApp}</span>
          </button>
        </section>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="w-full rounded-xl bg-clear-sky-tint border border-accent p-4 flex items-center gap-2.5"
          >
            <span
              className="material-symbols-outlined text-accent text-[20px] shrink-0"
              aria-hidden="true"
            >
              check_circle
            </span>
            <span className="font-body text-body-md text-deep-sky">{statusMessage}</span>
          </div>
        )}
      </main>

      <footer className="sticky bottom-0 z-10 w-full bg-surface-elevated border-t border-border px-5 py-4 md:rounded-t-xl">
        <button
          type="button"
          onClick={() => setStatusMessage(t.result.statusPlanSaved)}
          className="w-full min-h-[52px] px-6 py-2.5 rounded-lg bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-all duration-150 hover:bg-accent-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span>{t.result.savePlan}</span>
        </button>
      </footer>
    </div>
  );
}
