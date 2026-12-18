import { useMemo, useState } from 'react';
import { useLang } from '../context/LangContext';
import { PlanResponseData, StartMode } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { Card, ProgressRing, SegmentedControl, TimelineItem } from './ui';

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
}

type TaskFilter = 'all' | 'todo' | 'done';

interface SetupChecklistProps {
  plan: PlanResponseData;
  startMode: StartMode;
  selectedPlantIds: string[];
}

function readChecklistIds(storageKey: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function SetupChecklist({
  plan,
  startMode,
  selectedPlantIds,
}: SetupChecklistProps) {
  const { t } = useLang();

  const planSignature = useMemo(() => {
    const sortedPlants = [...selectedPlantIds].sort().join(',');
    const sortedBags = plan.containers.map((c) => c.container_id).sort().join(',');
    return `${startMode}_${sortedPlants}_${sortedBags}`;
  }, [plan.containers, selectedPlantIds, startMode]);

  const storageKey = `terraceMaali_checklist_v1_${planSignature}`;

  const [checkedByKey, setCheckedByKey] = useState<Record<string, string[]>>({});
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');

  const checkedIds = useMemo(
    () => checkedByKey[storageKey] ?? readChecklistIds(storageKey),
    [checkedByKey, storageKey]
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
      },
    ];

    if (hasLargeBags) {
      list.push({
        id: 'day2_dry_twigs',
        dayBadge: t.checklist.day2Badge,
        title: t.checklist.taskDay2TwigsTitle,
        description: t.checklist.taskDay2TwigsDesc,
      });
    }

    list.push({
      id: 'day2_mix_risers',
      dayBadge: t.checklist.day2Badge,
      title: t.checklist.taskDay2MixTitle,
      description: t.checklist.taskDay2MixDesc,
    });

    if (seedPlants.length > 0) {
      list.push({
        id: 'day3_tissue_test',
        dayBadge: t.checklist.day3Badge,
        title: t.checklist.taskDay3SeedsTitle,
        description: `${t.checklist.taskDay3SeedsDescPrefix} ${formatNames(seedPlants)}.`,
        plantTags: seedPlants.map(toTitle),
      });
    }

    if (saplingPlants.length > 0) {
      list.push({
        id: 'days5_acclimatize',
        dayBadge: t.checklist.days5to7Badge,
        title: t.checklist.taskDays5to7SaplingsTitle,
        description: `${t.checklist.taskDays5to7SaplingsDescPrefix} ${formatNames(saplingPlants)}.`,
        plantTags: saplingPlants.map(toTitle),
      });
    }

    list.push(
      {
        id: 'day14_feed_moisture',
        dayBadge: t.checklist.day14Badge,
        title: t.checklist.taskDay14FeedTitle,
        description: t.checklist.taskDay14FeedDesc,
      },
      {
        id: 'day30_prune_pests',
        dayBadge: t.checklist.day30Badge,
        title: t.checklist.taskDay30PruneTitle,
        description: t.checklist.taskDay30PruneDesc,
      },
      {
        id: 'day75_post_harvest_recharge',
        dayBadge: 'Day 75+',
        title: 'Sun-dry & refresh old soil',
        description:
          plan.post_harvest_recharge?.steps.join(' ') ??
          'Cut spent annuals at the base, sun-dry used 40-30-30 mix for 2–3 days, and blend 20% fresh vermicompost + 1 tbsp neem cake before rotating to your next crop.',
      }
    );

    return list;
  }, [plan.containers, selectedPlantIds, startMode, t.checklist]);

  const toggleTask = (taskId: string) => {
    const next = checkedSet.has(taskId)
      ? checkedIds.filter((id) => id !== taskId)
      : [...checkedIds, taskId];
    setCheckedByKey((prev) => ({ ...prev, [storageKey]: next }));
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const resetChecklist = () => {
    setCheckedByKey((prev) => ({ ...prev, [storageKey]: [] }));
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore storage errors
    }
  };

  const completedCount = tasks.filter((task) => checkedSet.has(task.id)).length;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;
  const nextTaskId = tasks.find((task) => !checkedSet.has(task.id))?.id ?? null;

  const visibleTasks = useMemo(() => {
    if (taskFilter === 'todo') return tasks.filter((task) => !checkedSet.has(task.id));
    if (taskFilter === 'done') return tasks.filter((task) => checkedSet.has(task.id));
    return tasks;
  }, [tasks, taskFilter, checkedSet]);

  const milestoneText =
    completedCount === 0
      ? 'Start with Day 1 below'
      : completedCount === tasks.length
        ? 'Cycle complete — harvest ready!'
        : completionPct >= 60
          ? 'Milestone: Day 30 harvest window!'
          : completionPct >= 25
            ? 'Milestone: Day 7 sprouting!'
            : 'Great start on your terrace!';

  const growthStage =
    completionPct >= 90 ? 3 : completionPct >= 55 ? 2 : completionPct >= 25 ? 1 : 0;

  const weekGroups = useMemo(() => {
    const week1: ChecklistTask[] = [];
    const week2to4: ChecklistTask[] = [];
    const cycleEnd: ChecklistTask[] = [];
    for (const task of visibleTasks) {
      if (task.id.startsWith('day1') || task.id.startsWith('day2') || task.id.startsWith('day3')) {
        week1.push(task);
      } else if (task.id.startsWith('day75')) {
        cycleEnd.push(task);
      } else {
        week2to4.push(task);
      }
    }
    return [
      { label: 'Week 1 · Prep & Sow', items: week1 },
      { label: 'Weeks 2–4 · Sprout & Feed', items: week2to4 },
      { label: 'Cycle Wrap-Up · Harvest & Soil Recharge', items: cycleEnd },
    ].filter((g) => g.items.length > 0);
  }, [visibleTasks]);

  return (
    <section className="flex flex-col gap-5" aria-label={t.checklist.heading}>
      <Card tone="surface" className="p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <ProgressRing percent={completionPct} size={68}>
              <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
                <line x1="8" y1="30" x2="28" y2="30" stroke="var(--color-border)" strokeWidth="2" strokeLinecap="round" />
                {growthStage === 0 && (
                  <circle cx="18" cy="27" r="2.5" fill="var(--color-primary)" />
                )}
                {growthStage >= 1 && (
                  <path
                    d="M18 30 V19 M18 22 C14 20 12 16 14 14 C17 15 18 18 18 22 Z"
                    fill="none"
                    stroke="var(--color-secondary)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
                {growthStage >= 2 && (
                  <path
                    d="M18 19 V12 M18 16 C22 14 25 11 23 9 C20 10 18 13 18 16 Z"
                    fill="none"
                    stroke="var(--color-secondary)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
                {growthStage === 3 && (
                  <>
                    <circle cx="13" cy="14" r="2.2" fill="var(--color-primary)" />
                    <circle cx="23" cy="13" r="2.2" fill="var(--color-tertiary)" />
                  </>
                )}
              </svg>
            </ProgressRing>

            <div className="flex flex-col gap-0.5">
              <h2 className="font-headline text-title-lg text-text-primary">
                {t.checklist.heading}
              </h2>
              <p className="font-body text-[14px] text-accent-text font-medium">
                {milestoneText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[13px] tabular-nums">
              <MaterialIcon name="check_circle" size={16} filled />
              <span>
                {completedCount} of {tasks.length} done ({completionPct}%)
              </span>
            </span>
            {completedCount > 0 && (
              <button
                type="button"
                onClick={resetChecklist}
                className="font-label text-[13px] text-primary hover:underline"
              >
                {t.checklist.resetButton}
              </button>
            )}
          </div>
        </div>

        <SegmentedControl
          ariaLabel="Filter checklist tasks"
          value={taskFilter}
          onChange={setTaskFilter}
          options={[
            { id: 'all', label: `All (${tasks.length})` },
            { id: 'todo', label: `To do (${tasks.length - completedCount})` },
            { id: 'done', label: `Done (${completedCount})` },
          ]}
        />
      </Card>

      {visibleTasks.length === 0 ? (
        <Card className="p-6 text-center font-body text-body-md text-text-muted">
          {taskFilter === 'todo' ? 'All tasks are checked off!' : 'No completed tasks yet.'}
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          {weekGroups.map((group) => (
            <div key={group.label} className="flex flex-col gap-3">
              <h3 className="font-label text-[12px] uppercase tracking-wide text-text-muted px-1">
                {group.label}
              </h3>
              <div>
                {group.items.map((task) => (
                  <TimelineItem
                    key={task.id}
                    dayBadge={task.dayBadge}
                    title={task.title}
                    description={task.description}
                    checked={checkedSet.has(task.id)}
                    isCurrent={task.id === nextTaskId}
                    plantChips={task.plantTags}
                    onToggle={() => toggleTask(task.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
