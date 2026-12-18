import { useMemo, useState } from 'react';
import { diagnosePlantCare } from '../api/client';
import { usePlanner } from '../context/PlannerContext';
import { CareDiagnoseResponse } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

type SoilMoisture = 'soggy' | 'normal' | 'dry';

interface TriageSymptomOption {
  id: string;
  apiSymptomId: string;
  label: string;
  clue: string;
  icon: string;
}

const SYMPTOM_CARDS: TriageSymptomOption[] = [
  {
    id: 'yellow_lower',
    apiSymptomId: 'yellow_leaves',
    label: 'Yellow Lower Leaves',
    clue: 'Old bottom leaves turning pale yellow or dropping',
    icon: 'eco',
  },
  {
    id: 'wilting_wet',
    apiSymptomId: 'wilting',
    label: 'Wilting / Drooping',
    clue: 'Leaves hang limp even after watering or in midday heat',
    icon: 'water_drop',
  },
  {
    id: 'pests_white',
    apiSymptomId: 'pests',
    label: 'White Bugs / Sticky Residue',
    clue: 'Mealybugs, aphids, or fine webs under leaves',
    icon: 'bug_report',
  },
  {
    id: 'flower_drop',
    apiSymptomId: 'no_fruits',
    label: 'Flowers Dropping',
    clue: 'Plant blooms but buds fall off before fruiting',
    icon: 'local_florist',
  },
];

