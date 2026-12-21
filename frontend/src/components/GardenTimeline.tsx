import { useEffect, useMemo, useState } from 'react';
import { fetchUserProgress, saveUserProgress } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { usePlanner } from '../context/PlannerContext';
import { ApiPlant } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

interface TimelineTask {
  id: string;
  day: number;
  dayLabel: string;
  title: string;
  detail: string;
  category: 'prep' | 'care' | 'harvest' | 'recharge';
}

function parseHarvestRange(daysStr?: string): [number, number] {
  if (!daysStr) return [45, 65];
  const nums = daysStr.match(/\d+/g)?.map(Number) || [];
  if (nums.length >= 2) return [nums[0], Math.min(90, nums[1])];
  if (nums.length === 1) return [nums[0], Math.min(90, nums[0] + 15)];
  return [45, 65];
}

export function GardenTimeline() {
  const { token } = useAuth();
  const { catalog, selectedEntries, planResult, season } = usePlanner();
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setCompleted({});
      return;
    }
    fetchUserProgress<Record<string, boolean>>(token, 'timeline_done')
      .then((data) => {
        setCompleted(data || {});
        setSyncError(null);
      })
      .catch((err) => {
        setCompleted({});
        setSyncError(err instanceof Error ? err.message : 'Could not load timeline progress.');
      });
  }, [token]);

  const plantsById = useMemo(() => {
    const map: Record<string, ApiPlant> = {};
    for (const p of catalog) map[p.id] = p;
    return map;
  }, [catalog]);

  const activePlants = useMemo(
    () =>
      selectedEntries
        .map((e) => ({ entry: e, plant: plantsById[e.plant_id] }))
        .filter((x): x is { entry: (typeof selectedEntries)[number]; plant: ApiPlant } => Boolean(x.plant)),
    [selectedEntries, plantsById]
  );

  const toggleDone = (id: string) => {
    setCompleted((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (token) {
        setSyncError(null);
        saveUserProgress(token, 'timeline_done', next).catch((err) => {
          setSyncError(err instanceof Error ? err.message : 'Could not save timeline progress.');
        });
      }
      return next;
    });
  };

  const tasks: TimelineTask[] = useMemo(() => {
    const list: TimelineTask[] = [
      {
        id: 'day-1-prep',
        day: 1,
        dayLabel: 'Day 1',
        title: 'Mix 40-30-30 Soil & Fill Grow Bags',
        detail: 'Hydrate cocopeat block first, blend with garden soil, vermicompost, and neem cake. Leave 1.5" rim.',
        category: 'prep',
      },
      {
        id: 'day-7-germ',
        day: 7,
        dayLabel: 'Day 7',
        title: 'Germination & Thinning Check',
        detail: 'Keep topsoil lightly misted. Thin crowded seedlings so the strongest stem gets full root space.',
        category: 'care',
      },
      {
        id: 'day-21-feed',
        day: 21,
        dayLabel: 'Day 21',
        title: 'First Neem Oil Spray + Vermicompost Top-Dress',
        detail: 'Spray 5 ml/L cold-pressed neem oil at dusk and scratch 1 handful of vermicompost into top soil.',
        category: 'care',
      },
      {
        id: 'day-42-feed',
        day: 42,
        dayLabel: 'Day 42',
        title: 'Mid-Cycle Flowering / Booster Feed',
        detail: 'Add 1 tbsp bone meal or banana-peel compost tea for fruiting crops; check stakes on tomatoes & chillies.',
        category: 'care',
      },
    ];

    for (const { plant } of activePlants) {
      const [startDay] = parseHarvestRange(plant.days_to_harvest);
      list.push({
        id: `harvest-${plant.id}`,
        day: startDay,
        dayLabel: `Day ${startDay}`,
        title: `First Harvest Window: ${plant.name.en}`,
        detail: plant.tip.en,
        category: 'harvest',
      });
    }

    list.push({
      id: 'day-90-recharge',
      day: 90,
      dayLabel: 'Day 90',
      title: 'Post-Harvest Soil Solarization & Recharge',
      detail:
        planResult?.post_harvest_recharge?.reuse_note ||
        'Spread used soil in bright sun for 48 hrs, mix in 25% fresh vermicompost + neem cake, and rotate crop family.',
      category: 'recharge',
    });

    return list.sort((a, b) => a.day - b.day);
  }, [activePlants, planResult]);

  return (
    <div className="flex flex-col gap-4">
      {syncError && (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 font-body text-[13px] text-danger">
          {syncError}
        </div>
      )}
      {/* 90-Day Visual Crop Bars */}
      <section className="rounded-2xl bg-surface border border-border p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg text-main">
              90-Day Harvest & Re-Potting Timeline
            </h2>
            <p className="font-body text-[13px] text-text-muted">
              Track your {season} cycle from Day 1 soil prep to harvest windows and Day 90 soil recharge.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-raised border border-border font-label text-[12px] text-main">
            {activePlants.length} active crops
          </span>
        </div>

        {activePlants.length === 0 ? (
          <div className="rounded-xl bg-raised border border-border p-4 text-center font-body text-[13px] text-text-muted">
            Select at least one plant in the Planner to see your crop-by-crop 90-day harvest Gantt chart.
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <div className="flex justify-between text-[11px] font-label text-text-muted px-1">
              <span>Day 1 (Sow)</span>
              <span>Day 30</span>
              <span>Day 60</span>
              <span>Day 90 (Recharge)</span>
            </div>
            {activePlants.map(({ entry, plant }) => {
              const [hStart, hEnd] = parseHarvestRange(plant.days_to_harvest);
              const leftPct = Math.round((hStart / 90) * 100);
              const widthPct = Math.max(10, Math.round(((hEnd - hStart) / 90) * 100));
              return (
                <div key={plant.id} className="rounded-xl bg-raised border border-border p-2.5">
                  <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                    <span className="font-label font-semibold text-main">
                      {entry.count}× {plant.name.en}
                    </span>
                    <span className="font-body text-text-muted">
                      Harvest: {plant.days_to_harvest || `${hStart}–${hEnd} days`}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-surface border border-border relative overflow-hidden">
                    <div
                      className="h-full bg-sky-500/35 rounded-l-full"
                      style={{ width: `${leftPct}%` }}
                      title="Growing phase"
                    />
                    <div
                      className="h-full bg-emerald-500 rounded-full absolute top-0"
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      title="Harvest window"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Milestone Checklist */}
      <section className="rounded-2xl bg-surface border border-border p-4 flex flex-col gap-2.5">
        <h3 className="font-title text-title-md text-main">Actionable Milestones</h3>
        <div className="space-y-2">
          {tasks.map((task) => {
            const isDone = Boolean(completed[task.id]);
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleDone(task.id)}
                className={`w-full text-left rounded-xl border p-3 flex items-start gap-3 transition-colors ${
                  isDone
                    ? 'bg-emerald-500/5 border-emerald-500/30 opacity-80'
                    : 'bg-raised border-border hover:border-selected-border'
                }`}
              >
                <MaterialIcon
                  name={isDone ? 'check_box' : 'check_box_outline_blank'}
                  size={20}
                  className={isDone ? 'text-emerald-600 shrink-0 mt-0.5' : 'text-text-muted shrink-0 mt-0.5'}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-surface border border-border font-label text-[11px] font-semibold text-accent-text">
                      {task.dayLabel}
                    </span>
                    <span className={`font-label text-[13.5px] font-semibold text-main ${isDone ? 'line-through' : ''}`}>
                      {task.title}
                    </span>
                  </div>
                  <p className="font-body text-[12.5px] text-text-muted mt-1">{task.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
