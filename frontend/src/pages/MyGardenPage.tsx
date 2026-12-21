import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import {
  createGardenPot,
  deleteGardenPot,
  fetchGardenPots,
  logPotCare,
  updateGardenPot,
} from '../api/client';
import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { PlantVisualThumb } from '../components/PlantVisualThumb';
import { useAuth } from '../context/AuthContext';
import { usePlanner } from '../context/PlannerContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { CareAction, GardenPot, PotStage } from '../types/garden';

interface MyGardenPageProps {
  onRequireAuth: () => void;
  onOpenPlanner: () => void;
}

const STAGES: { id: PotStage; label: string }[] = [
  { id: 'seedling', label: 'Seedling' },
  { id: 'vegetative', label: 'Leafy' },
  { id: 'flowering', label: 'Flowering' },
  { id: 'fruiting', label: 'Fruiting' },
  { id: 'harvested', label: 'Harvested' },
];

const CARE_ACTIONS: { id: CareAction; label: string; icon: string }[] = [
  { id: 'watered', label: 'Watered', icon: 'water_drop' },
  { id: 'fertilized', label: 'Compost', icon: 'compost' },
  { id: 'neem_spray', label: 'Neem', icon: 'pest_control' },
  { id: 'pruned', label: 'Pruned', icon: 'content_cut' },
  { id: 'harvested', label: 'Harvested', icon: 'nutrition' },
];

