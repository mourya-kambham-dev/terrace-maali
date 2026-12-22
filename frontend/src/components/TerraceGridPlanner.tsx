import { m, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { ApiContainer, ApiPlant } from '../types/garden';
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { DotPattern } from './motion';
import { PlantVisualThumb } from './PlantVisualThumb';
import { BorderTrailAccent } from './ShoppingListPrimitives';
import { ProgressRing, SegmentedControl } from './ui';

type ShadeEdge = 'open' | 'top' | 'left';
type TerraceSize = 'balcony' | 'medium' | 'terrace';
type SunTime = 'morning' | 'noon' | 'evening';

interface PlacedPot {
  uid: string;
  plantId: string;
  containerId: string;
  xPct: number;
  yPct: number;
}

const SIZE_CONFIG: Record<
  TerraceSize,
  { label: string; dims: string; widthFt: number; depthFt: number; areaSqft: number; cols: number; rows: number }
> = {
  balcony: { label: 'Balcony', dims: '9 × 6 ft', widthFt: 9, depthFt: 6, areaSqft: 54, cols: 4, rows: 3 },
  medium: { label: 'Medium', dims: '12 × 8 ft', widthFt: 12, depthFt: 8, areaSqft: 96, cols: 5, rows: 3 },
  terrace: { label: 'Full Terrace', dims: '15 × 10 ft', widthFt: 15, depthFt: 10, areaSqft: 150, cols: 6, rows: 4 },
};

const SHADE_OPTIONS: { id: ShadeEdge; label: string; icon: string }[] = [
  { id: 'open', label: 'Open Sun', icon: 'wb_sunny' },
  { id: 'top', label: 'North Wall', icon: 'vertical_align_top' },
  { id: 'left', label: 'West Wall', icon: 'align_horizontal_left' },
];

const SUN_TIMES: { id: SunTime; label: string; depthMult: number }[] = [
  { id: 'morning', label: '8 AM', depthMult: 1.15 },
  { id: 'noon', label: '12 PM', depthMult: 0.55 },
  { id: 'evening', label: '4 PM', depthMult: 1.05 },
];

function getShadeDepthPct(shadeEdge: ShadeEdge, sunTime: SunTime): number {
  if (shadeEdge === 'open') return 0;
  const mult = SUN_TIMES.find((t) => t.id === sunTime)?.depthMult ?? 1;
  const base = shadeEdge === 'top' ? 36 : 32;
  return Math.round(base * mult);
}

function isSpotInShade(
  xPct: number,
  yPct: number,
  shadeEdge: ShadeEdge,
  sunTime: SunTime = 'morning'
): boolean {
  const depth = getShadeDepthPct(shadeEdge, sunTime);
  if (shadeEdge === 'top') return yPct < depth;
  if (shadeEdge === 'left') return xPct < depth;
  return false;
}

function buildAutoLayout(
  entries: { plant_id: string; count: number; container_id?: string }[],
  plantsById: Record<string, ApiPlant>,
  containersById: Record<string, ApiContainer>,
  potOverrides: Record<string, string>,
  shadeEdge: ShadeEdge,
  size: TerraceSize
): PlacedPot[] {
  const cfg = SIZE_CONFIG[size];
  const pots: {
    uid: string;
    plantId: string;
    containerId: string;
    needsFull: boolean;
    sizeInches: number;
  }[] = [];

  for (const entry of entries) {
    const plant = plantsById[entry.plant_id];
    const containerId =
      entry.container_id || potOverrides[entry.plant_id] || plant?.recommended_container_id || '12x12';
    const sizeInches = containersById[containerId]?.size_inches ?? 12;
    for (let i = 0; i < entry.count; i++) {
      pots.push({
        uid: `${entry.plant_id}-${i}`,
        plantId: entry.plant_id,
        containerId,
        needsFull: plant?.sun === 'full',
        sizeInches,
      });
    }
  }

  if (pots.length === 0) {
    pots.push(
      { uid: 'demo-tomato', plantId: 'tomato', containerId: '12x12', needsFull: true, sizeInches: 12 },
      { uid: 'demo-chilli', plantId: 'chilli', containerId: '12x12', needsFull: true, sizeInches: 12 },
      { uid: 'demo-coriander', plantId: 'coriander', containerId: '9x9', needsFull: false, sizeInches: 9 },
      { uid: 'demo-mint', plantId: 'mint', containerId: '9x9', needsFull: false, sizeInches: 9 }
    );
  }

  const slots: { r: number; c: number; xPct: number; yPct: number; shady: boolean }[] = [];
  for (let r = 0; r < cfg.rows; r++) {
    for (let c = 0; c < cfg.cols; c++) {
      if (r === cfg.rows - 1 && c === cfg.cols - 1) continue; // reserve drain corner
      const xPct = Math.round(((c + 0.5) / cfg.cols) * 82 + 9);
      const yPct = Math.round(((r + 0.5) / cfg.rows) * 74 + 13);
      slots.push({
        r,
        c,
        xPct,
        yPct,
        shady: isSpotInShade(xPct, yPct, shadeEdge, 'morning'),
      });
    }
  }

  const sunnySlots = slots.filter((s) => !s.shady);
  const shadySlots = slots.filter((s) => s.shady);

  const spreadSunny: typeof slots = [];
  for (let c = 0; c < cfg.cols; c++) {
    for (let r = 0; r < cfg.rows; r++) {
      const match = sunnySlots.find((s) => s.r === r && s.c === c);
      if (match) spreadSunny.push(match);
    }
  }

  const orderedSlots = [...spreadSunny, ...shadySlots];
  pots.sort((a, b) => {
    if (a.needsFull !== b.needsFull) return Number(b.needsFull) - Number(a.needsFull);
    return b.sizeInches - a.sizeInches;
  });

  return pots.slice(0, orderedSlots.length).map((pot, idx) => ({
    uid: pot.uid,
    plantId: pot.plantId,
    containerId: pot.containerId,
    xPct: orderedSlots[idx].xPct,
    yPct: orderedSlots[idx].yPct,
  }));
}

export function TerraceGridPlanner() {
  const { catalog, containers, selectedEntries, potOverrides } = usePlanner();
  const shouldReduceMotion = useReducedMotion();

  const [terraceSize, setTerraceSize] = useState<TerraceSize>('medium');
  const [shadeEdge, setShadeEdge] = useState<ShadeEdge>('top');
  const [sunTime, setSunTime] = useState<SunTime>('morning');
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [pots, setPots] = useState<PlacedPot[]>([]);
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const plantsById = useMemo(() => {
    const map: Record<string, ApiPlant> = {};
    for (const p of catalog) map[p.id] = p;
    return map;
  }, [catalog]);

  const containersById = useMemo(() => {
    const map: Record<string, ApiContainer> = {};
    for (const c of containers) map[c.id] = c;
    return map;
  }, [containers]);

  useEffect(() => {
    setPots(
      buildAutoLayout(selectedEntries, plantsById, containersById, potOverrides, shadeEdge, terraceSize)
    );
    setSelectedUid(null);
  }, [selectedEntries, plantsById, containersById, potOverrides, shadeEdge, terraceSize]);

  const metrics = useMemo(() => {
    let wetKg = 0;
    let potFootprintSqft = 0;
    let fullSunCount = 0;
    const shadedFullSun: PlacedPot[] = [];

    for (const pot of pots) {
      const container = containersById[pot.containerId];
      const liters = container?.volume_liters ?? 18;
      const sizeIn = container?.size_inches ?? 12;
      wetKg += liters * 1.35;
      potFootprintSqft += (sizeIn / 12) ** 2;

      const plant = plantsById[pot.plantId];
      if (plant?.sun === 'full') {
        fullSunCount += 1;
        if (isSpotInShade(pot.xPct, pot.yPct, shadeEdge, sunTime)) {
          shadedFullSun.push(pot);
        }
      }
    }

    const areaSqft = SIZE_CONFIG[terraceSize].areaSqft;
    const loadUnderPots = potFootprintSqft > 0 ? Number((wetKg / potFootprintSqft).toFixed(1)) : 0;
    const avgOverTerrace = Number((wetKg / areaSqft).toFixed(1));
    const sunScorePct =
      fullSunCount > 0
        ? Math.round(((fullSunCount - shadedFullSun.length) / fullSunCount) * 100)
        : 100;
    const avgSunHours =
      pots.length > 0
        ? Number(
            (
              pots.reduce(
                (sum, p) => sum + (isSpotInShade(p.xPct, p.yPct, shadeEdge, sunTime) ? 3.5 : 6.5),
                0
              ) / pots.length
            ).toFixed(1)
          )
        : 6.5;

    return {
      wetKg: Math.round(wetKg),
      loadUnderPots,
      avgOverTerrace,
      avgSunHours,
      sunScorePct,
      areaSqft,
      shadedFullSun,
    };
  }, [pots, containersById, plantsById, shadeEdge, sunTime, terraceSize]);

  const handlePotClick = (uid: string) => {
    if (!selectedUid) {
      setSelectedUid(uid);
      return;
    }
    if (selectedUid === uid) {
      setSelectedUid(null);
      return;
    }
    setPots((prev) => {
      const a = prev.find((p) => p.uid === selectedUid);
      const b = prev.find((p) => p.uid === uid);
      if (!a || !b) return prev;
      return prev.map((p) => {
        if (p.uid === a.uid) return { ...p, xPct: b.xPct, yPct: b.yPct };
        if (p.uid === b.uid) return { ...p, xPct: a.xPct, yPct: a.yPct };
        return p;
      });
    });
    setSelectedUid(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingUid || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
    setPots((prev) =>
      prev.map((p) => (p.uid === draggingUid ? { ...p, xPct, yPct } : p))
    );
  };

  const handleResetLayout = () => {
    setPots(
      buildAutoLayout(selectedEntries, plantsById, containersById, potOverrides, shadeEdge, terraceSize)
    );
    setSelectedUid(null);
  };

  const selectedPot = pots.find((p) => p.uid === selectedUid) ?? null;
  const selectedPlant = selectedPot ? plantsById[selectedPot.plantId] : null;
  const selectedContainer = selectedPot ? containersById[selectedPot.containerId] : null;
  const shadeDepthPct = getShadeDepthPct(shadeEdge, sunTime);
  const cfg = SIZE_CONFIG[terraceSize];

  const loadStatus =
    metrics.avgOverTerrace < 15
      ? { label: 'Light slab load', tone: 'text-secondary bg-secondary/12' }
      : metrics.avgOverTerrace < 25
        ? { label: 'Moderate load', tone: 'text-accent bg-badge-sun-bg' }
        : { label: 'Place near parapet', tone: 'text-status-error bg-status-error/12' };

  return (
    <div className="flex flex-col gap-4">
      {/* Studio Header Bar */}
      <div className="warm-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Sun-Path Floorplan Studio
            </span>
            {selectedEntries.length === 0 && (
              <span className="px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px]">
                Sample
              </span>
            )}
          </div>
          <h2 className="font-headline text-title-lg text-text-primary mt-0.5">
            Arrange Your Terrace ({cfg.dims})
          </h2>
        </div>

        <div className="max-w-full overflow-x-auto pb-0.5">
          <SegmentedControl
            ariaLabel="Terrace size"
            value={terraceSize}
            onChange={setTerraceSize}
            options={(Object.keys(SIZE_CONFIG) as TerraceSize[]).map((sz) => ({
              id: sz,
              label: `${SIZE_CONFIG[sz].label} · ${SIZE_CONFIG[sz].dims}`,
            }))}
          />
        </div>
      </div>

      {/* Main 12-Col Blueprint Canvas + Slim Telemetry Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Blueprint Canvas (8 cols) */}
        <div className="lg:col-span-8 warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5">
          {/* Controls Strip: Wall Orientation + Sun Time Scrubber */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {SHADE_OPTIONS.map((opt) => {
                const isSelected = shadeEdge === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShadeEdge(opt.id)}
                    className={`relative min-h-[34px] px-3 py-1 rounded-full border font-label text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                      isSelected
                        ? 'text-white border-transparent'
                        : 'bg-surface border-border text-text-primary hover:border-selected-border'
                    }`}
                  >
                    {isSelected && (
                      <m.span
                        layoutId={shouldReduceMotion ? undefined : 'grid-shade-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-secondary"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <MaterialIcon name={opt.icon} size={14} />
                      <span>{opt.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {shadeEdge !== 'open' && (
              <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-raised border border-border">
                <span className="pl-2.5 pr-1 font-label text-[11px] text-text-muted">Sun</span>
                {SUN_TIMES.map((st) => {
                  const isActiveTime = sunTime === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSunTime(st.id)}
                      className={`relative min-h-[28px] px-2.5 py-0.5 rounded-full font-mono text-[11px] transition-colors ${
                        isActiveTime
                          ? 'text-text-primary font-bold'
                          : 'text-text-muted hover:text-text-primary'
                      }`}
                    >
                      {isActiveTime && (
                        <m.span
                          layoutId={shouldReduceMotion ? undefined : 'grid-suntime-pill'}
                          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-surface shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{st.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Architectural Blueprint Surface */}
          <div
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingUid(null)}
            onPointerLeave={() => setDraggingUid(null)}
            className="relative w-full h-[370px] sm:h-[430px] rounded-2xl border border-border overflow-hidden select-none touch-none bg-bg"
          >
            <DotPattern width={24} height={24} cr={1.1} />

            {/* Directional Sunlight Wash */}
            <m.div
              aria-hidden="true"
              animate={{
                background:
                  sunTime === 'morning'
                    ? 'radial-gradient(circle at 88% 18%, rgba(255, 220, 128, 0.28) 0%, transparent 62%)'
                    : sunTime === 'noon'
                      ? 'radial-gradient(circle at 50% 50%, rgba(255, 220, 128, 0.24) 0%, transparent 68%)'
                      : 'radial-gradient(circle at 14% 22%, rgba(237, 174, 28, 0.28) 0%, transparent 62%)',
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0"
            />
            {/* Dimension Ruler Badges */}
            <div className="pointer-events-none absolute top-2.5 left-3 px-2 py-0.5 rounded bg-surface/90 border border-border font-mono text-[10.5px] text-text-muted">
              {cfg.widthFt} ft × {cfg.depthFt} ft ({cfg.areaSqft} sq ft)
            </div>

            {/* Animated Dynamic Shadow Sweep */}
            {shadeEdge === 'top' && (
              <m.div
                initial={false}
                animate={{ height: `${shadeDepthPct}%` }}
                transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28 }}
                className="absolute inset-x-0 top-0 pointer-events-none border-b border-dashed border-secondary/50 flex items-end justify-center pb-2"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(19,69,64,0.22) 0%, rgba(19,69,64,0.04) 100%)',
                }}
              >
                <span className="px-2.5 py-0.5 rounded-full bg-surface/90 border border-border font-mono text-[10.5px] text-secondary shadow-sm">
                  Wall Shade ({sunTime === 'noon' ? 'narrow at noon' : '3–4h sun'})
                </span>
              </m.div>
            )}
            {shadeEdge === 'left' && (
              <m.div
                initial={false}
                animate={{ width: `${shadeDepthPct}%` }}
                transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28 }}
                className="absolute inset-y-0 left-0 pointer-events-none border-r border-dashed border-secondary/50 flex items-center justify-end pr-2"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(19,69,64,0.22) 0%, rgba(19,69,64,0.04) 100%)',
                }}
              >
                <span className="px-2.5 py-0.5 rounded-full bg-surface/90 border border-border font-mono text-[10.5px] text-secondary shadow-sm -rotate-90 whitespace-nowrap">
                  West Shade
                </span>
              </m.div>
            )}

            {/* Drain Corner Zone */}
            <div className="pointer-events-none absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-surface/95 border border-border font-mono text-[10.5px] text-text-muted inline-flex items-center gap-1.5 shadow-sm">
              <MaterialIcon name="water_drop" size={13} className="text-accent-text" />
              <span>Drain corner · keep clear</span>
            </div>

            {/* Placed Pots (Proportional Footprints + Spring Positioning) */}
            {pots.map((pot) => {
              const plant = plantsById[pot.plantId];
              const isSelected = selectedUid === pot.uid;
              const inShade = isSpotInShade(pot.xPct, pot.yPct, shadeEdge, sunTime);
              const inShadeWarning = plant?.sun === 'full' && inShade;
              const sizeInches = containersById[pot.containerId]?.size_inches ?? 12;
              const diameter = sizeInches >= 15 ? 68 : sizeInches >= 12 ? 56 : 46;

              return (
                <m.button
                  key={pot.uid}
                  type="button"
                  onPointerDown={() => setDraggingUid(pot.uid)}
                  onClick={() => handlePotClick(pot.uid)}
                  initial={false}
                  animate={{
                    left: `${pot.xPct}%`,
                    top: `${pot.yPct}%`,
                    scale: isSelected ? 1.1 : 1,
                  }}
                  transition={
                    shouldReduceMotion || draggingUid === pot.uid
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 360, damping: 28 }
                  }
                  style={{
                    width: `${diameter}px`,
                    height: `${diameter}px`,
                    x: '-50%',
                    y: '-50%',
                  }}
                  title={`${plant?.name.en || pot.plantId} (${sizeInches}") — drag or tap two pots to swap`}
                  className={`absolute rounded-full border-2 flex items-center justify-center shadow-md cursor-grab active:cursor-grabbing bg-surface ${
                    isSelected
                      ? 'border-primary ring-4 ring-primary/25 z-20'
                      : inShadeWarning
                        ? 'border-status-warning ring-2 ring-status-warning/35 z-10'
                        : 'border-surface hover:border-primary/60 z-10'
                  }`}
                >
                  <PlantVisualThumb
                    plantId={pot.plantId}
                    plantName={plant?.name.en || pot.plantId}
                    className="w-full h-full"
                    roundedClass="rounded-full"
                  />
                  {/* Size + Status Pill */}
                  <span
                    className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.2 rounded-full font-mono text-[9.5px] font-bold shadow-sm border ${
                      inShadeWarning
                        ? 'bg-status-warning text-white border-status-warning'
                        : 'bg-surface text-text-primary border-border'
                    }`}
                  >
                    {sizeInches}&quot;
                  </span>
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded bg-surface/95 border border-border font-label text-[10px] text-text-primary whitespace-nowrap shadow-sm">
                    {plant?.name.en.split('/')[0].trim() || pot.plantId}
                  </span>
                </m.button>
              );
            })}
          </div>

          {/* Selected Pot Inspector OR Quick Hint */}
          <div className="rounded-xl bg-surface border border-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
            {selectedPot && selectedPlant ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <MaterialIcon name="swap_horiz" size={16} className="text-primary shrink-0" />
                  <span className="font-label text-text-primary truncate">
                    {selectedPlant.name.en} ({selectedContainer?.size_inches ?? 12}&quot;)
                  </span>
                  <span className="font-body text-text-muted hidden sm:inline">
                    · Tap another pot to swap positions
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUid(null)}
                  className="font-label text-[12px] text-primary hover:underline"
                >
                  Clear selection
                </button>
              </>
            ) : (
              <span className="font-body text-text-muted">
                Drag any pot freely, or tap two pots to swap positions.
              </span>
            )}
          </div>
        </div>

        {/* Slim Architectural Telemetry Rail (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20 flex flex-col gap-3">
          <div className="rounded-2xl bg-surface border border-border p-4 flex flex-col gap-4 shadow-sm">
            {/* Sun Exposure Score */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-border">
              <div>
                <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                  Sun Exposure Match
                </span>
                <div className="font-display text-[24px] leading-tight text-text-primary tabular-nums mt-0.5">
                  {metrics.sunScorePct}% optimal
                </div>
                <span className="font-body text-[12px] text-text-muted">
                  ~{metrics.avgSunHours} hrs avg sun/day
                </span>
              </div>
              <ProgressRing percent={metrics.sunScorePct} size={50}>
                <span className="font-mono text-[11px] font-bold text-text-primary tabular-nums">
                  {metrics.sunScorePct}%
                </span>
              </ProgressRing>
            </div>

            {/* Slab Load Telemetry */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                  Slab Load
                </span>
                <span className={`px-2 py-0.5 rounded-full font-label text-[11px] ${loadStatus.tone}`}>
                  {loadStatus.label}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-raised/60 border border-border p-2.5">
                  <dt className="font-body text-[11px] text-text-muted">Total wet weight</dt>
                  <dd className="font-mono text-[16px] font-bold text-text-primary tabular-nums mt-0.5">
                    <AnimatedNumber value={metrics.wetKg} format={(n) => `${n} kg`} />
                  </dd>
                </div>
                <div className="rounded-xl bg-raised/60 border border-border p-2.5">
                  <dt className="font-body text-[11px] text-text-muted">Terrace avg</dt>
                  <dd className="font-mono text-[16px] font-bold text-text-primary tabular-nums mt-0.5">
                    {metrics.avgOverTerrace} <span className="text-[11px] font-normal">kg/ft²</span>
                  </dd>
                </div>
              </dl>

              <p className="font-body text-[11.5px] text-text-muted leading-snug">
                Under-pot pressure: <strong className="font-mono text-text-primary">{metrics.loadUnderPots} kg/ft²</strong>. Keep 15&quot;+ bags along parapet beams on 2-inch brick risers.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-1">
              {metrics.shadedFullSun.length > 0 && (
                <BorderTrailAccent>
                  <button
                    type="button"
                    onClick={handleResetLayout}
                    className="w-full min-h-[40px] px-4 py-2 rounded-full bg-primary text-white font-label text-[13px] inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity"
                  >
                    <MaterialIcon name="auto_fix_high" size={16} />
                    <span>Move {metrics.shadedFullSun.length} sun-loving pots to sun</span>
                  </button>
                </BorderTrailAccent>
              )}

              <button
                type="button"
                onClick={handleResetLayout}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-full bg-raised border border-border hover:border-primary font-label text-[12.5px] text-text-primary inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <MaterialIcon name="restart_alt" size={15} />
                <span>Auto-arrange for {cfg.label}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
