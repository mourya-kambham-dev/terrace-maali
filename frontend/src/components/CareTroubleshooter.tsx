import { m } from 'framer-motion';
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
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';

const STAGES: { id: GrowthStage; label: string; icon: string }[] = [
  { id: 'seedling', label: 'Just planted', icon: 'spa' },
  { id: 'vegetative', label: 'Growing leaves', icon: 'eco' },
  { id: 'flowering', label: 'Flowering', icon: 'local_florist' },
  { id: 'fruiting', label: 'Fruiting', icon: 'nutrition' },
];

const SEASONS: { id: Season; label: string }[] = [
  { id: 'summer', label: 'Summer' },
  { id: 'monsoon', label: 'Monsoon' },
  { id: 'winter', label: 'Winter' },
];

const MOISTURE_OPTIONS: { id: 'dry' | 'normal' | 'soggy'; label: string }[] = [
  { id: 'dry', label: 'Dry soil' },
  { id: 'normal', label: 'Normal' },
  { id: 'soggy', label: 'Soggy' },
];

const SUN_OPTIONS: { id: SunlightBand; label: string }[] = [
  { id: 'full', label: '6+ hrs sun' },
  { id: 'partial', label: '3–5 hrs' },
  { id: 'shade', label: '<3 hrs' },
];

export interface PotTriageContext {
  plantId: string;
  containerId?: string;
  stage: GrowthStage;
  sunlightBand: SunlightBand;
  daysSinceWatered?: number | null;
}

interface CareTroubleshooterProps {
  embedded?: boolean;
  potContext?: PotTriageContext;
}