export function PlantDoctorTriage() {
  const { catalog, selectedEntries, sunlightBand, season, climateAdvice } = usePlanner();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [plantId, setPlantId] = useState<string>(
    selectedEntries[0]?.plant_id || catalog[0]?.id || 'tomato'
  );
  const [symptom, setSymptom] = useState<TriageSymptomOption>(SYMPTOM_CARDS[0]);
  const [moisture, setMoisture] = useState<SoilMoisture>('normal');
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<CareDiagnoseResponse | null>(null);

  const plantOptions = useMemo(() => {
    const selectedIds = new Set(selectedEntries.map((e) => e.plant_id));
    const mine = catalog.filter((p) => selectedIds.has(p.id));
    const others = catalog.filter((p) => !selectedIds.has(p.id));
    return [...mine, ...others];
  }, [catalog, selectedEntries]);

  const activePlant = catalog.find((p) => p.id === plantId);

  const runTriage = async () => {
    setLoading(true);
    try {
      const res = await diagnosePlantCare({
        plant_id: plantId,
        stage: 'vegetative',
        sunlight_hours_band: sunlightBand,
        season,
        symptom_id: symptom.apiSymptomId,
      });
      setDiagnosis(res);
    } catch {
      setDiagnosis(null);
    } finally {
      setLoading(false);
      setStep(3);
    }
  };

  const moistureProtocol =
    moisture === 'soggy'
      ? 'Stop watering for 48–72 hours. Poke 4–5 aeration holes in the soil with a stick and prop the bag on 2 bricks.'
      : moisture === 'dry'
        ? 'Bottom-soak or slow-drip water until it exits the drain holes, then add 1.5 inches of cocopeat/dry leaf mulch.'
        : 'Moisture looks balanced — focus on nutrient top-dress or targeted pest spray below.';

  return (
    <section className="rounded-3xl bg-surface border border-border p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 font-label text-[11px] uppercase tracking-wide mb-1">
            <MaterialIcon name="medical_services" size={14} />
            <span>Plant Doctor · 48-Hr Rescue Triage</span>
          </span>
          <h2 className="font-title text-title-lg text-main">
            Why is my plant struggling?
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-[12px] font-label">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`w-7 h-7 rounded-full inline-flex items-center justify-center border ${
                step === s
                  ? 'bg-primary text-on-primary border-primary font-semibold'
                  : step > s
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-raised text-text-muted border-border'
              }`}
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-3">
          <p className="font-body text-[13px] text-text-muted">
            Step 1: Which plant needs help? (Your current plan plants are listed first)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {plantOptions.slice(0, 8).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlantId(p.id)}
                className={`p-2.5 rounded-xl border text-left transition-colors ${
                  plantId === p.id
                    ? 'bg-selected-bg border-selected-border text-accent-text font-semibold'
                    : 'bg-raised border-border text-main hover:border-selected-border'
                }`}
              >
                <span className="font-label text-[13px] block truncate">{p.name.en}</span>
                <span className="font-body text-[11px] text-text-muted">
                  {p.sun === 'full' ? 'Full sun' : 'Partial sun'}
                </span>
              </button>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-primary-hover inline-flex items-center gap-1.5"
            >
              <span>Next: Pick Symptom</span>
              <MaterialIcon name="arrow_forward" size={16} />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-3">
          <p className="font-body text-[13px] text-text-muted">
            Step 2: What do you see on <strong>{activePlant?.name.en || plantId}</strong>, and how does the top 2 inches of soil feel?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SYMPTOM_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSymptom(card)}
                className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-colors ${
                  symptom.id === card.id
                    ? 'bg-selected-bg border-selected-border'
                    : 'bg-raised border-border hover:border-selected-border'
                }`}
              >
                <MaterialIcon name={card.icon} size={20} className="text-accent-text shrink-0 mt-0.5" />
                <div>
                  <span className="font-label text-[13px] font-semibold text-main block">
                    {card.label}
                  </span>
                  <span className="font-body text-[12px] text-text-muted">{card.clue}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-label text-[12px] text-text-muted">Soil feel:</span>
            {(['soggy', 'normal', 'dry'] as SoilMoisture[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMoisture(m)}
                className={`px-3 py-1.5 rounded-full border font-label text-[12px] capitalize ${
                  moisture === m
                    ? 'bg-main text-surface border-main'
                    : 'bg-raised border-border text-main'
                }`}
              >
                {m === 'soggy' ? 'Soggy / Wet' : m === 'dry' ? 'Bone Dry' : 'Moist / Normal'}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-3.5 py-2 rounded-xl bg-raised border border-border font-label text-[12.5px] text-main"
            >
              Back
            </button>
            <button
              type="button"
              onClick={runTriage}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-[13px] font-semibold hover:bg-primary-hover inline-flex items-center gap-1.5"
            >
              <MaterialIcon name="healing" size={16} />
              <span>{loading ? 'Diagnosing...' : 'Get 48-Hr Rescue Plan'}</span>
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="rounded-2xl bg-raised border border-border p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-title-md text-main">
              Rescue Protocol: {activePlant?.name.en || plantId} · {symptom.label}
            </h3>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-3 py-1 rounded-full bg-surface border border-border font-label text-[12px] text-main hover:border-selected-border"
            >
              Check another plant
            </button>
          </div>

          <div className="rounded-xl bg-surface border border-border p-3">
            <span className="font-label text-[11px] uppercase tracking-wide text-accent-text block mb-1">
              1. Immediate Water & Root Action
            </span>
            <p className="font-body text-[13px] text-main">{moistureProtocol}</p>
          </div>

          {diagnosis?.matched_symptom && (
            <div className="rounded-xl bg-surface border border-border p-3 space-y-1.5">
              <span className="font-label text-[11px] uppercase tracking-wide text-accent-text block">
                2. Root Cause &amp; Treatment ({diagnosis.matched_symptom.symptom_title.en})
              </span>
              <p className="font-body text-[13px] text-main">
                {diagnosis.matched_symptom.immediate_fix_steps.join(' ')}
              </p>
              <p className="font-body text-[12px] text-text-muted">
                Avoid: {diagnosis.matched_symptom.what_not_to_do.en}
              </p>
            </div>
          )}

          {climateAdvice && (
            <div className="rounded-xl bg-surface border border-border p-3">
              <span className="font-label text-[11px] uppercase tracking-wide text-accent-text block mb-1">
                3. {climateAdvice.city.name} ({season}) Adjustment
              </span>
              <p className="font-body text-[12.5px] text-main">{climateAdvice.watering_rule}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
