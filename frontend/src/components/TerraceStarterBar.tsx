import { useState } from 'react';
import { optimizeGardenPlan } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { usePlanner } from '../context/PlannerContext';
import { ApiPlant, OptimizeGoal, PlantId, SunlightBand } from '../types/garden';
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

const PLANT_ALIASES: Record<string, string[]> = {
  tomato: ['tomato', 'tamatar'],
  coriander: ['coriander', 'cilantro', 'dhaniya', 'dhania'],
  chilli: ['chilli', 'chili', 'mirchi', 'mirch', 'pepper'],
  spinach: ['spinach', 'palak'],
  mint: ['mint', 'pudina'],
  brinjal: ['brinjal', 'eggplant', 'aubergine', 'baingan'],
  okra: ['okra', 'bhindi', 'ladyfinger', 'lady finger'],
  fenugreek: ['fenugreek', 'methi'],
  radish: ['radish', 'mooli', 'muli'],
  marigold: ['marigold', 'genda'],
  tulsi: ['tulsi', 'holy basil'],
  curry_leaf: ['curry leaf', 'curry leaves', 'kadi patta', 'kadhi patta'],
  bottle_gourd: ['bottle gourd', 'lauki', 'ghiya', 'doodhi'],
  cherry_tomato: ['cherry tomato', 'cherry tomatoes'],
  lemongrass: ['lemongrass', 'lemon grass'],
  sweet_basil: ['sweet basil', 'basil'],
  cucumber: ['cucumber', 'kheera', 'kakdi'],
  bitter_gourd: ['bitter gourd', 'karela'],
  ridge_gourd: ['ridge gourd', 'turai', 'tori'],
  french_beans: ['french beans', 'beans', 'sem'],
  carrot: ['carrot', 'gajar'],
  beetroot: ['beetroot', 'beet', 'chukandar'],
  amaranthus: ['amaranthus', 'chaulai', 'lal saag'],
  spring_onion: ['spring onion', 'scallion', 'hara pyaz', 'pyaz'],
  strawberry: ['strawberry', 'strawberries'],
};

const TAG_RULES: { keywords: RegExp; tag: string; label: string }[] = [
  { keywords: /\b(herbs?|chai|tea)\b/, tag: 'herb', label: 'herbs' },
  { keywords: /\b(leafy|greens?|saag)\b/, tag: 'leafy', label: 'leafy greens' },
  { keywords: /\b(veg|veggies|vegetables?|sabzi)\b/, tag: 'vegetable', label: 'vegetables' },
  { keywords: /\b(climbers?|vines?|trellis)\b/, tag: 'climber', label: 'climbers' },
  { keywords: /\b(roots?)\b/, tag: 'root', label: 'root crops' },
  { keywords: /\b(flowers?|pollinators?|bees?)\b/, tag: 'flower', label: 'flowers' },
  { keywords: /\b(fruits?|fruiting|berries|berry)\b/, tag: 'fruiting', label: 'fruiting' },
  { keywords: /\b(fast|quick|30-day|30 day)\b/, tag: 'fast-growing', label: 'fast-growing' },
  { keywords: /\b(tough|hardy|beginner)\b/, tag: 'tough', label: 'hardy' },
];

const THEME_PLANTS: { keywords: RegExp; ids: string[]; label: string }[] = [
  { keywords: /\b(salad)\b/, ids: ['cherry_tomato', 'spinach', 'radish', 'cucumber'], label: 'salad mix' },
  { keywords: /\b(tadka)\b/, ids: ['curry_leaf', 'chilli', 'coriander'], label: 'tadka mix' },
  { keywords: /\b(chai|tea)\b/, ids: ['mint', 'tulsi', 'lemongrass'], label: 'chai herbs' },
];

