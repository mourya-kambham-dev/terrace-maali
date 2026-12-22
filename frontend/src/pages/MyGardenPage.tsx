import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import {
  createGardenPot,
  deleteGardenPot,
  fetchGardenPots,
  logPotCare,
  updateGardenPot,
} from '../api/client';
import { PlantIcon } from '../components/BrandMark';
import { MaterialIcon } from '../components/MaterialIcon';
import { MagneticButton, MaskRevealUp, SlidingNumber, TiltCard, TransitionPanel, useToast } from '../components/motion';
import { PlantVisualThumb } from '../components/PlantVisualThumb';
import { SegmentedControl, SheetDrawer } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { usePlanner } from '../context/PlannerContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { CareAction, GardenPot, PotStage } from '../types/garden';

interface MyGardenPageProps {
  onRequireAuth: () => void;
  onOpenPlanner: () => void;
}

type GardenView = 'bench' | 'today';
type BenchFilter = 'all' | 'attention' | 'harvest';

const VIEW_OPTIONS = [
  { id: 'bench' as const, label: 'Terrace Bench', icon: 'grid_view' },
  { id: 'today' as const, label: "Today's Care", icon: 'checklist' },
];

const STAGES: { id: PotStage; label: string; progress: number }[] = [
  { id: 'seedling', label: 'Seedling', progress: 18 },
  { id: 'vegetative', label: 'Leafy', progress: 42 },
  { id: 'flowering', label: 'Flowering', progress: 68 },
  { id: 'fruiting', label: 'Fruiting', progress: 88 },
  { id: 'harvested', label: 'Harvested', progress: 100 },
];

