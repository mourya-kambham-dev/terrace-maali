import { AnimatePresence, m } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useLang } from '../context/LangContext';
import { PlanResponseData, StartMode } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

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
        title: 'Post-harvest sun-solarize & soil recharge',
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
        ? 'All 30 days complete!'
        : completionPct >= 50
          ? 'Halfway there — keep going!'
          : 'Great start on your terrace!';

  return (
    <section className="flex flex-col gap-4" aria-label={t.checklist.heading}>
      <div className="warm-card-tinted rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-title text-title-lg text-text-primary">
              {t.checklist.heading}
            </h2>
            <p className="font-body text-[14px] text-text-muted">
              {milestoneText}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[13px] tabular-nums">
              <MaterialIcon name="check_circle" size={16} filled />
              <span>
                {completedCount}/{tasks.length} ({completionPct}%)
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

        <div
          className="w-full h-2 rounded-full bg-progress-track overflow-hidden"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={tasks.length}
        >
          <div
            className="progress-fill h-full w-full rounded-full bg-progress-fill-color"
            style={{ transform: `scaleX(${tasks.length > 0 ? completedCount / tasks.length : 0})` }}
          />
        </div>

        <div className="flex items-center gap-1.5 pt-0.5" role="group" aria-label="Filter checklist tasks">
          {([
            { id: 'all', label: `All (${tasks.length})` },
            { id: 'todo', label: `To do (${tasks.length - completedCount})` },
            { id: 'done', label: `Done (${completedCount})` },
          ] as { id: TaskFilter; label: string }[]).map((item) => {
            const active = taskFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTaskFilter(item.id)}
                className={`min-h-[34px] px-3 rounded-full font-label text-[12px] tabular-nums transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface text-text-primary border border-border hover:border-primary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {visibleTasks.length === 0 ? (
        <div className="warm-card rounded-xl p-6 text-center font-body text-body-md text-text-muted">
          {taskFilter === 'todo' ? 'All tasks are checked off!' : 'No completed tasks yet.'}
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {visibleTasks.map((task) => {
            const isDone = checkedSet.has(task.id);
            const isUpNext = task.id === nextTaskId;
            return (
              <li key={task.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isDone}
                  onClick={() => toggleTask(task.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors flex items-start gap-3.5 ${
                    isDone
                      ? 'warm-card border-l-4 border-l-status-success opacity-85'
                      : isUpNext
                        ? 'bg-surface-elevated border-primary border-l-4 border-l-primary shadow-sm'
                        : 'bg-surface-elevated border-border hover:border-primary'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isDone
                        ? 'confirm-pulse bg-status-success border-status-success text-on-secondary'
                        : isUpNext
                          ? 'bg-surface border-primary'
                          : 'bg-surface border-border'
                    }`}
                    aria-hidden="true"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {isDone && (
                        <m.span
                          key="checked"
                          initial={{ opacity: 0, scale: 0.6, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, scale: 0.6, filter: 'blur(4px)' }}
                          transition={{ duration: 0.16 }}
                          className="inline-flex items-center justify-center"
                        >
                          <MaterialIcon name="check" size={14} weight={700} />
                        </m.span>
                      )}
                    </AnimatePresence>
                  </span>

                  <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] tabular-nums">
                        {task.dayBadge}
                      </span>
                      {isUpNext && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label text-[11px]">
                          <MaterialIcon name="flag" size={12} filled />
                          <span>Up next</span>
                        </span>
                      )}
                      <span
                        className={`font-label text-label-md ${
                          isDone ? 'line-through text-text-muted' : 'text-text-primary'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>

                    <p className="font-body text-[14px] text-text-muted text-pretty">
                      {task.description}
                    </p>

                    {task.plantTags && task.plantTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {task.plantTags.map((plantName) => (
                          <span
                            key={plantName}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-raised border border-border font-label text-[12px] text-text-primary"
                          >
                            <MaterialIcon name="eco" size={13} className="text-accent-text" />
                            <span>{plantName}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
