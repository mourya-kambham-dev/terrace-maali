import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { fetchUserProgress, saveUserProgress } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { usePlanner } from '../context/PlannerContext';
import { TerracePlanProvider } from '../context/TerracePlanContext';
import { PlanResponseData, StartMode } from '../types/garden';
import {
  ContainerDrainageVisual,
  PestCareVisual,
  SoilLabVisual,
  WateringSeedsVisual,
} from './BasicsVisualModules';
import { MaterialIcon } from './MaterialIcon';
import { SlidingNumber } from './motion';
import { Button, ProgressRing } from './ui';

const SEED_GROWN_PLANTS = new Set([
  'coriander',
  'spinach',
  'okra',
  'fenugreek',
  'radish',
  'bottle_gourd',
]);

const TRANSPLANT_PLANTS = new Set([
  'tomato',
  'chilli',
  'brinjal',
  'cherry_tomato',
  'tulsi',
  'curry_leaf',
  'marigold',
]);

interface ChecklistTask {
  id: string;
  dayBadge: string;
  title: string;
  description: string;
  plantTags?: string[];
  phase: 'prep' | 'grow' | 'recharge';
  visualGuide: 'drainage' | 'soil' | 'watering' | 'pests';
}

interface SetupChecklistProps {
  plan: PlanResponseData;
  startMode: StartMode;
  selectedPlantIds: string[];
}

function StepVisualGuide({ kind }: { kind: ChecklistTask['visualGuide'] }) {
  return (
    <TerracePlanProvider>
      <div className="rounded-xl bg-bg border border-border p-3 sm:p-4 overflow-hidden">
        {kind === 'drainage' && <ContainerDrainageVisual />}
        {kind === 'soil' && <SoilLabVisual />}
        {kind === 'watering' && <WateringSeedsVisual />}
        {kind === 'pests' && <PestCareVisual />}
      </div>
    </TerracePlanProvider>
  );
}

