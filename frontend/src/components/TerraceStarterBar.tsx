import { useState } from 'react';
import { optimizeGardenPlan } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { CityId, OptimizeGoal, PlantId, Season, SunlightBand } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

const AREA_BY_SIZE = {
  balcony: 54,
  medium: 96,
  terrace: 150,
} as const;

const GOAL_STEPS: {
  id: string;
  budgetInr: number;
  weeklyMinutes: number;
  goal: OptimizeGoal;
  label: string;
  outcome: string;
}[] = [
  {
    id: 'starter',
    budgetInr: 750,
    weeklyMinutes: 10,
    goal: 'quick_harvest',
    label: '10 min/wk',
    outcome: 'Fast 30-day greens & chai herbs',
  },
  {
    id: 'everyday',
    budgetInr: 1250,
    weeklyMinutes: 20,
    goal: 'max_variety',
    label: '20 min/wk',
    outcome: 'Everyday tadka, salad & chillies',
  },
  {
    id: 'harvest',
    budgetInr: 1850,
    weeklyMinutes: 35,
    goal: 'max_variety',
    label: '35 min/wk',
    outcome: 'Full kitchen harvest terrace',
  },
];

const ADDON_PACKS: {
  id: string;
  label: string;
  plants: Record<PlantId, number>;
}[] = [
  { id: 'chai', label: 'Chai Herbs', plants: { coriander: 1, mint: 1, tulsi: 1 } },
  { id: 'tadka', label: 'Tadka Pack', plants: { curry_leaf: 1, chilli: 1 } },
  { id: 'salad', label: 'Salad Bowl', plants: { cherry_tomato: 1, spinach: 1, radish: 1 } },
  { id: 'hardy', label: 'Summer Hardy', plants: { okra: 1, brinjal: 1, marigold: 1 } },
];

const QUICK_INTENTS: {
  label: string;
  query: string;
  goal: OptimizeGoal;
  sun?: SunlightBand;
  budget?: number;
}[] = [
  { label: '30-day greens', query: 'fast 30-day greens under ₹900', goal: 'quick_harvest', budget: 900 },
  { label: '3-hr shade balcony', query: '3-hr shade balcony herbs', goal: 'low_effort', sun: 'partial', budget: 1000 },
  { label: 'Max kitchen harvest', query: 'max variety kitchen harvest', goal: 'max_variety', budget: 1800 },
];

function parseIntentQuery(
  raw: string,
  defaultSun: SunlightBand
): {
  budget_inr: number;
  weekly_minutes: number;
  sunlight_hours_band: SunlightBand;
  goal: OptimizeGoal;
} {
  const q = raw.toLowerCase();
  const numMatch = q.match(/\b(\d{3,5})\b/);
  const parsedBudget = numMatch ? Math.max(400, Math.min(10000, Number(numMatch[1]))) : 1200;

  let sun: SunlightBand = defaultSun;
  if (q.includes('shade') || q.includes('balcony') || q.includes('3-hr') || q.includes('partial')) {
    sun = 'partial';
  } else if (q.includes('full sun') || q.includes('rooftop') || q.includes('open')) {
    sun = 'full';
  }

  let goal: OptimizeGoal = 'quick_harvest';
  let weeklyMinutes = 20;
  if (q.includes('easy') || q.includes('low') || q.includes('busy')) {
    goal = 'low_effort';
    weeklyMinutes = 12;
  } else if (q.includes('max') || q.includes('variety') || q.includes('full') || q.includes('harvest')) {
    goal = 'max_variety';
    weeklyMinutes = 30;
  }

  return {
    budget_inr: parsedBudget,
    weekly_minutes: weeklyMinutes,
    sunlight_hours_band: sun,
    goal,
  };
}

interface TerraceStarterBarProps {
  onOpenPicker: () => void;
}