const ACTION_LABELS: Record<string, string> = {
  watered: 'Watered',
  fertilized: 'Fed compost',
  neem_spray: 'Neem spray',
  pruned: 'Pruned',
  harvested: 'Harvested',
};

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function MyGardenPage({ onRequireAuth, onOpenPlanner }: MyGardenPageProps) {
  const { isAuthenticated, token } = useAuth();
  const { catalog, containers } = usePlanner();
  const queryClient = useQueryClient();

  const [mutationError, setMutationError] = useState<string | null>(null);
  const [busyPotId, setBusyPotId] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [plantId, setPlantId] = useState('tomato');
  const [containerId, setContainerId] = useState('12x12');
  const [nickname, setNickname] = useState('');
  const [plantedAt, setPlantedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [stage, setStage] = useState<PotStage>('seedling');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const potsQueryKey = useMemo(() => ['garden', 'pots', token] as const, [token]);

  const {
    data: pots = [],
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: potsQueryKey,
    queryFn: () => fetchGardenPots(token!),
    enabled: Boolean(isAuthenticated && token),
  });

  const error =
    mutationError || (queryError instanceof Error ? queryError.message : queryError ? 'Failed to load your garden.' : null);

  useEffect(() => {
    const selectedPlant = catalog.find((p) => p.id === plantId);
    if (selectedPlant?.recommended_container_id) {
      setContainerId(selectedPlant.recommended_container_id);
    }
  }, [plantId, catalog]);

  const attentionCount = useMemo(
    () => pots.filter((p) => p.needs_attention).length,
    [pots]
  );

  const handleAddPot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsSubmitting(true);
    setMutationError(null);
    try {
      const created = await createGardenPot(token, {
        plant_id: plantId,
        container_id: containerId,
        nickname: nickname.trim() || undefined,
        planted_at: plantedAt || undefined,
        stage,
        notes: notes.trim() || undefined,
      });
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) => [created, ...prev]);
      setNickname('');
      setNotes('');
      setShowAddForm(false);
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not add pot.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStageChange = async (potId: string, nextStage: PotStage) => {
    if (!token) return;
    setBusyPotId(potId);
    setMutationError(null);
    try {
      const updated = await updateGardenPot(token, potId, { stage: nextStage });
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) =>
        prev.map((p) => (p.id === potId ? updated : p))
      );
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not update stage.');
    } finally {
      setBusyPotId(null);
    }
  };

  const handleLogCare = async (potId: string, action: CareAction) => {
    if (!token) return;
    setBusyPotId(potId);
    setMutationError(null);
    try {
      const updated = await logPotCare(token, potId, { action });
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) =>
        prev.map((p) => (p.id === potId ? updated : p))
      );
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not log care action.');
    } finally {
      setBusyPotId(null);
    }
  };

  const handleDeletePot = async (potId: string) => {
    if (!token) return;
    setBusyPotId(potId);
    setMutationError(null);
    try {
      await deleteGardenPot(token, potId);
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) =>
        prev.filter((p) => p.id !== potId)
      );
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not delete pot.');
    } finally {
      setBusyPotId(null);
    }
  };

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col">
      <PageHeroHeader
        compact
        title="My Garden"
        subtitle="Track your real pots, log watering & compost, and see what needs attention today."
        imageUrl={PAGE_HERO_IMAGES.saved}
        imageAlt="Potted herbs and vegetables growing on a terrace"
        actions={
          <button
            type="button"
            onClick={onOpenPlanner}
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-white/15 border border-white/25 text-white font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-white/25 transition-colors"
          >
            <MaterialIcon name="calculate" size={15} />
            <span>Soil &amp; Budget Planner</span>
          </button>
        }
      />

      <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
        {!isAuthenticated ? (
          <div className="warm-card rounded-2xl p-8 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
              <MaterialIcon name="potted_plant" size={26} className="text-primary" />
            </div>
            <h2 className="font-title text-title-lg text-text-primary">
              Sign in to track your real pots
            </h2>
            <p className="font-body text-body-md text-text-muted max-w-md">
              Your pots, watering logs, and growth stages are saved to your Supabase account so they stay synced across devices.
            </p>
            <button
              type="button"
              onClick={onRequireAuth}
              className="mt-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors"
            >
              Sign in
            </button>
          </div>
        ) : (
          <>
            {/* Top summary & Add Pot CTA */}
            <div className="warm-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-savings-bg text-savings-text flex items-center justify-center shrink-0">
                  <MaterialIcon name="potted_plant" size={22} />
                </div>
                <div>
                  <p className="font-title text-title-md text-text-primary">
                    {pots.length === 0
                      ? 'No pots tracked yet'
                      : `${pots.length} active ${pots.length === 1 ? 'pot' : 'pots'}`}
                  </p>
                  <p className="font-body text-body-sm text-text-muted">
                    {attentionCount > 0
                      ? `${attentionCount} ${attentionCount === 1 ? 'pot needs' : 'pots need'} attention today`
                      : pots.length > 0
                        ? 'Everything looks watered and on track today'
                        : 'Add your first pot to get daily care nudges'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-primary text-on-primary font-label text-[13px] inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors"
              >
                <MaterialIcon name={showAddForm ? 'close' : 'add'} size={17} />
                <span>{showAddForm ? 'Cancel' : 'Add a Pot'}</span>
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 font-body text-[13px] text-danger">
                {error}
              </div>
            )}

            {/* Add Pot Form */}
            {showAddForm && (
              <form
                onSubmit={handleAddPot}
                className="warm-card rounded-2xl p-5 flex flex-col gap-4 border border-selected-border/60"
              >
                <h2 className="font-title text-title-md text-text-primary">
                  Log a new pot you planted
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] text-text-muted">Plant</span>
                    <select
                      value={plantId}
                      onChange={(e) => setPlantId(e.target.value)}
                      className="min-h-[42px] px-3 rounded-xl bg-surface border border-border text-text-primary font-body text-[14px]"
                    >
                      {catalog.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name.en}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] text-text-muted">Pot / Grow Bag</span>
                    <select
                      value={containerId}
                      onChange={(e) => setContainerId(e.target.value)}
                      className="min-h-[42px] px-3 rounded-xl bg-surface border border-border text-text-primary font-body text-[14px]"
                    >
                      {containers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label.en}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] text-text-muted">
                      Nickname (optional)
                    </span>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="e.g. Railing Tomato #1"
                      maxLength={80}
                      className="min-h-[42px] px-3 rounded-xl bg-surface border border-border text-text-primary font-body text-[14px]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] text-text-muted">Planted Date</span>
                    <input
                      type="date"
                      value={plantedAt}
                      onChange={(e) => setPlantedAt(e.target.value)}
                      className="min-h-[42px] px-3 rounded-xl bg-surface border border-border text-text-primary font-body text-[14px]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] text-text-muted">Current Stage</span>
                    <select
                      value={stage}
                      onChange={(e) => setStage(e.target.value as PotStage)}
                      className="min-h-[42px] px-3 rounded-xl bg-surface border border-border text-text-primary font-body text-[14px]"
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] text-text-muted">
                      Notes (optional)
                    </span>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. 40-30-30 mix, morning sun spot"
                      maxLength={500}
                      className="min-h-[42px] px-3 rounded-xl bg-surface border border-border text-text-primary font-body text-[14px]"
                    />
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="min-h-[40px] px-4 rounded-xl border border-border text-text-muted font-label text-[13px] hover:text-text-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-[40px] px-5 rounded-xl bg-primary text-on-primary font-label text-[13px] hover:bg-primary-hover disabled:opacity-60"
                  >
                    {isSubmitting ? 'Saving...' : 'Save Pot'}
                  </button>
                </div>
              </form>
            )}

            {/* Pots List */}
            {loading ? (
              <div className="warm-card rounded-2xl p-8 text-center font-body text-text-muted">
                Loading your garden...
              </div>
            ) : pots.length === 0 && !showAddForm ? (
              <div className="warm-card-tinted rounded-2xl p-8 flex flex-col items-center text-center gap-3">
                <MaterialIcon name="yard" size={32} className="text-primary" />
                <h3 className="font-title text-title-md text-text-primary">
                  Start tracking your real plants
                </h3>
                <p className="font-body text-body-sm text-text-muted max-w-md">
                  Even if you only have 1 or 2 pots right now, log them here to track watering, compost feeds, and harvest timing.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="mt-1 min-h-[42px] px-5 py-2 rounded-xl bg-primary text-on-primary font-label text-[13px] inline-flex items-center gap-1.5"
                >
                  <MaterialIcon name="add" size={16} />
                  <span>Add Your First Pot</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {pots.map((pot) => {
                  const isBusy = busyPotId === pot.id;
                  return (
                    <article
                      key={pot.id}
                      className="warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <PlantVisualThumb plantId={pot.plant_id} plantName={pot.plant_name} />
                          <div className="min-w-0">
                            <h3 className="font-title text-title-md text-text-primary truncate">
                              {pot.nickname ? `${pot.nickname} (${pot.plant_name})` : pot.plant_name}
                            </h3>
                            <p className="font-body text-[12px] text-text-muted">
                              {pot.container_id} bag · Day {pot.days_since_planted} · Harvest ~{pot.harvest_window}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeletePot(pot.id)}
                          aria-label={`Delete ${pot.plant_name}`}
                          className="w-8 h-8 rounded-lg border border-border text-text-muted hover:text-danger hover:border-danger/40 inline-flex items-center justify-center shrink-0 transition-colors"
                        >
                          <MaterialIcon name="delete" size={16} />
                        </button>
                      </div>

                      {/* Next Action Nudge */}
                      <div
                        className={`rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 font-body text-[13px] ${
                          pot.needs_attention
                            ? 'bg-amber-500/10 border border-amber-500/30 text-text-primary'
                            : 'bg-savings-bg/70 border border-border text-text-primary'
                        }`}
                      >
                        <MaterialIcon
                          name={pot.needs_attention ? 'notifications_active' : 'check_circle'}
                          size={17}
                          className={pot.needs_attention ? 'text-amber-600' : 'text-savings-text'}
                        />
                        <span>{pot.next_action}</span>
                      </div>

                      {/* Stage Selector */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-label text-[11px] uppercase tracking-wide text-text-muted mr-1">
                          Stage:
                        </span>
                        {STAGES.map((s) => {
                          const active = pot.stage === s.id;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleStageChange(pot.id, s.id)}
                              className={`px-2.5 py-1 rounded-full font-label text-[11px] border transition-colors ${
                                active
                                  ? 'bg-primary text-on-primary border-primary'
                                  : 'bg-surface border-border text-text-muted hover:text-text-primary'
                              }`}
                            >
                              {s.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* Quick 1-Tap Care Buttons */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border">
                        <span className="font-label text-[11px] uppercase tracking-wide text-text-muted mr-1">
                          Log today:
                        </span>
                        {CARE_ACTIONS.map((act) => (
                          <button
                            key={act.id}
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleLogCare(pot.id, act.id)}
                            className="min-h-[34px] px-3 py-1 rounded-lg bg-raised border border-border text-text-primary font-label text-[12px] inline-flex items-center gap-1.5 hover:border-selected-border transition-colors disabled:opacity-50"
                          >
                            <MaterialIcon name={act.icon} size={14} className="text-primary" />
                            <span>{act.label}</span>
                          </button>
                        ))}
                      </div>

                      {/* Recent Logs */}
                      {pot.recent_logs.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-body text-text-muted">
                          <span className="font-label uppercase tracking-wide">Recent:</span>
                          {pot.recent_logs.slice(0, 3).map((log) => (
                            <span
                              key={log.id}
                              className="px-2 py-0.5 rounded-md bg-surface border border-border"
                            >
                              {ACTION_LABELS[log.action] || log.action} · {formatShortDate(log.logged_at)}
                            </span>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