export function SetupChecklist({
  plan,
  startMode,
  selectedPlantIds,
}: SetupChecklistProps) {
  const { t } = useLang();
  const { token } = useAuth();
  const { activeSavedPlanId } = usePlanner();
  const shouldReduceMotion = useReducedMotion();

  const planSignature = useMemo(() => {
    const sortedPlants = [...selectedPlantIds].sort().join(',');
    const sortedBags = plan.containers.map((c) => c.container_id).sort().join(',');
    return `${startMode}_${sortedPlants}_${sortedBags}`;
  }, [plan.containers, selectedPlantIds, startMode]);

  const progressKey = activeSavedPlanId
    ? `setup:${activeSavedPlanId}`
    : `checklist:${planSignature}`;

  const [checkedByKey, setCheckedByKey] = useState<Record<string, string[]>>({});
  const [syncError, setSyncError] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [showAllSteps, setShowAllSteps] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchUserProgress<{ completed_steps?: string[]; ids?: string[] }>(token, progressKey)
      .then((data) => {
        setSyncError(null);
        const list = Array.isArray(data?.completed_steps)
          ? data.completed_steps
          : Array.isArray(data?.ids)
            ? data.ids
            : null;
        if (list) {
          setCheckedByKey((prev) => ({ ...prev, [progressKey]: list }));
        }
      })
      .catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Could not load setup queue.');
      });
  }, [token, progressKey]);

  const checkedIds = useMemo(
    () => checkedByKey[progressKey] ?? [],
    [checkedByKey, progressKey]
  );

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const tasks = useMemo<ChecklistTask[]>(() => {
    const hasLargeBags = plan.containers.some(
      (c) => c.container_id === '15x15' || c.container_id === '18x18'
    );
    const seedPlants = selectedPlantIds.filter((id) => SEED_GROWN_PLANTS.has(id));
    const saplingPlants = selectedPlantIds.filter((id) => TRANSPLANT_PLANTS.has(id));

    const toTitle = (id: string) =>
      id
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    const formatNames = (ids: string[]) => ids.map(toTitle).join(', ');

    const list: ChecklistTask[] = [
      {
        id: 'day1_holes_cocopeat',
        dayBadge: t.checklist.day1Badge,
        title: t.checklist.taskDay1HolesTitle,
        description:
          startMode === 'scratch'
            ? t.checklist.taskDay1HolesScratch
            : t.checklist.taskDay1HolesExisting,
        phase: 'prep',
        visualGuide: 'drainage',
      },
    ];

    if (hasLargeBags) {
      list.push({
        id: 'day2_dry_twigs',
        dayBadge: t.checklist.day2Badge,
        title: t.checklist.taskDay2TwigsTitle,
        description: t.checklist.taskDay2TwigsDesc,
        phase: 'prep',
        visualGuide: 'drainage',
      });
    }

    list.push({
      id: 'day2_mix_risers',
      dayBadge: t.checklist.day2Badge,
      title: t.checklist.taskDay2MixTitle,
      description: t.checklist.taskDay2MixDesc,
      phase: 'prep',
      visualGuide: 'soil',
    });

    if (seedPlants.length > 0) {
      list.push({
        id: 'day3_tissue_test',
        dayBadge: t.checklist.day3Badge,
        title: t.checklist.taskDay3SeedsTitle,
        description: `${t.checklist.taskDay3SeedsDescPrefix} ${formatNames(seedPlants)}.`,
        plantTags: seedPlants.map(toTitle),
        phase: 'prep',
        visualGuide: 'watering',
      });
    }

    if (saplingPlants.length > 0) {
      list.push({
        id: 'days5_acclimatize',
        dayBadge: t.checklist.days5to7Badge,
        title: t.checklist.taskDays5to7SaplingsTitle,
        description: `${t.checklist.taskDays5to7SaplingsDescPrefix} ${formatNames(saplingPlants)}.`,
        plantTags: saplingPlants.map(toTitle),
        phase: 'grow',
        visualGuide: 'watering',
      });
    }

    list.push(
      {
        id: 'day14_feed_moisture',
        dayBadge: t.checklist.day14Badge,
        title: t.checklist.taskDay14FeedTitle,
        description: t.checklist.taskDay14FeedDesc,
        phase: 'grow',
        visualGuide: 'soil',
      },
      {
        id: 'day30_prune_pests',
        dayBadge: t.checklist.day30Badge,
        title: t.checklist.taskDay30PruneTitle,
        description: t.checklist.taskDay30PruneDesc,
        phase: 'grow',
        visualGuide: 'pests',
      },
      {
        id: 'day75_post_harvest_recharge',
        dayBadge: 'Day 75+',
        title: 'Sun-dry & refresh old soil',
        description:
          plan.post_harvest_recharge?.steps.join(' ') ??
          'Cut spent annuals at the base, sun-dry used 40-30-30 mix for 2–3 days, and blend 20% fresh vermicompost + 1 tbsp neem cake before rotating to your next crop.',
        phase: 'recharge',
        visualGuide: 'soil',
      }
    );

    return list;
  }, [plan.containers, plan.post_harvest_recharge, selectedPlantIds, startMode, t.checklist]);

  const persistProgress = (next: string[]) => {
    setCheckedByKey((prev) => ({ ...prev, [progressKey]: next }));
    if (token) {
      setSyncError(null);
      saveUserProgress(token, progressKey, {
        completed_steps: next,
        ids: next,
      }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Could not save setup progress.');
      });
    }
  };

  const toggleTask = (taskId: string) => {
    const next = checkedSet.has(taskId)
      ? checkedIds.filter((id) => id !== taskId)
      : [...checkedIds, taskId];
    persistProgress(next);
  };

  const resetChecklist = () => {
    persistProgress([]);
  };

  const completedCount = tasks.filter((task) => checkedSet.has(task.id)).length;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
  const nextTask = tasks.find((task) => !checkedSet.has(task.id)) ?? null;
  const nextTaskIdx = nextTask ? tasks.findIndex((tItem) => tItem.id === nextTask.id) : tasks.length;

  return (
    <section className="flex flex-col gap-4" aria-label="Just-in-Time Setup Queue">
      {syncError && (
        <div className="rounded-xl border border-status-error/30 bg-status-error/10 px-4 py-2.5 font-body text-[13px] text-status-error">
          {syncError}
        </div>
      )}

      {/* Compact Progress Header */}
      <div className="warm-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <ProgressRing percent={completionPct} size={50}>
            <span className="font-mono text-[12px] font-bold text-text-primary tabular-nums">
              {completionPct}%
            </span>
          </ProgressRing>
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Just-in-Time Action Queue
            </span>
            <h2 className="font-display text-[20px] font-bold text-text-primary leading-tight">
              {nextTask ? (
                <>
                  Step <SlidingNumber value={nextTaskIdx + 1} /> of {tasks.length}
                </>
              ) : (
                'All setup steps complete'
              )}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllSteps((v) => !v)}
            className="h-9 px-3 rounded-full bg-surface border border-border hover:border-primary font-label text-[12px] text-text-primary inline-flex items-center gap-1.5 transition-colors"
          >
            <MaterialIcon name={showAllSteps ? 'unfold_less' : 'list'} size={15} />
            <span>{showAllSteps ? 'Focus Active Step' : `All Steps (${completedCount}/${tasks.length})`}</span>
          </button>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetChecklist}
              className="h-9 px-3 rounded-full bg-bg border border-border hover:border-primary font-label text-[12px] text-text-muted hover:text-text-primary transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Active Step (Just-in-Time Focus) */}
      <AnimatePresence mode="wait">
        {nextTask ? (
          <m.article
            key={nextTask.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="warm-card-tinted rounded-2xl border border-primary/40 p-5 sm:p-6 flex flex-col gap-4 shadow-soft"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-mono text-[11px] font-bold">
                    {nextTask.dayBadge}
                  </span>
                  <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                    Up Next
                  </span>
                </div>
                <h3 className="font-display text-[22px] sm:text-[24px] font-bold text-text-primary leading-snug">
                  {nextTask.title}
                </h3>
                <p className="font-body text-[14px] text-text-muted leading-relaxed max-w-2xl">
                  {nextTask.description}
                </p>
              </div>

              <Button variant="primary" onClick={() => toggleTask(nextTask.id)}>
                <MaterialIcon name="check_circle" size={17} />
                <span>Mark Done &amp; Continue</span>
              </Button>
            </div>

            {nextTask.plantTags && nextTask.plantTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {nextTask.plantTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-surface border border-border font-label text-[11.5px] text-text-primary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setShowGuide((g) => !g)}
                className="self-start inline-flex items-center gap-1.5 font-label text-[12.5px] font-semibold text-accent hover:underline"
              >
                <MaterialIcon name={showGuide ? 'expand_less' : 'menu_book'} size={15} />
                <span>{showGuide ? 'Hide inline visual guide' : 'Show inline visual guide'}</span>
              </button>

              {showGuide && <StepVisualGuide kind={nextTask.visualGuide} />}
            </div>
          </m.article>
        ) : (
          <div className="warm-card rounded-2xl p-6 text-center flex flex-col items-center gap-3">
            <MaterialIcon name="verified" size={32} className="text-secondary" />
            <h3 className="font-display text-[22px] font-bold text-text-primary">
              Your terrace setup is complete!
            </h3>
            <p className="font-body text-[13.5px] text-text-muted max-w-md">
              All {tasks.length} steps are done. Head to My Garden for your daily watering and feeding briefing.
            </p>
          </div>
        )}
      </AnimatePresence>

      {/* Optional Collapsed Queue Overview */}
      {showAllSteps && (
        <div className="warm-card rounded-2xl p-4 flex flex-col gap-2">
          <div className="font-label text-[11px] uppercase tracking-wider text-text-muted px-1 pb-1">
            Full Setup Queue
          </div>
          {tasks.map((task, idx) => {
            const done = checkedSet.has(task.id);
            const isCurrent = nextTask?.id === task.id;
            return (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 border ${
                  isCurrent
                    ? 'bg-surface-elevated border-primary/50'
                    : 'bg-bg border-border'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1"
                >
                  <MaterialIcon
                    name={done ? 'check_circle' : 'radio_button_unchecked'}
                    size={18}
                    filled={done}
                    className={done ? 'text-secondary shrink-0' : 'text-text-muted shrink-0'}
                  />
                  <span
                    className={`font-body text-[13.5px] truncate ${
                      done ? 'line-through text-text-muted' : 'text-text-primary font-medium'
                    }`}
                  >
                    {idx + 1}. {task.title}
                  </span>
                </button>
                <span className="font-mono text-[11px] text-text-muted shrink-0">
                  {task.dayBadge}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
