import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import {
  diagnosePlantCare,
  fetchCareSymptoms,
  fetchContainers,
  fetchPlants,
} from '../api/client';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import {
  ApiContainer,
  ApiPlant,
  CareDiagnoseResponse,
  CareSymptom,
  GrowthStage,
  Season,
  SunlightBand,
} from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';

const STAGES: { id: GrowthStage; label: string; icon: string }[] = [
  { id: 'seedling', label: 'Just planted', icon: 'spa' },
  { id: 'vegetative', label: 'Growing leaves', icon: 'eco' },
  { id: 'flowering', label: 'Flowering', icon: 'local_florist' },
  { id: 'fruiting', label: 'Fruiting', icon: 'nutrition' },
];

const SUN_OPTIONS: { id: SunlightBand; label: string }[] = [
  { id: 'full', label: 'Sunny (6+ hrs)' },
  { id: 'partial', label: 'Medium (3–5 hrs)' },
  { id: 'shade', label: 'Shady (<3 hrs)' },
];

interface CareTroubleshooterProps {
  embedded?: boolean;
}

export function CareTroubleshooter({ embedded = false }: CareTroubleshooterProps) {
  const { t } = useLang();
  const {
    catalog,
    containers: ctxContainers,
    selectedEntries,
    potOverrides,
    sunlightBand: plannerSun,
    season: plannerSeason,
  } = usePlanner();

  const [plants, setPlants] = useState<ApiPlant[]>(catalog);
  const [containers, setContainers] = useState<ApiContainer[]>(ctxContainers);
  const [symptoms, setSymptoms] = useState<CareSymptom[]>([]);
  const [metaError, setMetaError] = useState<string | null>(null);

  const initialPlantId = selectedEntries[0]?.plant_id || 'tomato';
  const [plantId, setPlantId] = useState<string>(initialPlantId);
  const [stage, setStage] = useState<GrowthStage>('vegetative');
  const [containerId, setContainerId] = useState<string>(
    potOverrides[initialPlantId] || ''
  );
  const [sunlightBand, setSunlightBand] = useState<SunlightBand>(plannerSun);
  const [season, setSeason] = useState<Season>(plannerSeason);
  const [symptomId, setSymptomId] = useState<string>('');
  const [showEnvironment, setShowEnvironment] = useState<boolean>(
    Boolean(potOverrides[initialPlantId])
  );
  const [whyOpen, setWhyOpen] = useState(false);
  const [careTab, setCareTab] = useState<'fix' | 'stage'>('fix');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const [diagnosis, setDiagnosis] = useState<CareDiagnoseResponse | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagError, setDiagError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (catalog.length > 0 && plants.length === 0) setPlants(catalog);
  }, [catalog, plants.length]);

  useEffect(() => {
    if (ctxContainers.length > 0 && containers.length === 0) {
      setContainers(ctxContainers);
    }
  }, [ctxContainers, containers.length]);

  useEffect(() => {
    let cancelled = false;
    setMetaError(null);
    Promise.all([
      plants.length > 0 ? Promise.resolve(plants) : fetchPlants(),
      containers.length > 0 ? Promise.resolve(containers) : fetchContainers(),
      fetchCareSymptoms(),
    ])
      .then(([pList, cList, sList]) => {
        if (cancelled) return;
        setPlants(pList);
        setContainers(cList);
        setSymptoms(sList);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setMetaError(err instanceof Error ? err.message : t.care.loadError);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryToken]);

  useEffect(() => {
    if (!plantId) return;
    let cancelled = false;
    setIsDiagnosing(true);
    setDiagError(null);

    diagnosePlantCare({
      plant_id: plantId,
      stage,
      ...(containerId ? { container_id: containerId } : {}),
      sunlight_hours_band: sunlightBand,
      season,
      ...(symptomId ? { symptom_id: symptomId } : {}),
    })
      .then((res) => {
        if (!cancelled) {
          setDiagnosis(res);
          setDiagError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setDiagError(err instanceof Error ? err.message : t.care.loadError);
        }
      })
      .finally(() => {
        if (!cancelled) setIsDiagnosing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [plantId, stage, containerId, sunlightBand, season, symptomId, retryToken, t.care.loadError]);

  const activePlant = useMemo(
    () => plants.find((p) => p.id === plantId) ?? diagnosis?.plant ?? null,
    [plants, plantId, diagnosis?.plant]
  );

  const orderedSymptoms = useMemo(() => {
    if (!activePlant) return symptoms;
    const tagSet = new Set(activePlant.tags);
    const matched: CareSymptom[] = [];
    const rest: CareSymptom[] = [];
    for (const sym of symptoms) {
      if (sym.applies_to_tags.some((tag) => tagSet.has(tag))) {
        matched.push(sym);
      } else {
        rest.push(sym);
      }
    }
    return [...matched, ...rest];
  }, [symptoms, activePlant]);

  const handleSelectPlant = (nextPlantId: string) => {
    setPlantId(nextPlantId);
    const override = potOverrides[nextPlantId];
    if (override) {
      setContainerId(override);
    }
  };

  return (
    <div className={`flex flex-col gap-4 ${embedded ? 'pb-6' : ''}`}>
      {/* Clean 3-Question Input Card */}
      <section
        aria-label={t.care.controlsAria}
        className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          <span className="font-label text-[12px] text-text-muted">
            1. Pick your plant
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(plants.length > 0 ? plants : [{ id: 'tomato', name: { en: 'Tomato' } }]).map((p) => {
              const active = plantId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPlant(p.id)}
                  className={`shrink-0 min-h-[42px] pl-1.5 pr-3 py-1 rounded-full border inline-flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'bg-raised border-border text-text-primary hover:border-primary'
                  }`}
                >
                  <PlantVisualThumb
                    plantId={p.id}
                    plantName={p.name.en}
                    className="w-7 h-7"
                    roundedClass="rounded-full"
                  />
                  <span className="font-label text-[12px] whitespace-nowrap">{p.name.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Stage & Season */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 flex flex-col gap-1.5">
            <span className="font-label text-[12px] text-text-muted">
              2. Growth stage
            </span>
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
              role="radiogroup"
              aria-label={t.care.stageLabel}
            >
              {STAGES.map((item) => {
                const active = stage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setStage(item.id)}
                    className={`min-h-[42px] px-2.5 py-1.5 rounded-xl border text-left flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-raised text-text-primary border-border hover:border-selected-border'
                    }`}
                  >
                    <MaterialIcon
                      name={item.icon}
                      size={16}
                      className={active ? 'text-on-primary' : 'text-accent-text'}
                    />
                    <span className="font-label text-[12px] leading-tight truncate">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col gap-1.5">
            <span className="font-label text-[12px] text-text-muted">
              Season
            </span>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Current season">
              {(
                [
                  { id: 'summer', label: 'Summer' },
                  { id: 'monsoon', label: 'Monsoon' },
                  { id: 'winter', label: 'Winter' },
                ] as { id: Season; label: string }[]
              ).map((s) => {
                const active = season === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSeason(s.id)}
                    className={`min-h-[42px] px-2 py-1.5 rounded-xl border font-label text-[12px] transition-colors ${
                      active
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-raised text-text-primary border-border hover:border-selected-border'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. What's happening right now? */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
            3. Any problem right now?
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSymptomId('')}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl border font-label text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                symptomId === ''
                  ? 'bg-accent text-on-accent border-accent'
                  : 'bg-raised text-text-primary border-border hover:border-selected-border'
              }`}
            >
              <MaterialIcon name="check_circle" size={15} filled={symptomId === ''} />
              <span>Looks fine (routine care)</span>
            </button>

            {orderedSymptoms.map((sym) => {
              const active = symptomId === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => setSymptomId(sym.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl border font-label text-[12px] transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-raised text-text-primary border-border hover:border-selected-border'
                  }`}
                >
                  {sym.short_label.en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Pot & Sunlight Fit Toggle */}
        <div className="pt-1 border-t border-border">
          <button
            type="button"
            aria-expanded={showEnvironment}
            onClick={() => setShowEnvironment((prev) => !prev)}
            className="font-label text-[12px] text-accent-text inline-flex items-center gap-1 hover:underline"
          >
            <MaterialIcon name={showEnvironment ? 'expand_less' : 'tune'} size={15} />
            <span>
              {showEnvironment ? 'Hide pot & sunlight check' : 'Optional: check pot size & sunlight fit'}
            </span>
          </button>

          <AnimatePresence initial={false}>
            {showEnvironment && (
              <m.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">
                    Current pot size
                  </span>
                  <select
                    value={containerId}
                    onChange={(e) => setContainerId(e.target.value)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-raised border border-border font-body text-[13px] text-text-primary focus:border-accent focus:outline-none"
                  >
                    <option value="">Not sure</option>
                    {containers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id.replace('x', '×')} ({c.volume_liters} L)
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">
                    Direct sunlight
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-raised border border-border">
                    {SUN_OPTIONS.map((opt) => {
                      const active = sunlightBand === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSunlightBand(opt.id)}
                          className={`min-h-[32px] px-1.5 py-1 rounded-lg font-label text-[11px] leading-tight transition-colors ${
                            active ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-surface'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Error State */}
      {(metaError || diagError) && (
        <div
          role="alert"
          className="warm-card rounded-xl border-l-4 border-l-status-error p-4 flex items-center justify-between gap-3"
        >
          <span className="font-body text-body-md text-text-primary">
            {metaError || diagError}
          </span>
          <button
            type="button"
            onClick={() => setRetryToken((k) => k + 1)}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-[13px]"
          >
            {t.result.retryButton}
          </button>
        </div>
      )}

      {/* Calm Diagnosis & Care Output */}
      {diagnosis && (
        <div className={`flex flex-col gap-3.5 transition-opacity ${isDiagnosing ? 'opacity-70' : 'opacity-100'}`}>
          {diagnosis.pot_check && (
            <aside
              role="status"
              className="warm-card rounded-xl border border-status-error/50 bg-status-error/10 p-3.5 flex items-start gap-2.5"
            >
              <MaterialIcon name="warning" size={20} className="text-status-error mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary text-pretty">
                <strong className="font-label">Pot size check:</strong>{' '}
                {diagnosis.pot_check.message.en}
              </p>
            </aside>
          )}

          {diagnosis.sunlight_check && (
            <aside
              role="status"
              className="warm-card rounded-xl border border-status-warning/50 bg-status-warning/10 p-3.5 flex items-start gap-2.5"
            >
              <MaterialIcon name="wb_twilight" size={20} className="text-status-warning mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary text-pretty">
                <strong className="font-label">Sunlight check:</strong>{' '}
                {diagnosis.sunlight_check.message.en}
              </p>
            </aside>
          )}

          {diagnosis.matched_symptom && (
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface border border-border self-start">
              <button
                type="button"
                onClick={() => setCareTab('fix')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-label text-[12px] transition-colors ${
                  careTab === 'fix' ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-raised'
                }`}
              >
                5-Sec Check &amp; Fix
              </button>
              <button
                type="button"
                onClick={() => setCareTab('stage')}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-label text-[12px] transition-colors ${
                  careTab === 'stage' ? 'bg-primary text-on-primary' : 'text-text-primary hover:bg-raised'
                }`}
              >
                Routine {STAGES.find((s) => s.id === diagnosis.stage_guidance.stage)?.label} Care
              </button>
            </div>
          )}

          {diagnosis.matched_symptom && careTab === 'fix' ? (
            <article className="warm-card-tinted rounded-2xl border-t-[3px] border-t-primary p-4 sm:p-5 flex flex-col gap-3.5">
              <header className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PlantVisualThumb
                    plantId={diagnosis.plant.id}
                    plantName={diagnosis.plant.name.en}
                    className="w-11 h-11"
                    roundedClass="rounded-xl"
                  />
                  <h2 className="font-title text-title-lg text-text-primary leading-snug">
                    {diagnosis.matched_symptom.symptom_title.en}
                  </h2>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-surface border border-border font-label text-[12px] text-text-muted shrink-0">
                  {diagnosis.plant.name.en}
                </span>
              </header>

              {/* 1. Check first (5 sec) */}
              <div className="rounded-xl bg-surface border border-primary/40 p-3.5 flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-label text-[13px] text-primary">
                  <MaterialIcon name="touch_app" size={17} />
                  <span>Check first (5 sec)</span>
                </div>
                <p className="font-body text-[14px] text-text-primary text-pretty">
                  {diagnosis.matched_symptom.five_sec_check.en}
                </p>
              </div>

              {/* 2. Checkable Today's Fix Steps */}
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-[13px] text-text-primary">
                  Do this today (tap to check off)
                </span>
                <ol className="flex flex-col gap-2">
                  {diagnosis.matched_symptom.immediate_fix_steps.map((step, idx) => {
                    const stepKey = `${diagnosis.matched_symptom!.id}:${idx}`;
                    const done = Boolean(checkedSteps[stepKey]);
                    return (
                      <li key={step}>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedSteps((prev) => ({ ...prev, [stepKey]: !done }))
                          }
                          className={`w-full text-left rounded-xl border p-3 flex items-start gap-2.5 transition-colors ${
                            done
                              ? 'bg-raised/60 border-status-success/50 opacity-75'
                              : 'bg-surface border-border hover:border-primary'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full font-mono text-[11px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                              done
                                ? 'bg-status-success text-white'
                                : 'bg-primary text-on-primary'
                            }`}
                          >
                            {done ? '✓' : idx + 1}
                          </span>
                          <span
                            className={`font-body text-[14px] text-text-primary text-pretty ${
                              done ? 'line-through' : ''
                            }`}
                          >
                            {step}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* 3. Avoid this mistake */}
              <div className="rounded-xl bg-status-error/10 border border-status-error/40 p-3 flex items-start gap-2">
                <MaterialIcon name="block" size={17} className="text-status-error mt-0.5 shrink-0" />
                <p className="font-body text-[13px] text-text-primary text-pretty">
                  <strong className="font-label">Skip this mistake:</strong>{' '}
                  {diagnosis.matched_symptom.what_not_to_do.en}
                </p>
              </div>

              {/* Collapsed "Why & Source" Accordion */}
              <div className="pt-1 border-t border-border">
                <button
                  type="button"
                  aria-expanded={whyOpen}
                  onClick={() => setWhyOpen((prev) => !prev)}
                  className="font-label text-[12px] text-accent inline-flex items-center gap-1 hover:underline"
                >
                  <span>Why this happens, recovery time &amp; source</span>
                  <MaterialIcon name={whyOpen ? 'expand_less' : 'expand_more'} size={16} />
                </button>
                {whyOpen && (
                  <div className="mt-2 rounded-lg bg-surface border border-border p-3 flex flex-col gap-1.5 font-body text-[12px] text-text-muted">
                    <div>
                      <strong className="font-label text-text-primary">Likely cause:</strong>{' '}
                      {diagnosis.matched_symptom.likely_causes.join(' ')}
                    </div>
                    <div>
                      <strong className="font-label text-text-primary">Recovery:</strong>{' '}
                      {diagnosis.matched_symptom.expected_recovery_window}
                    </div>
                    <div>
                      <strong className="font-label text-text-primary">Basis:</strong>{' '}
                      {diagnosis.matched_symptom.source_basis}
                    </div>
                  </div>
                )}
              </div>
            </article>
          ) : (
            <article className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
              <header className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-lg text-text-primary">
                  {diagnosis.plant.name.en} · {STAGES.find((s) => s.id === diagnosis.stage_guidance.stage)?.label} Care
                </h2>
                <span className="font-mono text-[12px] px-2.5 py-0.5 rounded-full bg-raised border border-border text-text-muted">
                  {diagnosis.plant.sunlight_hours} · min {diagnosis.plant.min_bag_size}&quot;
                </span>
              </header>

              <ul className="divide-y divide-border rounded-xl bg-raised border border-border">
                <li className="p-3 flex items-start gap-2.5">
                  <MaterialIcon name="water_drop" size={18} className="text-accent-text mt-0.5 shrink-0" />
                  <div className="font-body text-[13px] text-text-primary">
                    <strong className="font-label">Watering:</strong> {diagnosis.stage_guidance.watering_rule}
                  </div>
                </li>
                <li className="p-3 flex items-start gap-2.5">
                  <MaterialIcon name="compost" size={18} className="text-primary mt-0.5 shrink-0" />
                  <div className="font-body text-[13px] text-text-primary">
                    <strong className="font-label">Feeding:</strong> {diagnosis.stage_guidance.feeding_rule}
                  </div>
                </li>
                <li className="p-3 flex items-start gap-2.5">
                  <MaterialIcon name="visibility" size={18} className="text-status-warning mt-0.5 shrink-0" />
                  <div className="font-body text-[13px] text-text-primary">
                    <strong className="font-label">Watchout:</strong> {diagnosis.stage_guidance.watchout}
                  </div>
                </li>
              </ul>

              <p className="font-body text-[13px] text-text-muted">
                <strong className="font-label text-text-primary">{diagnosis.plant.name.en} tip:</strong>{' '}
                {diagnosis.plant_specific_tip.en}
              </p>

              {diagnosis.seasonal_guidance && (
                <div className="rounded-xl bg-surface border border-border p-3 flex flex-col gap-1.5">
                  <div className="font-label text-[12px] text-accent-text inline-flex items-center gap-1.5">
                    <MaterialIcon name="thermostat" size={15} />
                    <span>{diagnosis.seasonal_guidance.headline}</span>
                  </div>
                  <p className="font-body text-[12px] text-text-primary">
                    {diagnosis.seasonal_guidance.watering_adjustment}
                  </p>
                  <p className="font-body text-[12px] text-text-muted">
                    {diagnosis.seasonal_guidance.shielding_or_drainage}
                  </p>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </div>
  );
}
