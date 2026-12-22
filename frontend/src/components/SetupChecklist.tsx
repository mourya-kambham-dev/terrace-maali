import { m, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { fetchUserProgress, saveUserProgress } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { PlanResponseData, StartMode } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { SlidingNumber } from './motion';
import { SmoothDisclosure } from './ShoppingListPrimitives';
import { ProgressRing, SegmentedControl } from './ui';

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
}

type TaskFilter = 'all' | 'todo' | 'done';

interface SetupChecklistProps {
  plan: PlanResponseData;
  startMode: StartMode;
  selectedPlantIds: string[];
}

export function SetupChecklist({
  plan,
  startMode,
  selectedPlantIds,
}: SetupChecklistProps) {
  const { t } = useLang();
  const { token } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const planSignature = useMemo(() => {
    const sortedPlants = [...selectedPlantIds].sort().join(',');
    const sortedBags = plan.containers.map((c) => c.container_id).sort().join(',');
    return `${startMode}_${sortedPlants}_${sortedBags}`;
  }, [plan.containers, selectedPlantIds, startMode]);

  const progressKey = `checklist:${planSignature}`;

  const [checkedByKey, setCheckedByKey] = useState<Record<string, string[]>>({});
  const [syncError, setSyncError] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});
  const [collapsedPhases, setCollapsedPhases] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!token) return;
    fetchUserProgress<{ ids?: string[] }>(token, progressKey)
      .then((data) => {
        setSyncError(null);
        if (Array.isArray(data?.ids)) {
          setCheckedByKey((prev) => ({ ...prev, [progressKey]: data.ids! }));
        }
      })
      .catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Could not load checklist progress.');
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
      },
    ];

    if (hasLargeBags) {
      list.push({
        id: 'day2_dry_twigs',
        dayBadge: t.checklist.day2Badge,
        title: t.checklist.taskDay2TwigsTitle,
        description: t.checklist.taskDay2TwigsDesc,
        phase: 'prep',
      });
    }

    list.push({
      id: 'day2_mix_risers',
      dayBadge: t.checklist.day2Badge,
      title: t.checklist.taskDay2MixTitle,
      description: t.checklist.taskDay2MixDesc,
      phase: 'prep',
    });

    if (seedPlants.length > 0) {
      list.push({
        id: 'day3_tissue_test',
        dayBadge: t.checklist.day3Badge,
        title: t.checklist.taskDay3SeedsTitle,
        description: `${t.checklist.taskDay3SeedsDescPrefix} ${formatNames(seedPlants)}.`,
        plantTags: seedPlants.map(toTitle),
        phase: 'prep',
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
      });
    }

    list.push(
      {
        id: 'day14_feed_moisture',
        dayBadge: t.checklist.day14Badge,
        title: t.checklist.taskDay14FeedTitle,
        description: t.checklist.taskDay14FeedDesc,
        phase: 'grow',
      },
      {
        id: 'day30_prune_pests',
        dayBadge: t.checklist.day30Badge,
        title: t.checklist.taskDay30PruneTitle,
        description: t.checklist.taskDay30PruneDesc,
        phase: 'grow',
      },
      {
        id: 'day75_post_harvest_recharge',
        dayBadge: 'Day 75+',
        title: 'Sun-dry & refresh old soil',
        description:
          plan.post_harvest_recharge?.steps.join(' ') ??
          'Cut spent annuals at the base, sun-dry used 40-30-30 mix for 2–3 days, and blend 20% fresh vermicompost + 1 tbsp neem cake before rotating to your next crop.',
        phase: 'recharge',
      }
    );

    return list;
  }, [plan.containers, plan.post_harvest_recharge, selectedPlantIds, startMode, t.checklist]);

  const toggleTask = (taskId: string) => {
    const next = checkedSet.has(taskId)
      ? checkedIds.filter((id) => id !== taskId)
      : [...checkedIds, taskId];
    setCheckedByKey((prev) => ({ ...prev, [progressKey]: next }));
    if (token) {
      setSyncError(null);
      saveUserProgress(token, progressKey, { ids: next }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Could not save checklist progress.');
      });
    }
  };

  const resetChecklist = () => {
    setCheckedByKey((prev) => ({ ...prev, [progressKey]: [] }));
    if (token) {
      setSyncError(null);
      saveUserProgress(token, progressKey, { ids: [] }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Could not reset checklist progress.');
      });
    }
  };

  const completedCount = tasks.filter((task) => checkedSet.has(task.id)).length;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
  const nextTask = tasks.find((task) => !checkedSet.has(task.id)) ?? null;

  const visibleTasks = useMemo(() => {
    if (taskFilter === 'todo') return tasks.filter((task) => !checkedSet.has(task.id));
    if (taskFilter === 'done') return tasks.filter((task) => checkedSet.has(task.id));
    return tasks;
  }, [tasks, taskFilter, checkedSet]);

  const phaseGroups = useMemo(() => {
    const phases: { id: ChecklistTask['phase']; label: string; window: string }[] = [
      { id: 'prep', label: 'Phase 1 · Prep & Sow', window: 'Days 1–3' },
      { id: 'grow', label: 'Phase 2 · Acclimatize & Feed', window: 'Days 5–30' },
      { id: 'recharge', label: 'Phase 3 · Harvest & Recharge', window: 'Day 75+' },
    ];
    return phases
      .map((p) => {
        const items = visibleTasks.filter((task) => task.phase === p.id);
        const allInPhase = tasks.filter((task) => task.phase === p.id);
        const doneInPhase = allInPhase.filter((task) => checkedSet.has(task.id)).length;
        return {
          ...p,
          items,
          doneCount: doneInPhase,
          totalCount: allInPhase.length,
        };
      })
      .filter((g) => g.items.length > 0);
  }, [visibleTasks, tasks, checkedSet]);

  return (
    <section className="flex flex-col gap-4" aria-label={t.checklist.heading}>
      {syncError && (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-2.5 font-body text-[13px] text-danger">
          {syncError}
        </div>
      )}
      {/* Protocol Execution Header */}
      <div className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <ProgressRing percent={completionPct} size={52}>
              <span className="font-mono text-[12px] font-bold text-text-primary tabular-nums">
                {completionPct}%
              </span>
            </ProgressRing>
            <div>
              <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                Execution Playbook
              </span>
              <h2 className="font-headline text-title-md text-text-primary">
                {t.checklist.heading}
              </h2>
              <span className="font-body text-[12.5px] text-text-muted tabular-nums">
                {completedCount} of {tasks.length} steps completed
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              ariaLabel="Filter checklist tasks"
              value={taskFilter}
              onChange={setTaskFilter}
              options={[
                { id: 'all', label: `All (${tasks.length})` },
                { id: 'todo', label: `Remaining (${tasks.length - completedCount})` },
                { id: 'done', label: `Done (${completedCount})` },
              ]}
            />
            {completedCount > 0 && (
              <button
                type="button"
                onClick={resetChecklist}
                className="min-h-[36px] px-3 py-1 rounded-full border border-border hover:border-primary font-label text-[12px] text-text-muted hover:text-text-primary transition-colors"
              >
                {t.checklist.resetButton}
              </button>
            )}
          </div>
        </div>

        {/* Up-Next Focus Strip */}
        {nextTask ? (
          <div className="rounded-xl bg-raised/70 border border-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-primary text-white font-mono text-[10.5px] font-bold uppercase shrink-0">
                Up next
              </span>
              <span className="font-label text-[13px] text-text-primary truncate">
                {nextTask.dayBadge} · {nextTask.title}
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleTask(nextTask.id)}
              className="min-h-[32px] px-3 py-1 rounded-full bg-surface border border-border hover:border-secondary text-secondary font-label text-[12px] inline-flex items-center gap-1 transition-colors shrink-0"
            >
              <MaterialIcon name="check" size={14} />
              <span>Mark done</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-secondary/10 border border-secondary/30 px-3.5 py-2.5 flex items-center gap-2 text-secondary font-label text-[13px]">
            <MaterialIcon name="verified" size={17} />
            <span>Cycle complete — your terrace setup is ready for harvest.</span>
          </div>
        )}
      </div>

      {/* Collapsible Field Phases */}
      {visibleTasks.length === 0 ? (
        <div className="warm-card rounded-2xl p-6 text-center font-body text-body-md text-text-muted">
          {taskFilter === 'todo' ? 'All protocol steps are completed.' : 'No completed steps yet.'}
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {phaseGroups.map((group) => {
            const isPhaseCollapsed = Boolean(collapsedPhases[group.id]);
            return (
              <div
                key={group.id}
                className="rounded-2xl bg-surface border border-border overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  aria-expanded={!isPhaseCollapsed}
                  onClick={() =>
                    setCollapsedPhases((prev) => ({
                      ...prev,
                      [group.id]: !prev[group.id],
                    }))
                  }
                  className="w-full px-4 py-3 bg-raised/50 border-b border-border flex items-center justify-between gap-2 text-left hover:bg-raised/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-label text-[13px] text-text-primary">
                      {group.label}
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">
                      {group.window}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-surface border border-border font-mono text-[11px] text-text-primary tabular-nums inline-flex items-center">
                      <SlidingNumber value={group.doneCount} />/{group.totalCount}
                    </span>
                    <MaterialIcon
                      name={isPhaseCollapsed ? 'expand_more' : 'expand_less'}
                      size={18}
                      className="text-text-muted"
                    />
                  </div>
                </button>

                <SmoothDisclosure open={!isPhaseCollapsed}>
                  <ul className="divide-y divide-border">
                    {group.items.map((task) => {
                      const checked = checkedSet.has(task.id);
                      const isCurrent = task.id === nextTask?.id;
                      const isExpanded =
                        expandedTaskIds[task.id] ?? isCurrent;

                      return (
                        <li
                          key={task.id}
                          className={`px-4 py-3 transition-colors ${
                            checked ? 'bg-raised/25' : isCurrent ? 'bg-primary/[0.03]' : 'bg-surface'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              onClick={() => toggleTask(task.id)}
                              className="flex items-start gap-3 min-w-0 flex-1 text-left group focus-visible:outline-none"
                            >
                              {/* Tactile Spring Checkbox */}
                              <m.span
                                aria-hidden="true"
                                animate={
                                  shouldReduceMotion
                                    ? undefined
                                    : checked
                                      ? { scale: [1, 1.16, 1] }
                                      : { scale: 1 }
                                }
                                transition={{ type: 'spring', stiffness: 480, damping: 24 }}
                                className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] shrink-0 flex items-center justify-center border transition-colors ${
                                  checked
                                    ? 'bg-secondary border-secondary text-white'
                                    : isCurrent
                                      ? 'bg-surface border-primary'
                                      : 'bg-surface border-border group-hover:border-primary'
                                }`}
                              >
                                <svg
                                  viewBox="0 0 14 14"
                                  className="w-3 h-3"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={2.2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <m.path
                                    d="M2.8 7.3L5.6 10.1L11.2 4.1"
                                    initial={false}
                                    animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
                                    transition={
                                      shouldReduceMotion
                                        ? { duration: 0 }
                                        : { duration: 0.2, ease: 'easeOut' }
                                    }
                                  />
                                </svg>
                              </m.span>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-raised border border-border text-text-muted">
                                    {task.dayBadge}
                                  </span>
                                  <div className="relative inline-block max-w-full">
                                    <span
                                      className={`font-label text-[13.5px] ${
                                        checked ? 'text-text-muted' : 'text-text-primary'
                                      }`}
                                    >
                                      {task.title}
                                    </span>
                                    <m.span
                                      aria-hidden="true"
                                      initial={false}
                                      animate={{ scaleX: checked ? 1 : 0, opacity: checked ? 0.75 : 0 }}
                                      transition={
                                        shouldReduceMotion
                                          ? { duration: 0 }
                                          : { duration: 0.18, ease: 'easeOut' }
                                      }
                                      style={{ originX: 0 }}
                                      className="pointer-events-none absolute left-0 right-0 top-1/2 h-[1.5px] bg-text-muted rounded-full"
                                    />
                                  </div>
                                </div>

                                {task.plantTags && task.plantTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                                    {task.plantTags.map((tag) => (
                                      <span
                                        key={tag}
                                        className="px-2 py-0.5 rounded-full bg-raised border border-border font-label text-[11px] text-text-muted"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </button>

                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedTaskIds((prev) => ({
                                  ...prev,
                                  [task.id]: !isExpanded,
                                }))
                              }
                              className="shrink-0 min-h-[28px] px-2 py-0.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-raised font-label text-[11.5px] inline-flex items-center gap-1 transition-colors"
                            >
                              <span>{isExpanded ? 'Hide note' : 'Field note'}</span>
                              <MaterialIcon
                                name={isExpanded ? 'expand_less' : 'expand_more'}
                                size={15}
                              />
                            </button>
                          </div>

                          <SmoothDisclosure open={isExpanded}>
                            <p className="pl-[30px] pt-2 font-body text-[12.5px] text-text-muted leading-relaxed">
                              {task.description}
                            </p>
                          </SmoothDisclosure>
                        </li>
                      );
                    })}
                  </ul>
                </SmoothDisclosure>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
