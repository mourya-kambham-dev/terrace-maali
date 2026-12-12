import { Check, CheckCircle } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import { useLang } from '../context/LangContext';
import { PlanResponseData, StartMode } from '../types/garden';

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
}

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

    const formatNames = (ids: string[]) =>
      ids.map((id) => id.replace(/_/g, ' ')).join(', ');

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
      });
    }

    if (saplingPlants.length > 0) {
      list.push({
        id: 'days5_acclimatize',
        dayBadge: t.checklist.days5to7Badge,
        title: t.checklist.taskDays5to7SaplingsTitle,
        description: `${t.checklist.taskDays5to7SaplingsDescPrefix} ${formatNames(saplingPlants)}.`,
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

  return (
    <section className="flex flex-col gap-4" aria-label={t.checklist.heading}>
      <div className="warm-card rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-title text-title-lg text-text-primary">
            {t.checklist.heading}
          </h2>
          <p className="font-body text-[14px] text-text-muted">
            {t.checklist.subheading}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-200 font-label text-[13px] text-text-primary tabular-nums">
            <CheckCircle size={15} weight="fill" className="text-accent-text" aria-hidden="true" />
            <span>
              {completedCount} / {tasks.length} {t.checklist.progressSuffix}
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

      <ul className="flex flex-col gap-2.5">
        {tasks.map((task) => {
          const isDone = checkedSet.has(task.id);
          return (
            <li key={task.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={isDone}
                onClick={() => toggleTask(task.id)}
                className={`w-full text-left rounded-xl p-4 border transition-colors flex items-start gap-3.5 ${
                  isDone
                    ? 'warm-card border-l-4 border-l-status-success'
                    : 'bg-surface-elevated border-border hover:border-primary'
                }`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    isDone
                      ? 'bg-status-success border-status-success text-on-secondary'
                      : 'bg-surface border-border'
                  }`}
                  aria-hidden="true"
                >
                  {isDone && <Check size={14} weight="bold" />}
                </span>

                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] tabular-nums">
                      {task.dayBadge}
                    </span>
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
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