const CARE_ACTIONS: {
  id: CareAction;
  label: string;
  icon: string;
  dosage: string;
  cadence: string;
  guidance: string;
}[] = [
  {
    id: 'watered',
    label: 'Watered',
    icon: 'water_drop',
    dosage: 'Until excess drains out',
    cadence: 'Every 1–2 days in summer',
    guidance: 'Press a finger 1 inch into the soil—water deeply only if the top layer feels dry.',
  },
  {
    id: 'fertilized',
    label: 'Compost',
    icon: 'compost',
    dosage: '2 handfuls (~100 g)',
    cadence: 'Every 14–21 days',
    guidance: 'Loosen the top 1 inch of soil, work in vermicompost around the rim, and water lightly.',
  },
  {
    id: 'neem_spray',
    label: 'Neem',
    icon: 'pest_control',
    dosage: '5 ml neem + 2 drops soap / 1 L',
    cadence: 'Every 10–14 days',
    guidance: 'Spray undersides of leaves in the evening to avoid leaf burn. Kid-safe once dry.',
  },
  {
    id: 'pruned',
    label: 'Pruned',
    icon: 'content_cut',
    dosage: 'Yellow / lower leaves',
    cadence: 'Weekly check',
    guidance: 'Snip yellowed leaves cleanly above a node so airflow stays open and energy goes to fruit.',
  },
  {
    id: 'harvested',
    label: 'Harvested',
    icon: 'nutrition',
    dosage: 'Ripe yield',
    cadence: 'Morning pick',
    guidance: 'Harvest in the cool morning for crisp flavour and to trigger fresh flowering.',
  },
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

function getStageProgress(pot: GardenPot): number {
  const stageMeta = STAGES.find((s) => s.id === pot.stage);
  if (stageMeta) return stageMeta.progress;
  return Math.min(100, Math.max(12, pot.days_since_planted * 2));
}

function getStageLabel(stage: string): string {
  return STAGES.find((s) => s.id === stage)?.label ?? stage;
}

function getMoisturePercent(pot: GardenPot): number {
  if (pot.needs_attention) return 24;
  if (pot.days_since_watered == null) return 65;
  return Math.max(20, Math.min(100, 100 - pot.days_since_watered * 28));
}

function PotPhotoBanner({
  plantId,
  plantName,
  heightClass = 'h-40',
  children,
}: {
  plantId: string;
  plantName: string;
  heightClass?: string;
  children?: React.ReactNode;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const visual = PLANT_VISUALS[plantId];

  return (
    <div className={`relative w-full ${heightClass} overflow-hidden bg-raised`}>
      {visual && !imgFailed ? (
        <img
          src={visual.photoUrl}
          alt={plantName}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${
            visual?.accentBg ?? 'from-primary/20 to-secondary/25'
          } flex items-center justify-center`}
        >
          <PlantIcon id={plantId} />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10"
      />
      {children}
    </div>
  );
}

export function MyGardenPage({ onRequireAuth, onOpenPlanner }: MyGardenPageProps) {
  const { isAuthenticated, token } = useAuth();
  const { catalog, containers } = usePlanner();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [view, setView] = useState<GardenView>('bench');
  const [benchFilter, setBenchFilter] = useState<BenchFilter>('all');
  const [selectedPotId, setSelectedPotId] = useState<string | null>(null);
  const [activeGuideId, setActiveGuideId] = useState<CareAction>('watered');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [mutationError, setMutationError] = useState<string | null>(null);
  const [busyPotId, setBusyPotId] = useState<string | null>(null);
  const [isBulkWatering, setIsBulkWatering] = useState(false);

  // Add-pot visual sheet state
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [plantId, setPlantId] = useState('tomato');
  const [quantity, setQuantity] = useState(1);
  const [containerId, setContainerId] = useState('12x12');
  const [containerTouched, setContainerTouched] = useState(false);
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
    mutationError ||
    (queryError instanceof Error
      ? queryError.message
      : queryError
        ? 'Failed to load your garden.'
        : null);

  useEffect(() => {
    if (containerTouched) return;
    const selectedPlant = catalog.find((p) => p.id === plantId);
    if (selectedPlant?.recommended_container_id) {
      setContainerId(selectedPlant.recommended_container_id);
    }
  }, [plantId, catalog, containerTouched]);

  const containerLabels = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of containers) {
      map[c.id] = c.label.en;
    }
    return map;
  }, [containers]);

  const attentionPots = useMemo(() => pots.filter((p) => p.needs_attention), [pots]);
  const readySoonPots = useMemo(
    () => pots.filter((p) => p.stage === 'fruiting' || p.stage === 'harvested'),
    [pots]
  );

  const filteredPots = useMemo(() => {
    if (benchFilter === 'attention') return attentionPots;
    if (benchFilter === 'harvest') return readySoonPots;
    return pots;
  }, [benchFilter, pots, attentionPots, readySoonPots]);

  const selectedPot = useMemo(
    () => pots.find((p) => p.id === selectedPotId) ?? null,
    [pots, selectedPotId]
  );

  const activeGuide = useMemo(
    () => CARE_ACTIONS.find((a) => a.id === activeGuideId) ?? CARE_ACTIONS[0],
    [activeGuideId]
  );

  const handleAddPot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setIsSubmitting(true);
    setMutationError(null);
    const count = Math.max(1, Math.min(10, quantity));
    const trimmedNick = nickname.trim();
    try {
      const createdPots = await Promise.all(
        Array.from({ length: count }, (_, idx) => {
          const potNickname =
            trimmedNick && count > 1
              ? `${trimmedNick} #${idx + 1}`
              : trimmedNick || undefined;
          return createGardenPot(token, {
            plant_id: plantId,
            container_id: containerId,
            nickname: potNickname,
            planted_at: plantedAt || undefined,
            stage,
            notes: notes.trim() || undefined,
          });
        })
      );
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) => [
        ...createdPots,
        ...prev,
      ]);
      setNickname('');
      setNotes('');
      setQuantity(1);
      setContainerTouched(false);
      setShowMoreDetails(false);
      setShowAddSheet(false);
      showToast(
        count === 1 ? 'Pot added to your terrace' : `${count} pots added to your terrace`,
        'success'
      );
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
      showToast(`Stage updated to ${getStageLabel(nextStage)}`, 'info');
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
    setActiveGuideId(action);
    try {
      const updated = await logPotCare(token, potId, { action });
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) =>
        prev.map((p) => (p.id === potId ? updated : p))
      );
      showToast(`${ACTION_LABELS[action] ?? action} logged`, 'success');
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not log care action.');
    } finally {
      setBusyPotId(null);
    }
  };

  const handleBulkWaterDue = async () => {
    if (!token || attentionPots.length === 0) return;
    setIsBulkWatering(true);
    setMutationError(null);
    try {
      const updatedList = await Promise.all(
        attentionPots.map((pot) => logPotCare(token, pot.id, { action: 'watered' }))
      );
      const updatedById = new Map(updatedList.map((p) => [p.id, p]));
      queryClient.setQueryData<GardenPot[]>(potsQueryKey, (prev = []) =>
        prev.map((p) => updatedById.get(p.id) ?? p)
      );
      showToast(`Watered logged for ${updatedList.length} pots`, 'success');
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not log watering for all pots.');
    } finally {
      setIsBulkWatering(false);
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
      setConfirmDeleteId(null);
      if (selectedPotId === potId) setSelectedPotId(null);
      showToast('Pot removed from your garden', 'info');
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : 'Could not delete pot.');
    } finally {
      setBusyPotId(null);
    }
  };

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col">
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {/* Editorial Workspace Header (no banner photo) */}
        <header className="flex flex-col gap-4 pb-5 border-b border-border">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-display font-extrabold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-text-primary">
                <MaskRevealUp delay={40} stagger={70}>
                  My Terrace Garden
                </MaskRevealUp>
              </h1>
              {isAuthenticated ? (
                <p className="font-body text-[15px] text-text-muted flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span>
                    <strong className="font-semibold text-text-primary">
                      <SlidingNumber value={pots.length} />
                    </strong>{' '}
                    active {pots.length === 1 ? 'pot' : 'pots'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {attentionPots.length > 0 ? (
                      <>
                        <strong className="font-semibold text-primary">
                          <SlidingNumber value={attentionPots.length} />
                        </strong>{' '}
                        {attentionPots.length === 1 ? 'needs' : 'need'} care today
                      </>
                    ) : pots.length > 0 ? (
                      'All watered and on track today'
                    ) : (
                      'Ready for your first plant'
                    )}
                  </span>
                </p>
              ) : (
                <p className="font-body text-[15px] text-text-muted">
                  Visual care tracking, moisture cadence, and harvest progress for your terrace pots.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-border bg-surface text-text-primary font-label text-[13px] inline-flex items-center gap-1.5 hover:border-selected-border transition-colors"
              >
                <MaterialIcon name="calculate" size={16} className="text-secondary" />
                <span>Soil &amp; Budget Planner</span>
              </button>
              {isAuthenticated && (
                <MagneticButton
                  onClick={() => setShowAddSheet(true)}
                  className="min-h-[42px] px-5 py-2 rounded-full bg-primary text-on-primary font-label text-[13px] font-semibold inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors"
                >
                  <MaterialIcon name="add" size={17} />
                  <span>Plant a Pot</span>
                </MagneticButton>
              )}
            </div>
          </div>

          {isAuthenticated && pots.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <SegmentedControl
                options={VIEW_OPTIONS}
                value={view}
                onChange={setView}
                ariaLabel="Garden view mode"
              />

              {view === 'bench' ? (
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter pots">
                  {(
                    [
                      { id: 'all', label: `All (${pots.length})` },
                      { id: 'attention', label: `Due today (${attentionPots.length})` },
                      { id: 'harvest', label: `Ready soon (${readySoonPots.length})` },
                    ] as const
                  ).map((chip) => {
                    const active = benchFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setBenchFilter(chip.id)}
                        className={`min-h-[34px] px-3 py-1 rounded-full font-label text-[12px] transition-colors ${
                          active
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface border border-border text-text-muted hover:text-text-primary'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                attentionPots.length > 1 && (
                  <button
                    type="button"
                    disabled={isBulkWatering}
                    onClick={handleBulkWaterDue}
                    className="min-h-[38px] px-4 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-[13px] inline-flex items-center gap-1.5 hover:bg-secondary-hover transition-colors disabled:opacity-60"
                  >
                    <MaterialIcon name="water_drop" size={15} />
                    <span>
                      {isBulkWatering
                        ? 'Updating...'
                        : `Water all due (${attentionPots.length})`}
                    </span>
                  </button>
                )
              )}
            </div>
          )}
        </header>

        {!isAuthenticated ? (
          <div className="rounded-3xl bg-surface border border-border p-8 sm:p-10 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-raised flex items-center justify-center">
              <MaterialIcon name="potted_plant" size={28} className="text-primary" />
            </div>
            <div className="max-w-md flex flex-col gap-1.5">
              <h2 className="font-title text-title-lg text-text-primary">
                Sign in to open your terrace bench
              </h2>
              <p className="font-body text-[15px] text-text-muted">
                Your pots, watering logs, and growth stages are saved to your account so they stay synced across devices.
              </p>
            </div>
            <button
              type="button"
              onClick={onRequireAuth}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label text-[14px] hover:bg-primary-hover transition-colors"
            >
              Sign in
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 font-body text-[13px] text-danger">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-72 rounded-2xl bg-surface border border-border animate-pulse"
                  />
                ))}
              </div>
            ) : pots.length === 0 ? (
              <div className="rounded-3xl bg-surface border border-border p-8 sm:p-12 flex flex-col items-center text-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-raised flex items-center justify-center">
                  <MaterialIcon name="yard" size={30} className="text-primary" />
                </div>
                <div className="max-w-md flex flex-col gap-1.5">
                  <h2 className="font-title text-title-lg text-text-primary">
                    Your terrace bench is empty
                  </h2>
                  <p className="font-body text-[15px] text-text-muted">
                    Pick a plant to place your first pot. You will get live watering cadence and harvest tracking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddSheet(true)}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-primary text-on-primary font-label text-[14px] inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors"
                >
                  <MaterialIcon name="add" size={18} />
                  <span>Plant Your First Pot</span>
                </button>
              </div>
            ) : (
              <TransitionPanel activeIndex={view === 'bench' ? 0 : 1}>
                {/* VIEW 1: EDITORIAL PHOTO SPECIMEN BENCH */}
                {filteredPots.length === 0 ? (
                  <div className="rounded-2xl bg-surface border border-border p-8 text-center flex flex-col items-center gap-3">
                    <p className="font-body text-[15px] text-text-muted">
                      No pots match this filter right now.
                    </p>
                    <button
                      type="button"
                      onClick={() => setBenchFilter('all')}
                      className="min-h-[36px] px-4 rounded-full bg-raised text-text-primary font-label text-[12px]"
                    >
                      Show all {pots.length} pots
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <AnimatePresence initial={false}>
                      {filteredPots.map((pot) => {
                        const isBusy = busyPotId === pot.id;
                        const progress = getStageProgress(pot);
                        const moisture = getMoisturePercent(pot);
                        const potTitle = pot.nickname ? pot.nickname : pot.plant_name;
                        const visual = PLANT_VISUALS[pot.plant_id];

                        return (
                          <m.div
                            key={pot.id}
                            layout={!shouldReduceMotion}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <TiltCard rotationFactor={4} className="h-full">
                              <article
                                onClick={() => setSelectedPotId(pot.id)}
                                className="group cursor-pointer h-full rounded-2xl bg-surface border border-border hover:border-selected-border overflow-hidden flex flex-col justify-between transition-colors"
                              >
                                <div>
                                  {/* Full-bleed Photo Header */}
                                  <PotPhotoBanner
                                    plantId={pot.plant_id}
                                    plantName={pot.plant_name}
                                    heightClass="h-44"
                                  >
                                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                                      <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white font-label text-[11px]">
                                        {visual?.categoryLabel ?? getStageLabel(pot.stage)}
                                      </span>
                                      <span
                                        className={`px-2.5 py-1 rounded-full font-label text-[11px] backdrop-blur-sm ${
                                          pot.needs_attention
                                            ? 'bg-primary text-on-primary'
                                            : 'bg-black/50 text-white'
                                        }`}
                                      >
                                        {pot.needs_attention ? 'Due today' : 'On track'}
                                      </span>
                                    </div>

                                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                                      <h3 className="font-title text-[19px] leading-tight truncate">
                                        {potTitle}
                                      </h3>
                                      <p className="font-body text-[12px] text-white/85 truncate">
                                        {pot.nickname ? `${pot.plant_name} · ` : ''}
                                        {containerLabels[pot.container_id] ||
                                          `${pot.container_id} pot`}
                                      </p>
                                    </div>
                                  </PotPhotoBanner>

                                  {/* Live Telemetry Bars */}
                                  <div className="p-4 flex flex-col gap-3">
                                    <div className="grid grid-cols-2 gap-3">
                                      <div className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-[11px] font-body text-text-muted">
                                          <span>Moisture</span>
                                          <span className="tabular-nums text-text-primary">
                                            {pot.days_since_watered != null
                                              ? `${pot.days_since_watered}d ago`
                                              : 'Log first'}
                                          </span>
                                        </div>
                                        <div className="h-1.5 w-full rounded-full bg-raised overflow-hidden">
                                          <div
                                            className={`h-full rounded-full transition-all duration-300 ${
                                              pot.needs_attention ? 'bg-primary' : 'bg-secondary'
                                            }`}
                                            style={{ width: `${moisture}%` }}
                                          />
                                        </div>
                                      </div>

                                      <div className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between text-[11px] font-body text-text-muted">
                                          <span>{getStageLabel(pot.stage)}</span>
                                          <span className="tabular-nums text-text-primary">
                                            {progress}%
                                          </span>
                                        </div>
                                        <div className="h-1.5 w-full rounded-full bg-raised overflow-hidden">
                                          <div
                                            className="h-full rounded-full bg-tertiary transition-all duration-300"
                                            style={{ width: `${progress}%` }}
                                          />
                                        </div>
                                      </div>
                                    </div>

                                    <p className="font-body text-[13px] text-text-primary line-clamp-1">
                                      {pot.next_action}
                                    </p>
                                  </div>
                                </div>

                                {/* Footer Meta + Single Action */}
                                <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                                  <span className="font-body text-[12px] text-text-muted tabular-nums">
                                    Day {pot.days_since_planted} · Harvest ~{pot.harvest_window}
                                  </span>

                                  <div onClick={(e) => e.stopPropagation()}>
                                    {pot.needs_attention ? (
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => handleLogCare(pot.id, 'watered')}
                                        className="min-h-[34px] px-3.5 py-1 rounded-full bg-primary text-on-primary font-label text-[12px] inline-flex items-center gap-1 hover:bg-primary-hover transition-colors disabled:opacity-50"
                                      >
                                        <MaterialIcon name="water_drop" size={14} />
                                        <span>Water</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setSelectedPotId(pot.id)}
                                        className="min-h-[34px] px-3 py-1 rounded-full bg-raised text-text-primary font-label text-[12px] inline-flex items-center gap-1 hover:bg-border/60 transition-colors"
                                      >
                                        <span>Care</span>
                                        <MaterialIcon name="chevron_right" size={15} />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </article>
                            </TiltCard>
                          </m.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}

                {/* VIEW 2: TODAY'S CARE (10-second daily checklist) */}
                <div className="flex flex-col gap-5">
                  <section className="flex flex-col gap-2.5">
                    <h2 className="font-title text-[18px] text-text-primary">
                      Needs care today ({attentionPots.length})
                    </h2>
                    {attentionPots.length === 0 ? (
                      <div className="rounded-2xl bg-surface border border-border p-5 flex items-center gap-3">
                        <MaterialIcon name="check_circle" size={22} className="text-secondary" />
                        <p className="font-body text-[14px] text-text-primary">
                          All pots are watered and caught up for today.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        {attentionPots.map((pot) => {
                          const isBusy = busyPotId === pot.id;
                          return (
                            <div
                              key={pot.id}
                              className="rounded-2xl bg-surface border border-border p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedPotId(pot.id)}
                                className="flex items-center gap-3 text-left min-w-0 flex-1"
                              >
                                <PlantVisualThumb
                                  plantId={pot.plant_id}
                                  plantName={pot.plant_name}
                                  className="w-12 h-12"
                                />
                                <div className="min-w-0">
                                  <p className="font-title text-[16px] text-text-primary truncate">
                                    {pot.nickname || pot.plant_name}
                                  </p>
                                  <p className="font-body text-[13px] text-text-muted truncate">
                                    {pot.next_action}
                                  </p>
                                </div>
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleLogCare(pot.id, 'watered')}
                                className="min-h-[38px] px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-[13px] inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors disabled:opacity-50"
                              >
                                <MaterialIcon name="water_drop" size={15} />
                                <span>Mark watered</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {pots.length > attentionPots.length && (
                    <section className="flex flex-col gap-2.5">
                      <h2 className="font-title text-[18px] text-text-primary">
                        On track ({pots.length - attentionPots.length})
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {pots
                          .filter((p) => !p.needs_attention)
                          .map((pot) => (
                            <button
                              key={pot.id}
                              type="button"
                              onClick={() => setSelectedPotId(pot.id)}
                              className="rounded-2xl bg-surface border border-border hover:border-selected-border p-3.5 flex items-center justify-between gap-3 text-left transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <PlantVisualThumb
                                  plantId={pot.plant_id}
                                  plantName={pot.plant_name}
                                  className="w-11 h-11"
                                />
                                <div className="min-w-0">
                                  <p className="font-title text-[15px] text-text-primary truncate">
                                    {pot.nickname || pot.plant_name}
                                  </p>
                                  <p className="font-body text-[12px] text-text-muted truncate">
                                    {getStageLabel(pot.stage)} · Day {pot.days_since_planted}
                                  </p>
                                </div>
                              </div>
                              <MaterialIcon
                                name="chevron_right"
                                size={18}
                                className="text-text-muted shrink-0"
                              />
                            </button>
                          ))}
                      </div>
                    </section>
                  )}
                </div>
              </TransitionPanel>
            )}
          </>
        )}
      </div>

      {/* POT INSPECTOR SIDE DRAWER */}
      <SheetDrawer
        isOpen={Boolean(selectedPot)}
        onClose={() => {
          setSelectedPotId(null);
          setConfirmDeleteId(null);
        }}
        title={selectedPot ? selectedPot.nickname || selectedPot.plant_name : 'Pot Details'}
        variant="side"
        maxWidthClassName="max-w-lg"
      >
        {selectedPot && (
          <div className="flex flex-col gap-5">
            {/* Full-bleed specimen photo inside inspector */}
            <div className="rounded-2xl overflow-hidden border border-border">
              <PotPhotoBanner
                plantId={selectedPot.plant_id}
                plantName={selectedPot.plant_name}
                heightClass="h-44"
              >
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white flex items-end justify-between gap-2">
                  <div>
                    <p className="font-title text-[18px] leading-tight">
                      {selectedPot.plant_name}
                    </p>
                    <p className="font-body text-[12px] text-white/85">
                      {containerLabels[selectedPot.container_id] ||
                        `${selectedPot.container_id} pot`}{' '}
                      · Day {selectedPot.days_since_planted}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm font-label text-[11px] tabular-nums">
                    Harvest ~{selectedPot.harvest_window}
                  </span>
                </div>
              </PotPhotoBanner>
            </div>

            {/* Growth Stage Stepper */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-label text-text-muted">Growth stage</span>
                <span className="font-label text-text-primary tabular-nums">
                  {getStageProgress(selectedPot)}% to harvest
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STAGES.map((s) => {
                  const active = selectedPot.stage === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={busyPotId === selectedPot.id}
                      onClick={() => handleStageChange(selectedPot.id, s.id)}
                      className={`min-h-[34px] px-3 py-1 rounded-full font-label text-[12px] transition-colors ${
                        active
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-raised text-text-muted hover:text-text-primary'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 1-Tap Care Logging + Live Playbook Card */}
            <div className="flex flex-col gap-3 pt-3 border-t border-border">
              <span className="font-label text-[12px] text-text-muted">
                Log care &amp; view exact schedule
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CARE_ACTIONS.map((act) => {
                  const isSelectedGuide = activeGuideId === act.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      disabled={busyPotId === selectedPot.id}
                      onClick={() => handleLogCare(selectedPot.id, act.id)}
                      className={`min-h-[40px] px-3 py-2 rounded-xl border font-label text-[13px] inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 ${
                        isSelectedGuide
                          ? 'bg-raised border-selected-border text-text-primary'
                          : 'bg-surface border-border text-text-primary hover:border-selected-border'
                      }`}
                    >
                      <MaterialIcon name={act.icon} size={15} className="text-primary" />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Editorial Care Telemetry Card */}
              <div className="rounded-xl bg-raised/80 border border-border p-3.5 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-[12px] text-text-primary inline-flex items-center gap-1.5">
                    <MaterialIcon name={activeGuide.icon} size={14} className="text-primary" />
                    {activeGuide.label} · {activeGuide.dosage}
                  </span>
                  <span className="font-body text-[11px] text-text-muted">
                    {activeGuide.cadence}
                  </span>
                </div>
                <p className="font-body text-[13px] text-text-muted leading-snug">
                  {activeGuide.guidance}
                </p>
              </div>
            </div>

            {selectedPot.notes && (
              <div className="flex flex-col gap-1 pt-3 border-t border-border">
                <span className="font-label text-[12px] text-text-muted">Notes</span>
                <p className="font-body text-[13px] text-text-primary">{selectedPot.notes}</p>
              </div>
            )}

            {/* Recent Care History */}
            <div className="flex flex-col gap-2 pt-3 border-t border-border">
              <span className="font-label text-[12px] text-text-muted">Recent care</span>
              {selectedPot.recent_logs.length === 0 ? (
                <p className="font-body text-[13px] text-text-muted">
                  No care logged yet. Tap any action above to start your log.
                </p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {selectedPot.recent_logs.slice(0, 5).map((log) => (
                    <div
                      key={log.id}
                      className="rounded-xl bg-raised/60 px-3 py-2 flex items-center justify-between text-[13px] font-body"
                    >
                      <span className="text-text-primary">
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                      <span className="text-text-muted text-[12px]">
                        {formatShortDate(log.logged_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Safe Inline Remove */}
            <div className="pt-3 border-t border-border flex items-center justify-between">
              {confirmDeleteId === selectedPot.id ? (
                <div className="flex items-center justify-between w-full gap-2">
                  <span className="font-body text-[13px] text-text-primary">
                    Remove this pot from your garden?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyPotId === selectedPot.id}
                      onClick={() => handleDeletePot(selectedPot.id)}
                      className="min-h-[34px] px-3.5 rounded-lg bg-danger text-white font-label text-[12px]"
                    >
                      Yes, remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[34px] px-3 rounded-lg border border-border text-text-muted font-label text-[12px]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedPot.id)}
                  className="font-label text-[12px] text-text-muted hover:text-danger inline-flex items-center gap-1.5 transition-colors"
                >
                  <MaterialIcon name="delete" size={15} />
                  <span>Remove pot</span>
                </button>
              )}
            </div>
          </div>
        )}
      </SheetDrawer>

      {/* VISUAL PLANT PICKER MODAL SHEET */}
      <SheetDrawer
        isOpen={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        title="Plant a new pot"
        maxWidthClassName="max-w-xl"
      >
        <form onSubmit={handleAddPot} className="flex flex-col gap-5">
          {/* Visual Photo Plant Grid */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] text-text-muted">1. Pick a plant</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {catalog.map((p) => {
                const selected = plantId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlantId(p.id)}
                    className={`group relative rounded-xl overflow-hidden text-left border transition-colors ${
                      selected
                        ? 'border-selected-border ring-2 ring-selected-border/30'
                        : 'border-border hover:border-selected-border/60'
                    }`}
                  >
                    <PotPhotoBanner
                      plantId={p.id}
                      plantName={p.name.en}
                      heightClass="h-24"
                    >
                      <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                        <span className="font-label text-[13px] leading-tight line-clamp-1">
                          {p.name.en}
                        </span>
                      </div>
                    </PotPhotoBanner>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper */}
          <div className="flex items-center justify-between gap-4 rounded-xl bg-raised px-4 py-3">
            <div>
              <p className="font-label text-[13px] text-text-primary">2. How many pots?</p>
              <p className="font-body text-[12px] text-text-muted">
                Add multiple at once if you already have them
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 rounded-lg bg-surface border border-border text-text-primary font-label text-[16px] flex items-center justify-center"
              >
                −
              </button>
              <span className="w-7 text-center font-label text-[15px] tabular-nums text-text-primary">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="w-9 h-9 rounded-lg bg-surface border border-border text-text-primary font-label text-[16px] flex items-center justify-center"
              >
                +
              </button>
            </div>
          </div>

          {/* Optional Extra Details */}
          <div>
            <button
              type="button"
              onClick={() => setShowMoreDetails((prev) => !prev)}
              className="font-label text-[12px] text-primary hover:underline inline-flex items-center gap-1"
            >
              <MaterialIcon name={showMoreDetails ? 'expand_less' : 'expand_more'} size={16} />
              <span>
                {showMoreDetails
                  ? 'Hide extra details'
                  : 'More details (pot size, nickname, stage, notes)'}
              </span>
            </button>

            {showMoreDetails && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-3 pt-3 border-t border-border">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">Pot or Grow Bag Size</span>
                  <select
                    value={containerId}
                    onChange={(e) => {
                      setContainerId(e.target.value);
                      setContainerTouched(true);
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-bg border border-border text-text-primary font-body text-[13px]"
                  >
                    {containers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label.en}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">Nickname (optional)</span>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="e.g. Balcony Tomato"
                    maxLength={80}
                    className="min-h-[40px] px-3 rounded-xl bg-bg border border-border text-text-primary font-body text-[13px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">Planted Date</span>
                  <input
                    type="date"
                    value={plantedAt}
                    onChange={(e) => setPlantedAt(e.target.value)}
                    className="min-h-[40px] px-3 rounded-xl bg-bg border border-border text-text-primary font-body text-[13px]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] text-text-muted">Current Stage</span>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as PotStage)}
                    className="min-h-[40px] px-3 rounded-xl bg-bg border border-border text-text-primary font-body text-[13px]"
                  >
                    {STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 sm:col-span-2">
                  <span className="font-label text-[12px] text-text-muted">Notes (optional)</span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Morning sun spot, clay pot, cocopeat mix"
                    maxLength={500}
                    className="min-h-[40px] px-3 rounded-xl bg-bg border border-border text-text-primary font-body text-[13px]"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-border">
            <button
              type="button"
              onClick={() => setShowAddSheet(false)}
              className="min-h-[40px] px-4 rounded-xl border border-border text-text-muted font-label text-[13px] hover:text-text-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[40px] px-5 rounded-xl bg-primary text-on-primary font-label text-[13px] hover:bg-primary-hover disabled:opacity-60"
            >
              {isSubmitting
                ? 'Adding...'
                : quantity === 1
                  ? 'Add to Terrace'
                  : `Add ${quantity} Pots`}
            </button>
          </div>
        </form>
      </SheetDrawer>
    </div>
  );
}