export function TerraceStarterBar({ onOpenPicker }: TerraceStarterBarProps) {
  const { formatWhole } = useCurrency();
  const {
    city,
    cities,
    season,
    startMode,
    sunlightBand,
    terraceLayout,
    selectedPlants,
    setCity,
    setSeason,
    setStartMode,
    setSunlightBand,
    applyOptimizedPicks,
    togglePlantPack,
    clearPlants,
  } = usePlanner();

  const [intentQuery, setIntentQuery] = useState('');
  const [goalIdx, setGoalIdx] = useState<number>(1);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [summaryNote, setSummaryNote] = useState<string | null>(null);
  const [optError, setOptError] = useState<string | null>(null);

  const runOptimizer = async (params: {
    budget_inr: number;
    weekly_minutes: number;
    sunlight_hours_band: SunlightBand;
    goal: OptimizeGoal;
  }) => {
    setIsOptimizing(true);
    setOptError(null);
    try {
      const res = await optimizeGardenPlan({
        budget_inr: params.budget_inr,
        area_sqft: AREA_BY_SIZE[terraceLayout.size] ?? 96,
        weekly_minutes: params.weekly_minutes,
        sunlight_hours_band: params.sunlight_hours_band,
        season,
        city,
        goal: params.goal,
      });
      if (params.sunlight_hours_band !== sunlightBand) {
        setSunlightBand(params.sunlight_hours_band);
      }
      applyOptimizedPicks(res.picks);
      setSummaryNote(res.summary);
    } catch (err) {
      setOptError(err instanceof Error ? err.message : 'Could not optimize terrace.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleIntentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intentQuery.trim()) return;
    runOptimizer(parseIntentQuery(intentQuery, sunlightBand));
  };

  const handleGoalChange = (nextIdx: number) => {
    setGoalIdx(nextIdx);
    const step = GOAL_STEPS[nextIdx];
    if (!step) return;
    runOptimizer({
      budget_inr: step.budgetInr,
      weekly_minutes: step.weeklyMinutes,
      sunlight_hours_band: sunlightBand,
      goal: step.goal,
    });
  };

  const currentGoal = GOAL_STEPS[goalIdx];
  const hasPlants = Object.keys(selectedPlants).length > 0;

  return (
    <section
      aria-label="Terrace starter controls"
      className="no-print rounded-2xl bg-raised border border-border p-3.5 sm:p-4 flex flex-col gap-3.5 shadow-soft"
    >
      {/* 1. Command / Intent Bar + Custom Picker Trigger */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <form onSubmit={handleIntentSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <MaterialIcon
              name="search"
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <input
              type="text"
              value={intentQuery}
              onChange={(e) => setIntentQuery(e.target.value)}
              placeholder='What do you want to grow? (e.g. "under ₹1000", "3-hr shade balcony")'
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-bg border border-border focus:border-primary focus:outline-none font-body text-[13px] text-text-primary placeholder:text-text-muted"
            />
          </div>
          <button
            type="submit"
            disabled={isOptimizing || !intentQuery.trim()}
            className="h-10 px-4 rounded-xl bg-primary text-on-primary font-label text-[12.5px] font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 shrink-0"
          >
            {isOptimizing ? 'Building…' : 'Auto-build'}
          </button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPicker}
            className="h-10 px-3.5 rounded-xl bg-bg border border-border hover:border-primary font-label text-[12.5px] font-semibold text-text-primary inline-flex items-center gap-1.5 transition-colors"
          >
            <MaterialIcon name="tune" size={15} />
            <span>Custom Pick</span>
          </button>
          {hasPlants && (
            <button
              type="button"
              onClick={() => {
                clearPlants();
                setSummaryNote(null);
              }}
              className="h-10 px-3 rounded-xl bg-bg border border-border hover:border-status-error/50 font-label text-[12px] text-text-muted hover:text-status-error transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Terrace Context Controls (Mode, Sun, City, Season) */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
        <div className="inline-flex p-0.5 rounded-full bg-bg border border-border">
          <button
            type="button"
            onClick={() => setStartMode('scratch')}
            className={`h-8 px-3 rounded-full font-label text-[12px] transition-colors ${
              startMode === 'scratch'
                ? 'bg-secondary text-on-secondary font-semibold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Need new bags
          </button>
          <button
            type="button"
            onClick={() => setStartMode('existing')}
            className={`h-8 px-3 rounded-full font-label text-[12px] transition-colors ${
              startMode === 'existing'
                ? 'bg-secondary text-on-secondary font-semibold'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            Already have pots
          </button>
        </div>

        <div className="inline-flex p-0.5 rounded-full bg-bg border border-border">
          {(
            [
              { id: 'full', label: 'Sunny 6+h' },
              { id: 'partial', label: 'Medium 3–5h' },
              { id: 'shade', label: 'Shady <3h' },
            ] as { id: SunlightBand; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSunlightBand(opt.id)}
              className={`h-8 px-3 rounded-full font-label text-[12px] transition-colors ${
                sunlightBand === opt.id
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          aria-label="City climate"
          value={city}
          onChange={(e) => setCity(e.target.value as CityId)}
          className="h-9 px-3 rounded-full bg-bg border border-border font-label text-[12px] text-text-primary focus:outline-none focus:border-primary"
        >
          {(cities.length > 0
            ? cities
            : [
                { id: 'bengaluru', name: 'Bengaluru' },
                { id: 'delhi', name: 'Delhi NCR' },
                { id: 'mumbai', name: 'Mumbai' },
                { id: 'chennai', name: 'Chennai' },
                { id: 'hyderabad', name: 'Hyderabad' },
                { id: 'pune', name: 'Pune' },
                { id: 'kolkata', name: 'Kolkata' },
              ]
          ).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Planting season"
          value={season}
          onChange={(e) => setSeason(e.target.value as Season)}
          className="h-9 px-3 rounded-full bg-bg border border-border font-label text-[12px] text-text-primary focus:outline-none focus:border-primary"
        >
          <option value="summer">Summer</option>
          <option value="monsoon">Monsoon</option>
          <option value="winter">Winter</option>
        </select>
      </div>

      {/* Quick Intent Chips + Goal Slider */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2 border-t border-border items-center">
        {/* 2. Budget & Effort Goal Slider */}
        <div className="lg:col-span-6 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <span className="font-label font-semibold text-text-primary">
              Goal: {formatWhole(currentGoal.budgetInr)} · {currentGoal.label}
            </span>
            <span className="font-body text-text-muted truncate">{currentGoal.outcome}</span>
          </div>
          <input
            type="range"
            min={0}
            max={GOAL_STEPS.length - 1}
            step={1}
            aria-label="Budget and weekly effort goal"
            value={goalIdx}
            onChange={(e) => handleGoalChange(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer h-1.5 rounded-full bg-raised"
          />
          <div className="flex justify-between text-[10.5px] font-mono text-text-muted">
            {GOAL_STEPS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                onClick={() => handleGoalChange(idx)}
                className={idx === goalIdx ? 'text-primary font-bold' : 'hover:text-text-primary'}
              >
                {formatWhole(st.budgetInr)}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Composable Add-On Pack Chips + Quick Intents */}
        <div className="lg:col-span-6 flex flex-col gap-1.5">
          <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
            Layer Add-On Packs (Mix &amp; Match)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ADDON_PACKS.map((pack) => {
              const active = Object.entries(pack.plants).every(
                ([pid, count]) => (selectedPlants[pid] || 0) >= count
              );
              return (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => togglePlantPack(pack.plants)}
                  className={`h-8 px-3 rounded-full border font-label text-[12px] inline-flex items-center gap-1 transition-colors ${
                    active
                      ? 'bg-secondary text-on-secondary border-secondary font-semibold'
                      : 'bg-bg border-border text-text-primary hover:border-primary'
                  }`}
                >
                  <MaterialIcon name={active ? 'check' : 'add'} size={14} />
                  <span>{pack.label}</span>
                </button>
              );
            })}
            {QUICK_INTENTS.map((qi) => (
              <button
                key={qi.label}
                type="button"
                onClick={() => {
                  setIntentQuery(qi.query);
                  runOptimizer({
                    budget_inr: qi.budget ?? 1200,
                    weekly_minutes: qi.goal === 'low_effort' ? 12 : 25,
                    sunlight_hours_band: qi.sun ?? sunlightBand,
                    goal: qi.goal,
                  });
                }}
                className="h-8 px-2.5 rounded-full bg-bg border border-border hover:border-primary font-label text-[11.5px] text-text-muted hover:text-text-primary transition-colors"
              >
                {qi.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {optError && (
        <div className="text-[12px] font-body text-status-error">{optError}</div>
      )}
      {summaryNote && !optError && (
        <div className="text-[12px] font-body text-text-muted flex items-center gap-1.5">
          <MaterialIcon name="auto_awesome" size={14} className="text-primary shrink-0" />
          <span>{summaryNote}</span>
        </div>
      )}
    </section>
  );
}