function parseIntentQuery(
  raw: string,
  defaultSun: SunlightBand,
  catalog: ApiPlant[]
): {
  budget_inr: number;
  weekly_minutes: number;
  sunlight_hours_band: SunlightBand;
  goal: OptimizeGoal;
  preferred_plant_ids: string[];
  preferred_tags: string[];
  max_bags?: number;
  matched: boolean;
  matchedSummary: string[];
} {
  const q = raw.toLowerCase();
  const matchedSummary: string[] = [];

  // Budget: supports "₹900", "under 1000", "1.5k", "2k"
  let parsedBudget = 1200;
  let hasBudgetMatch = false;
  const kMatch = q.match(/\b(\d+(?:\.\d+)?)\s*k\b/);
  const numMatch = q.match(/\b(\d{3,5})\b/);
  if (kMatch) {
    parsedBudget = Math.max(400, Math.min(10000, Math.round(Number(kMatch[1]) * 1000)));
    hasBudgetMatch = true;
    matchedSummary.push(`₹${parsedBudget.toLocaleString('en-IN')}`);
  } else if (numMatch) {
    parsedBudget = Math.max(400, Math.min(10000, Number(numMatch[1])));
    hasBudgetMatch = true;
    matchedSummary.push(`₹${parsedBudget.toLocaleString('en-IN')}`);
  }

  // Pot / bag count: e.g. "4 pots", "6 bags"
  let maxBags: number | undefined;
  const bagMatch = q.match(/\b(\d{1,2})\s*(?:pots?|bags?|containers?)\b/);
  if (bagMatch) {
    maxBags = Math.max(1, Math.min(20, Number(bagMatch[1])));
    matchedSummary.push(`${maxBags} pots`);
  }

  let sun: SunlightBand = defaultSun;
  let hasSunMatch = false;
  if (q.includes('shade') || q.includes('balcony') || q.includes('3-hr') || q.includes('partial')) {
    sun = 'partial';
    hasSunMatch = true;
    matchedSummary.push('partial sun');
  } else if (q.includes('full sun') || q.includes('rooftop') || q.includes('open')) {
    sun = 'full';
    hasSunMatch = true;
    matchedSummary.push('full sun');
  }

  let goal: OptimizeGoal = 'quick_harvest';
  let weeklyMinutes = 20;
  let hasGoalMatch = false;
  if (q.includes('easy') || q.includes('low') || q.includes('busy')) {
    goal = 'low_effort';
    weeklyMinutes = 12;
    hasGoalMatch = true;
    matchedSummary.push('low effort');
  } else if (q.includes('max') || q.includes('variety') || q.includes('full') || q.includes('harvest')) {
    goal = 'max_variety';
    weeklyMinutes = 30;
    hasGoalMatch = true;
    matchedSummary.push('max variety');
  }

  // Match specific plants by catalog name/id + aliases (check longer phrases first, e.g. cherry_tomato before tomato)
  const plantIds = new Set<string>();
  const plantNames: string[] = [];
  const catalogById = new Map(catalog.map((p) => [p.id, p]));

  const orderedEntries = Object.entries(PLANT_ALIASES).sort(
    (a, b) => Math.max(...b[1].map((s) => s.length)) - Math.max(...a[1].map((s) => s.length))
  );
  for (const [id, aliases] of orderedEntries) {
    // Avoid matching 'tomato' again if 'cherry_tomato' already matched on 'cherry tomato'
    if (id === 'tomato' && plantIds.has('cherry_tomato') && !q.replace(/cherry\s+tomato(?:es)?/g, '').includes('tomato')) {
      continue;
    }
    if (aliases.some((alias) => new RegExp(`\\b${alias.replace(/\s+/g, '\\s+')}\\b`).test(q))) {
      plantIds.add(id);
      plantNames.push(catalogById.get(id)?.name.en ?? id);
    }
  }
  for (const p of catalog) {
    if (plantIds.has(p.id)) continue;
    const en = p.name.en.toLowerCase();
    if (q.includes(en) || q.includes(p.id.replace(/_/g, ' '))) {
      plantIds.add(p.id);
      plantNames.push(p.name.en);
    }
  }

  for (const theme of THEME_PLANTS) {
    if (theme.keywords.test(q)) {
      theme.ids.forEach((id) => plantIds.add(id));
      matchedSummary.push(theme.label);
    }
  }

  const preferredTags = new Set<string>();
  for (const rule of TAG_RULES) {
    if (rule.keywords.test(q)) {
      preferredTags.add(rule.tag);
      matchedSummary.push(rule.label);
    }
  }

  if (plantNames.length > 0) {
    matchedSummary.unshift(plantNames.slice(0, 4).join(', '));
  }

  const matched = Boolean(
    hasBudgetMatch ||
      maxBags !== undefined ||
      hasSunMatch ||
      hasGoalMatch ||
      plantIds.size > 0 ||
      preferredTags.size > 0
  );

  return {
    budget_inr: parsedBudget,
    weekly_minutes: weeklyMinutes,
    sunlight_hours_band: sun,
    goal,
    preferred_plant_ids: Array.from(plantIds),
    preferred_tags: Array.from(preferredTags),
    max_bags: maxBags,
    matched,
    matchedSummary,
  };
}

