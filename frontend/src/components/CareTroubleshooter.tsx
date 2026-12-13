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
  SunlightBand,
} from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

const STAGES: { id: GrowthStage; label: string; hint: string; icon: string }[] = [
  { id: 'seedling', label: 'Seedling', hint: '0–3 wks', icon: 'spa' },
  { id: 'vegetative', label: 'Leafy Growth', hint: '3–6 wks', icon: 'eco' },
  { id: 'flowering', label: 'Flowering', hint: 'Buds open', icon: 'local_florist' },
  { id: 'fruiting', label: 'Fruiting', hint: 'Harvesting', icon: 'nutrition' },
];

const SUN_OPTIONS: { id: SunlightBand; label: string }[] = [
  { id: 'full', label: '6+ hrs Sun' },
  { id: 'partial', label: '3–5 hrs Sun' },
  { id: 'shade', label: '<3 hrs Shade' },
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
  const [symptomId, setSymptomId] = useState<string>('');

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
  }, [plantId, stage, containerId, sunlightBand, symptomId, retryToken, t.care.loadError]);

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
      {/* Control Card: Plant, Stage, Pot/Sun, Symptom */}
      <section
        aria-label={t.care.controlsAria}
        className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
      >
        {/* Selected Garden Quick Switcher if user has planned plants */}
        {selectedEntries.length > 0 && plants.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
              {t.care.fromYourGardenLabel}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedEntries.map((entry) => {
                const plantObj = plants.find((p) => p.id === entry.plant_id);
                const label = plantObj?.name.en ?? entry.plant_id;
                const isSelected = plantId === entry.plant_id;
                return (
                  <button
                    key={entry.plant_id}
                    type="button"
                    onClick={() => handleSelectPlant(entry.plant_id)}
                    className={`min-h-[34px] px-3 py-1 rounded-full font-label text-[12px] transition-colors border ${
                      isSelected
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-raised text-text-primary border-border hover:border-selected-border'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Plant + Pot + Sunlight row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
              {t.care.plantLabel}
            </span>
            <select
              value={plantId}
              onChange={(e) => handleSelectPlant(e.target.value)}
              className="min-h-[42px] px-3 py-1.5 rounded-xl bg-raised border border-border font-body text-[14px] text-text-primary focus:border-accent focus:outline-none"
            >
              {plants.length === 0 ? (
                <option value="tomato">Tomato</option>
              ) : (
                plants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name.en} (min {p.min_bag_size}&quot;)
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
              {t.care.potLabel}
            </span>
            <select
              value={containerId}
              onChange={(e) => setContainerId(e.target.value)}
              className="min-h-[42px] px-3 py-1.5 rounded-xl bg-raised border border-border font-body text-[14px] text-text-primary focus:border-accent focus:outline-none"
            >
              <option value="">{t.care.potNotSureOption}</option>
              {containers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id.replace('x', '×')} ({c.volume_liters} L)
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
              {t.care.sunlightLabel}
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-raised border border-border">
              {SUN_OPTIONS.map((opt) => {
                const active = sunlightBand === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSunlightBand(opt.id)}
                    className={`min-h-[34px] px-1.5 py-1 rounded-lg font-label text-[11px] leading-tight transition-colors ${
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

        {/* Growth Stage */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
            {t.care.stageLabel}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label={t.care.stageLabel}>
            {STAGES.map((item) => {
              const active = stage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setStage(item.id)}
                  className={`min-h-[54px] px-3 py-2 rounded-xl border text-left flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-raised text-text-primary border-border hover:border-selected-border'
                  }`}
                >
                  <MaterialIcon
                    name={item.icon}
                    size={18}
                    className={active ? 'text-on-primary' : 'text-accent-text'}
                  />
                  <div className="min-w-0">
                    <div className="font-label text-[13px] leading-tight truncate">
                      {item.label}
                    </div>
                    <div
                      className={`font-body text-[11px] leading-tight ${
                        active ? 'opacity-85' : 'text-text-muted'
                      }`}
                    >
                      {item.hint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* What's happening right now? */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
            {t.care.symptomLabel}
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
              <span>{t.care.noIssueOption}</span>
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

      {/* Diagnosis & Stage Care Output */}
      {diagnosis && (
        <div className={`flex flex-col gap-3.5 transition-opacity ${isDiagnosing ? 'opacity-70' : 'opacity-100'}`}>
          {/* Honest Pot / Sunlight Mismatch Checks */}
          {diagnosis.pot_check && (
            <aside
              role="status"
              className="warm-card rounded-xl border-l-4 border-l-status-error p-4 flex items-start gap-2.5"
            >
              <MaterialIcon name="warning" size={22} className="text-status-error mt-0.5 shrink-0" />
              <p className="font-body text-body-md text-text-primary text-pretty">
                <strong className="font-label">Pot Size Check:</strong>{' '}
                {diagnosis.pot_check.message.en}
              </p>
            </aside>
          )}

          {diagnosis.sunlight_check && (
            <aside
              role="status"
              className="warm-card rounded-xl border-l-4 border-l-status-warning p-4 flex items-start gap-2.5"
            >
              <MaterialIcon name="wb_twilight" size={22} className="text-status-warning mt-0.5 shrink-0" />
              <p className="font-body text-body-md text-text-primary text-pretty">
                <strong className="font-label">Sunlight Check:</strong>{' '}
                {diagnosis.sunlight_check.message.en}
              </p>
            </aside>
          )}

          {/* Verifiable Symptom Diagnosis */}
          {diagnosis.matched_symptom && (
            <article className="warm-card-tinted rounded-2xl border-t-[3px] border-t-primary p-4 sm:p-5 flex flex-col gap-3.5">
              <header className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[12px] uppercase tracking-wide text-accent-text">
                    {t.care.diagnosisEyebrow}
                  </span>
                  <h2 className="font-title text-title-lg text-text-primary">
                    {diagnosis.matched_symptom.symptom_title.en}
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-surface border border-border font-label text-[12px] text-text-muted">
                  {diagnosis.plant.name.en}
                </span>
              </header>

              {/* Step 1: 5-Second Physical Check */}
              <div className="rounded-xl bg-surface-elevated border border-primary/40 p-3.5 flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 font-label text-[13px] text-primary">
                  <MaterialIcon name="touch_app" size={18} />
                  <span>{t.care.fiveSecCheckHeading}</span>
                </div>
                <p className="font-body text-body-md text-text-primary text-pretty">
                  {diagnosis.matched_symptom.five_sec_check.en}
                </p>
                <div className="pt-1 text-[13px] font-body text-text-muted">
                  <strong className="font-label text-text-primary">{t.care.likelyCausesLabel}</strong>{' '}
                  {diagnosis.matched_symptom.likely_causes.join(' ')}
                </div>
              </div>

              {/* Step 2: Exact 48-Hour Fix */}
              <div className="flex flex-col gap-2">
                <h3 className="font-label text-label-md text-text-primary">
                  {t.care.fixStepsHeading}
                </h3>
                <ol className="flex flex-col gap-2">
                  {diagnosis.matched_symptom.immediate_fix_steps.map((step, idx) => (
                    <li
                      key={step}
                      className="rounded-xl bg-raised border border-border p-3 flex items-start gap-2.5"
                    >
                      <span className="w-5 h-5 rounded-full bg-primary text-on-primary font-mono text-[11px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="font-body text-[14px] text-text-primary text-pretty">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* What NOT to do */}
              <div className="rounded-xl bg-raised border-l-4 border-l-status-error border border-border p-3.5 flex items-start gap-2.5">
                <MaterialIcon name="block" size={18} className="text-status-error mt-0.5 shrink-0" />
                <p className="font-body text-[13px] text-text-primary text-pretty">
                  <strong className="font-label">{t.care.avoidHeading}</strong>{' '}
                  {diagnosis.matched_symptom.what_not_to_do.en}
                </p>
              </div>

              {/* Recovery + Basis */}
              <div className="pt-2 border-t border-border flex flex-col gap-1 font-body text-[12px] text-text-muted">
                <div>
                  <strong className="font-label text-text-primary">{t.care.recoveryLabel}</strong>{' '}
                  {diagnosis.matched_symptom.expected_recovery_window}
                </div>
                <div>
                  <strong className="font-label text-text-primary">{t.care.basisLabel}</strong>{' '}
                  {diagnosis.matched_symptom.source_basis}
                </div>
              </div>
            </article>
          )}

          {/* Stage Care Baseline Card */}
          <article className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="yard" size={20} className="text-accent-text" />
                <h2 className="font-title text-title-lg text-text-primary">
                  {diagnosis.plant.name.en} · {STAGES.find((s) => s.id === diagnosis.stage_guidance.stage)?.label} Care
                </h2>
              </div>
              <span className="font-mono text-[12px] px-2.5 py-0.5 rounded-full bg-raised border border-border text-text-muted">
                {diagnosis.plant.sunlight_hours} · min {diagnosis.plant.min_bag_size}&quot;
              </span>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-raised border border-border p-3 flex flex-col gap-1">
                <span className="font-label text-[12px] text-accent-text inline-flex items-center gap-1">
                  <MaterialIcon name="water_drop" size={15} />
                  <span>{t.care.wateringLabel}</span>
                </span>
                <p className="font-body text-[13px] text-text-primary text-pretty">
                  {diagnosis.stage_guidance.watering_rule}
                </p>
              </div>

              <div className="rounded-xl bg-raised border border-border p-3 flex flex-col gap-1">
                <span className="font-label text-[12px] text-primary inline-flex items-center gap-1">
                  <MaterialIcon name="compost" size={15} />
                  <span>{t.care.feedingLabel}</span>
                </span>
                <p className="font-body text-[13px] text-text-primary text-pretty">
                  {diagnosis.stage_guidance.feeding_rule}
                </p>
              </div>

              <div className="rounded-xl bg-raised border border-border p-3 flex flex-col gap-1">
                <span className="font-label text-[12px] text-status-warning inline-flex items-center gap-1">
                  <MaterialIcon name="visibility" size={15} />
                  <span>{t.care.watchoutLabel}</span>
                </span>
                <p className="font-body text-[13px] text-text-primary text-pretty">
                  {diagnosis.stage_guidance.watchout}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-surface-elevated border border-border p-3 flex items-start gap-2.5">
              <MaterialIcon name="lightbulb" size={18} className="text-icon-gold mt-0.5 shrink-0" />
              <p className="font-body text-[13px] text-text-primary text-pretty">
                <strong className="font-label">{diagnosis.plant.name.en} tip:</strong>{' '}
                {diagnosis.plant_specific_tip.en}
              </p>
            </div>

            <p className="font-body text-[12px] text-text-muted">
              {diagnosis.verification_note}
            </p>
          </article>
        </div>
      )}
    </div>
  );
}