export function CareTroubleshooter({ embedded = false, potContext }: CareTroubleshooterProps) {
  const { t } = useLang();
  const {
    catalog,
    containers: ctxContainers,
    selectedEntries,
    potOverrides,
    sunlightBand: plannerSun,
    season: plannerSeason,
    climateAdvice,
  } = usePlanner();

  const [plants, setPlants] = useState<ApiPlant[]>(catalog);
  const [containers, setContainers] = useState<ApiContainer[]>(ctxContainers);
  const [symptoms, setSymptoms] = useState<CareSymptom[]>([]);
  const [metaError, setMetaError] = useState<string | null>(null);

  const initialPlantId = potContext?.plantId || selectedEntries[0]?.plant_id || 'tomato';
  const [plantId, setPlantId] = useState<string>(initialPlantId);
  const [stage, setStage] = useState<GrowthStage>(potContext?.stage ?? 'vegetative');
  const [containerId, setContainerId] = useState<string>(
    potContext?.containerId || potOverrides[initialPlantId] || ''
  );
  const [sunlightBand, setSunlightBand] = useState<SunlightBand>(
    potContext?.sunlightBand ?? plannerSun
  );
  const [season, setSeason] = useState<Season>(plannerSeason);

  useEffect(() => {
    if (!potContext) return;
    setPlantId(potContext.plantId);
    setStage(potContext.stage);
    setContainerId(potContext.containerId || potOverrides[potContext.plantId] || '');
    setSunlightBand(potContext.sunlightBand);
  }, [potContext, potOverrides]);
  const [symptomId, setSymptomId] = useState<string>('');
  const [soilMoisture, setSoilMoisture] = useState<'soggy' | 'normal' | 'dry'>('normal');
  const [whyOpen, setWhyOpen] = useState(false);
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
    setContainerId(override || '');
  };

  const fixSteps = diagnosis?.matched_symptom?.immediate_fix_steps ?? [];
  const completedSteps = fixSteps.filter((_, idx) =>
    Boolean(checkedSteps[`${diagnosis?.matched_symptom?.id}:${idx}`])
  ).length;

  return (
    <div className={`flex flex-col gap-8 ${embedded ? 'pb-6' : ''}`}>
      {/* ===================================================================
          1. INSTANT LIVE PILL CONTROLS (No 4-step wizard gate)
      =================================================================== */}
      <section aria-label={t.care.controlsAria} className="flex flex-col gap-4 pb-6 border-b border-border">
        {potContext ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
            <span className="font-label text-[12px] text-text-muted">
              Using pot context:{' '}
              <strong className="text-text-primary">
                {activePlant?.name.en || plantId} · {stage} · {sunlightBand} sun
              </strong>
            </span>
            <div
              role="group"
              aria-label="Soil moisture"
              className="inline-flex p-1 rounded-full bg-raised border border-border"
            >
              {MOISTURE_OPTIONS.map((mOpt) => {
                const active = soilMoisture === mOpt.id;
                return (
                  <button
                    key={mOpt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSoilMoisture(mOpt.id)}
                    className={`h-7 px-2.5 rounded-full font-label text-[11.5px] transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-surface text-text-primary font-semibold border border-border'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {mOpt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
        {/* Plant Selector Strip */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-[11.5px] uppercase tracking-wider text-text-muted">
            Plant
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(plants.length > 0 ? plants : [{ id: 'tomato', name: { en: 'Tomato' } }]).map((p) => {
              const active = plantId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectPlant(p.id)}
                  className={`shrink-0 h-10 pl-1.5 pr-3.5 rounded-full border inline-flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary font-semibold'
                      : 'bg-surface border-border hover:border-primary text-text-primary font-medium'
                  }`}
                >
                  <PlantVisualThumb
                    plantId={p.id}
                    plantName={p.name.en}
                    className="w-7 h-7 shrink-0"
                    roundedClass="rounded-full"
                  />
                  <span className="font-label text-[12.5px] whitespace-nowrap">{p.name.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage + Symptom + Moisture/Season Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Stage */}
          <div
            role="radiogroup"
            aria-label={t.care.stageLabel}
            className="inline-flex p-1 rounded-full bg-raised border border-border overflow-x-auto max-w-full"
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
                  className={`relative h-8 px-3 rounded-full font-label text-[12px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    active ? 'text-on-secondary font-semibold' : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="care-stage-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-secondary"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <MaterialIcon name={item.icon} size={14} />
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Soil Moisture */}
          <div
            role="group"
            aria-label="Soil moisture"
            className="inline-flex p-1 rounded-full bg-raised border border-border"
          >
            {MOISTURE_OPTIONS.map((mOpt) => {
              const active = soilMoisture === mOpt.id;
              return (
                <button
                  key={mOpt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSoilMoisture(mOpt.id)}
                  className={`h-8 px-3 rounded-full font-label text-[12px] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-surface text-text-primary font-semibold border border-border'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {mOpt.label}
                </button>
              );
            })}
          </div>

          {/* Season & Sun quick selects */}
          <select
            aria-label="Season"
            value={season}
            onChange={(e) => setSeason(e.target.value as Season)}
            className="h-10 px-3 rounded-full bg-surface border border-border font-label text-[12px] text-text-primary"
          >
            {SEASONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sunlight"
            value={sunlightBand}
            onChange={(e) => setSunlightBand(e.target.value as SunlightBand)}
            className="h-10 px-3 rounded-full bg-surface border border-border font-label text-[12px] text-text-primary"
          >
            {SUN_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
          </>
        )}

        {/* Symptom Pills */}
        {orderedSymptoms.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={symptomId === ''}
              onClick={() => setSymptomId('')}
              className={`h-8 px-3 rounded-full border font-label text-[12px] transition-colors ${
                symptomId === ''
                  ? 'bg-secondary text-on-secondary border-secondary font-semibold'
                  : 'bg-surface border-border text-text-muted hover:text-text-primary'
              }`}
            >
              Routine stage care
            </button>
            {orderedSymptoms.map((sym) => {
              const active = symptomId === sym.id;
              return (
                <button
                  key={sym.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSymptomId(active ? '' : sym.id)}
                  className={`h-8 px-3 rounded-full border font-label text-[12px] transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary font-semibold'
                      : 'bg-surface border-border text-text-primary hover:border-primary'
                  }`}
                >
                  {sym.short_label.en}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Error State */}
      {(metaError || diagError) && (
        <div
          role="alert"
          className="rounded-xl border border-status-error/40 bg-status-error/10 p-4 flex items-center justify-between gap-3"
        >
          <span className="font-body text-[13.5px] text-text-primary">
            {metaError || diagError}
          </span>
          <button
            type="button"
            onClick={() => setRetryToken((k) => k + 1)}
            className="shrink-0 px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-[12.5px]"
          >
            {t.result.retryButton}
          </button>
        </div>
      )}

      {/* ===================================================================
          2. OSMO-STYLE VERTICAL TIMELINE DIAGNOSIS & ACTION
      =================================================================== */}
      {diagnosis && (
        <div
          className={`relative pl-7 sm:pl-10 flex flex-col gap-8 transition-opacity ${
            isDiagnosing ? 'opacity-65' : 'opacity-100'
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-[1.5px] bg-secondary/35"
          />

          {/* STEP 1: Diagnosis or Routine Guidance */}
          <section aria-label="Diagnosis summary" className="relative flex flex-col gap-3">
            <span
              aria-hidden="true"
              className="absolute -left-[25px] sm:-left-[33px] top-1.5 w-4 h-4 rounded-full bg-secondary ring-4 ring-secondary/20"
            />

            {diagnosis.matched_symptom ? (
              <div className="rounded-xl bg-[#0E322F] text-[#FAE4B5] p-5 sm:p-6 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#A7D2CE]">
                    {diagnosis.plant.name.en} · {STAGES.find((s) => s.id === stage)?.label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-mono text-[11px] text-[#FFDC80]">
                    Re-check in {diagnosis.matched_symptom.expected_recovery_window}
                  </span>
                </div>
                <h2 className="font-display text-[22px] sm:text-[26px] font-bold leading-snug">
                  {diagnosis.matched_symptom.symptom_title.en}
                </h2>
                <p className="font-body text-[14px] text-[#A7D2CE] leading-relaxed">
                  <strong className="text-[#FAE4B5]">Likely cause:</strong>{' '}
                  {diagnosis.matched_symptom.likely_causes[0] || diagnosis.matched_symptom.five_sec_check.en}
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-surface border border-border p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-[20px] font-bold text-text-primary">
                    {diagnosis.plant.name.en} · {STAGES.find((s) => s.id === diagnosis.stage_guidance.stage)?.label} Care
                  </h2>
                  <span className="font-mono text-[11.5px] px-2.5 py-0.5 rounded-full bg-raised border border-border text-text-muted">
                    {diagnosis.plant.sunlight_hours} · min {diagnosis.plant.min_bag_size}&quot;
                  </span>
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border text-[13px]">
                  <div className="rounded-lg bg-raised/60 p-3">
                    <dt className="font-label text-[11px] uppercase tracking-wider text-secondary">
                      Watering
                    </dt>
                    <dd className="font-body text-text-primary mt-1 leading-snug">
                      {diagnosis.stage_guidance.watering_rule}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-raised/60 p-3">
                    <dt className="font-label text-[11px] uppercase tracking-wider text-primary">
                      Feeding
                    </dt>
                    <dd className="font-body text-text-primary mt-1 leading-snug">
                      {diagnosis.stage_guidance.feeding_rule}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-raised/60 p-3">
                    <dt className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                      Watchout
                    </dt>
                    <dd className="font-body text-text-primary mt-1 leading-snug">
                      {diagnosis.stage_guidance.watchout}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {/* Contextual Checks (Pot / Sunlight / Moisture / Climate) */}
            {(diagnosis.pot_check || diagnosis.sunlight_check || soilMoisture !== 'normal' || climateAdvice) && (
              <div className="flex flex-col gap-2">
                {diagnosis.pot_check && (
                  <p className="rounded-xl border border-status-error/40 bg-status-error/10 px-3.5 py-2.5 font-body text-[13px] text-text-primary">
                    <strong className="font-label">Pot check:</strong> {diagnosis.pot_check.message.en}
                  </p>
                )}
                {diagnosis.sunlight_check && (
                  <p className="rounded-xl border border-status-warning/40 bg-status-warning/10 px-3.5 py-2.5 font-body text-[13px] text-text-primary">
                    <strong className="font-label">Sunlight check:</strong> {diagnosis.sunlight_check.message.en}
                  </p>
                )}
                {soilMoisture !== 'normal' && (
                  <p className="rounded-xl border border-border bg-surface px-3.5 py-2.5 font-body text-[13px] text-text-primary">
                    <strong className="font-label text-secondary">48-hr Root Action:</strong>{' '}
                    {soilMoisture === 'soggy'
                      ? 'Skip watering for 48–72 hrs, poke 4–5 aeration holes, and raise the bag on 2 bricks.'
                      : 'Deep-soak until water exits drain holes, then add 1.5 inches of cocopeat or dry leaf mulch.'}
                  </p>
                )}
                {climateAdvice && (
                  <p className="font-body text-[12.5px] text-text-muted px-1">
                    <strong className="font-label text-text-primary">
                      {climateAdvice.city.name} ({climateAdvice.season}):
                    </strong>{' '}
                    {climateAdvice.watering_rule}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* STEP 2: Action Steps (if symptom matched) */}
          {diagnosis.matched_symptom && (
            <section aria-label="Do this today" className="relative flex flex-col gap-3">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] sm:-left-[33px] top-1.5 w-4 h-4 rounded-full bg-surface border-2 border-secondary"
              />
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-headline text-[18px] font-bold text-text-primary">
                  Do this today
                </h3>
                <span className="font-mono text-[12px] font-bold text-secondary tabular-nums">
                  <AnimatedNumber value={completedSteps} /> / {fixSteps.length} done
                </span>
              </div>

              <ol className="flex flex-col gap-2">
                {fixSteps.map((step, idx) => {
                  const stepKey = `${diagnosis.matched_symptom!.id}:${idx}`;
                  const done = Boolean(checkedSteps[stepKey]);
                  return (
                    <li key={step}>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedSteps((prev) => ({ ...prev, [stepKey]: !done }))
                        }
                        className={`w-full min-h-[44px] text-left rounded-xl border p-3 flex items-start gap-2.5 transition-colors ${
                          done
                            ? 'bg-raised/70 border-secondary opacity-75'
                            : 'bg-surface border-border hover:border-primary'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full font-mono text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                            done
                              ? 'bg-secondary text-on-secondary'
                              : 'bg-primary text-on-primary'
                          }`}
                        >
                          {done ? '✓' : idx + 1}
                        </span>
                        <span className={`font-body text-[13.5px] text-text-primary ${done ? 'line-through' : ''}`}>
                          {step}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* STEP 3: Mistake to Avoid & Source */}
          {diagnosis.matched_symptom && (
            <section aria-label="What to avoid" className="relative flex flex-col gap-2.5">
              <span
                aria-hidden="true"
                className="absolute -left-[25px] sm:-left-[33px] top-1.5 w-4 h-4 rounded-full bg-surface border-2 border-secondary"
              />
              <div className="rounded-xl bg-status-error/10 border border-status-error/40 p-3.5 flex items-start gap-2.5">
                <MaterialIcon name="block" size={17} className="text-status-error mt-0.5 shrink-0" />
                <p className="font-body text-[13px] text-text-primary">
                  <strong className="font-label">Skip this mistake:</strong>{' '}
                  {diagnosis.matched_symptom.what_not_to_do.en}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={whyOpen}
                  onClick={() => setWhyOpen((prev) => !prev)}
                  className="font-label text-[12px] text-secondary inline-flex items-center gap-1 hover:underline"
                >
                  <span>Why this happens &amp; source basis</span>
                  <MaterialIcon name={whyOpen ? 'expand_less' : 'expand_more'} size={16} />
                </button>
                {whyOpen && (
                  <div className="mt-2 rounded-xl bg-surface border border-border p-3.5 flex flex-col gap-1.5 font-body text-[12.5px] text-text-muted">
                    <div>
                      <strong className="font-label text-text-primary">Likely causes:</strong>{' '}
                      {diagnosis.matched_symptom.likely_causes.join(' ')}
                    </div>
                    <div>
                      <strong className="font-label text-text-primary">Basis:</strong>{' '}
                      {diagnosis.matched_symptom.source_basis}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