interface TerraceStarterBarProps {
  onOpenPicker: () => void;
}

export function TerraceStarterBar({ onOpenPicker }: TerraceStarterBarProps) {
  const { formatWhole } = useCurrency();
  const {
    city,
    season,
    startMode,
    sunlightBand,
    terraceLayout,
    selectedPlants,
    catalog,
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

  const runOptimizer = async (
    params: {
      budget_inr: number;
      weekly_minutes: number;
      sunlight_hours_band: SunlightBand;
      goal: OptimizeGoal;
      preferred_plant_ids?: string[];
      preferred_tags?: string[];
      max_bags?: number;
    },
    matchedSummary?: string[]
  ) => {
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
        preferred_plant_ids: params.preferred_plant_ids,
        preferred_tags: params.preferred_tags,
        max_bags: params.max_bags,
      });
      if (params.sunlight_hours_band !== sunlightBand) {
        setSunlightBand(params.sunlight_hours_band);
      }
      applyOptimizedPicks(res.picks);
      if (matchedSummary && matchedSummary.length > 0) {
        setSummaryNote(`Matched ${matchedSummary.join(' · ')} — ${res.summary}`);
      } else {
        setSummaryNote(res.summary);
      }
    } catch (err) {
      setOptError(err instanceof Error ? err.message : 'Could not optimize terrace.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleIntentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = intentQuery.trim();
    if (!trimmed) return;
    const parsed = parseIntentQuery(trimmed, sunlightBand, catalog);
    if (!parsed.matched) {
      setOptError(null);
      setSummaryNote(
        `Nothing matched "${trimmed}" yet — we're improving search and will add support for more crops and queries soon.`
      );
      return;
    }
    runOptimizer(parsed, parsed.matchedSummary);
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
        <form onSubmit={handleIntentSubmit} className="flex-1">
          <div className="relative">
            <MaterialIcon
              name="search"
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
            />
            <input
              id="planner-intent-query"
              name="intentQuery"
              aria-label="Search crops, categories, or budget"
              type="text"
              value={intentQuery}
              onChange={(e) => setIntentQuery(e.target.value)}
              disabled={isOptimizing}
              placeholder='Search crops or constraints & press Enter (e.g. "tomato, mint under ₹1000", "leafy greens")'
              className={`w-full h-10 pl-9 ${isOptimizing ? 'pr-24' : 'pr-10'} rounded-xl bg-bg border border-border focus:border-primary focus:outline-none font-body text-[13px] text-text-primary placeholder:text-text-muted disabled:opacity-60`}
            />
            {isOptimizing ? (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 font-label text-[11.5px] text-text-muted">
                Searching…
              </span>
            ) : (
              intentQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setIntentQuery('');
                    setSummaryNote(null);
                    setOptError(null);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md inline-flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-raised transition-colors"
                >
                  <MaterialIcon name="close" size={15} />
                </button>
              )
            )}
          </div>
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

      {/* Terrace Context Controls (Mode, Sun, Goal) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-border">
        <div className="flex flex-wrap items-center gap-2">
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
                    ? 'bg-secondary text-on-secondary font-semibold'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Budget & Effort Goal Pills */}
        <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-bg border border-border" title={currentGoal.outcome}>
          {GOAL_STEPS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => handleGoalChange(idx)}
              className={`h-8 px-3 rounded-full font-label text-[12px] transition-colors ${
                idx === goalIdx
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {formatWhole(st.budgetInr)} · {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Composable Add-On Packs + Quick Presets (Clearly Separated) */}
      <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-border">
        <span className="font-label text-[11px] uppercase tracking-wider text-text-muted mr-0.5">
          Add-on packs:
        </span>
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
                  : 'bg-bg border-border text-text-primary hover:border-secondary'
              }`}
            >
              <MaterialIcon name={active ? 'check' : 'add'} size={14} />
              <span>{pack.label}</span>
            </button>
          );
        })}

        <span className="hidden sm:inline-block h-4 w-px bg-border mx-1" aria-hidden="true" />

        <span className="font-label text-[11px] uppercase tracking-wider text-text-muted mr-0.5">
          Quick presets:
        </span>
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
            className="h-8 px-2.5 rounded-full bg-bg/60 border border-border/80 hover:border-primary font-label text-[11.5px] text-text-muted hover:text-text-primary transition-colors"
          >
            {qi.label}
          </button>
        ))}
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
