import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { ApiContainer, ApiPlant } from '../types/garden';
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { DotPattern } from './motion';
import { PlantVisualThumb } from './PlantVisualThumb';
import { SegmentedControl } from './ui';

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
    return [];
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
  const {
    catalog,
    containers,
    selectedEntries,
    potOverrides,
    planResult,
    terraceLayout,
    setTerraceLayout,
    changePotSize,
    changeQuantity,
  } = usePlanner();
  const shouldReduceMotion = useReducedMotion();

  const [terraceSize, setTerraceSize] = useState<TerraceSize>(terraceLayout.size || 'medium');
  const [shadeEdge, setShadeEdge] = useState<ShadeEdge>(terraceLayout.shade_edge || 'top');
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

  useEffect(() => {
    if (selectedEntries.length === 0 || pots.length === 0) return;
    setTerraceLayout({
      size: terraceSize,
      shade_edge: shadeEdge,
      placements: pots.map((p) => ({
        plant_id: p.plantId,
        container_id: p.containerId,
        sunlight_band: isSpotInShade(p.xPct, p.yPct, shadeEdge, 'morning') ? 'partial' : 'full',
        x_pct: Math.round(p.xPct * 10) / 10,
        y_pct: Math.round(p.yPct * 10) / 10,
      })),
    });
  }, [pots, terraceSize, shadeEdge, selectedEntries.length, setTerraceLayout]);

  const metrics = useMemo(() => {
    let wetKg = 0;
    let potFootprintSqft = 0;
    let fullSunCount = 0;
    const shadedFullSun: PlacedPot[] = [];

    for (const pot of pots) {
      const container = containersById[pot.containerId];
      const liters = container?.volume_liters ?? 18;
      const sizeIn = container?.size_inches ?? 12;
      wetKg += liters * 1.07 + 0.25;
      potFootprintSqft += (sizeIn / 12) ** 2;

      const plant = plantsById[pot.plantId];
      if (plant?.sun === 'full') {
        fullSunCount += 1;
        if (isSpotInShade(pot.xPct, pot.yPct, shadeEdge, sunTime)) {
          shadedFullSun.push(pot);
        }
      }
    }

    const resolvedWetKg =
      pots.length > 0 && planResult?.wet_weight_kg !== undefined
        ? planResult.wet_weight_kg
        : Math.round(wetKg * 10) / 10;

    const areaSqft = SIZE_CONFIG[terraceSize].areaSqft;
    const loadUnderPots = potFootprintSqft > 0 ? Number((resolvedWetKg / potFootprintSqft).toFixed(1)) : 0;
    const avgOverTerrace = Number((resolvedWetKg / areaSqft).toFixed(1));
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
      wetKg: Math.round(resolvedWetKg * 10) / 10,
      loadUnderPots,
      avgOverTerrace,
      avgSunHours,
      sunScorePct,
      areaSqft,
      shadedFullSun,
    };
  }, [pots, containersById, plantsById, planResult?.wet_weight_kg, shadeEdge, sunTime, terraceSize]);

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

  const selectedPotIdx = selectedUid ? pots.findIndex((p) => p.uid === selectedUid) : -1;
  const selectedContainerWeightKg = selectedContainer
    ? Math.round((selectedContainer.volume_liters ?? 18) * 1.07 + 0.25)
    : 20;
  const selectedInShade =
    selectedPot && selectedPlant
      ? selectedPlant.sun === 'full' &&
        isSpotInShade(selectedPot.xPct, selectedPot.yPct, shadeEdge, sunTime)
      : false;

  const stepHotspot = (delta: number) => {
    if (pots.length === 0) return;
    const base = selectedPotIdx >= 0 ? selectedPotIdx : 0;
    const nextIdx = (base + delta + pots.length) % pots.length;
    setSelectedUid(pots[nextIdx].uid);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Clean 2-Row Canvas Toolbar: Row 1 = Size + Shade | Row 2 = Telemetry + Sun Time + Reset */}
      <div className="flex flex-col gap-2 pb-2.5 border-b border-border">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            ariaLabel="Terrace size"
            value={terraceSize}
            onChange={setTerraceSize}
            options={(Object.keys(SIZE_CONFIG) as TerraceSize[]).map((sz) => ({
              id: sz,
              label: `${SIZE_CONFIG[sz].label} · ${SIZE_CONFIG[sz].dims}`,
            }))}
          />

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-raised border border-border">
            {SHADE_OPTIONS.map((opt) => {
              const isSelected = shadeEdge === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setShadeEdge(opt.id)}
                  className={`relative h-8 px-3 rounded-full font-label text-[12px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'text-on-secondary font-semibold'
                      : 'text-text-muted hover:text-text-primary'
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
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <MaterialIcon name={opt.icon} size={14} />
                    <span>{opt.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Telemetry Strip + Sun Time + Right-Aligned Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-3 text-[12px]">
            <span className="font-mono font-bold text-secondary tabular-nums">
              {metrics.sunScorePct}% sun fit
            </span>
            <span className="text-border" aria-hidden="true">·</span>
            <span className="font-mono font-bold text-text-primary tabular-nums">
              ~<AnimatedNumber value={metrics.wetKg} /> kg wet
            </span>
            <span className="text-border" aria-hidden="true">·</span>
            <span className={`font-label font-semibold ${loadStatus.tone}`}>
              {loadStatus.label}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {shadeEdge !== 'open' && (
              <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-raised border border-border">
                {SUN_TIMES.map((st) => {
                  const isActiveTime = sunTime === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setSunTime(st.id)}
                      className={`relative h-7 px-2.5 rounded-full font-mono text-[11px] transition-colors ${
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
                          className="absolute inset-0 rounded-full bg-surface border border-border"
                        />
                      )}
                      <span className="relative z-10">{st.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {metrics.shadedFullSun.length > 0 ? (
              <button
                type="button"
                onClick={handleResetLayout}
                className="h-8 px-3 rounded-full bg-primary text-on-primary font-label text-[11.5px] font-semibold inline-flex items-center gap-1 hover:bg-primary-hover transition-colors"
              >
                <MaterialIcon name="auto_fix_high" size={14} />
                <span>Fix {metrics.shadedFullSun.length} shaded</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetLayout}
                className="h-8 px-3 rounded-full bg-raised border border-border hover:border-primary font-label text-[11.5px] font-medium text-text-primary inline-flex items-center gap-1 transition-colors"
              >
                <MaterialIcon name="restart_alt" size={14} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Full-Width Interactive Blueprint Canvas + Osmo-Style Docked Hotspot Modal */}
      <div className="relative">
        <div
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDraggingUid(null)}
          onPointerLeave={() => setDraggingUid(null)}
          className="relative w-full h-[420px] sm:h-[490px] rounded-2xl border border-border overflow-hidden select-none touch-none bg-surface"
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

          {/* Dimension Ruler Badge */}
          <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-full bg-bg/95 backdrop-blur-sm border border-border shadow-soft font-mono text-[10.5px] text-text-primary">
            {cfg.widthFt} ft × {cfg.depthFt} ft · {cfg.areaSqft} sq ft · {metrics.avgOverTerrace} kg/ft²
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
              <span className="px-2.5 py-0.5 rounded-full bg-bg/95 backdrop-blur-sm border border-border shadow-soft font-mono text-[10.5px] font-medium text-secondary">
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
              <span className="px-2.5 py-0.5 rounded-full bg-bg/95 backdrop-blur-sm border border-border shadow-soft font-mono text-[10.5px] font-medium text-secondary -rotate-90 whitespace-nowrap">
                West Shade
              </span>
            </m.div>
          )}

          {/* Drain Corner Zone */}
          <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-bg/95 backdrop-blur-sm border border-border shadow-soft font-mono text-[10.5px] text-text-primary inline-flex items-center gap-1.5">
            <MaterialIcon name="water_drop" size={13} className="text-secondary" />
            <span>Drain corner · keep clear</span>
          </div>

          {/* Empty Canvas Prompt */}
          {pots.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <div className="rounded-2xl bg-bg/95 backdrop-blur-sm border border-border shadow-medium px-6 py-5 max-w-sm">
                <p className="font-title text-[15px] font-bold text-text-primary">
                  Your terrace canvas is empty
                </p>
                <p className="font-body text-[12.5px] text-text-muted mt-1">
                  Search crops above, pick a preset, or click Custom Pick to start placing pots.
                </p>
              </div>
            </div>
          )}

          {/* Placed Pots (Osmo-Style Interactive Hotspot Pins) */}
          {pots.map((pot) => {
            const plant = plantsById[pot.plantId];
            const isSelected = selectedUid === pot.uid;
            const inShade = isSpotInShade(pot.xPct, pot.yPct, shadeEdge, sunTime);
            const inShadeWarning = plant?.sun === 'full' && inShade;
            const sizeInches = containersById[pot.containerId]?.size_inches ?? 12;
            const diameter = sizeInches >= 15 ? 58 : sizeInches >= 12 ? 48 : 40;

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
                  scale: isSelected ? 1.12 : 1,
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
                title={`${plant?.name.en || pot.plantId} (${sizeInches}") — click to inspect or drag`}
                className={`touch-none absolute rounded-full border-2 flex items-center justify-center cursor-grab active:cursor-grabbing bg-bg ${
                  isSelected
                    ? 'border-primary ring-[6px] ring-primary/25 z-20'
                    : inShadeWarning
                      ? 'border-status-warning ring-4 ring-status-warning/25 z-10'
                      : 'border-surface ring-4 ring-black/5 hover:border-primary/70 z-10'
                }`}
              >
                <PlantVisualThumb
                  plantId={pot.plantId}
                  plantName={plant?.name.en || pot.plantId}
                  className="w-full h-full"
                  roundedClass="rounded-full"
                />
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded-full bg-surface border border-border font-label text-[10px] text-text-primary whitespace-nowrap">
                  {plant?.name.en.split('/')[0].trim() || pot.plantId}
                </span>
              </m.button>
            );
          })}

          {/* Osmo Product Hotspot Modal: Docked Right Inside Diagram (Desktop) */}
          <AnimatePresence>
            {selectedPot && selectedPlant && (
              <m.aside
                key={selectedPot.uid}
                initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, x: 24 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                aria-label="Selected pot details"
                className="hidden md:flex absolute top-4 right-4 bottom-4 w-[280px] z-30 rounded-[18px] bg-bg border border-border p-4 flex-col justify-between shadow-lg"
              >
                <div className="flex flex-col gap-3">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-raised">
                    {PLANT_VISUALS[selectedPot.plantId]?.photoUrl ? (
                      <img
                        src={PLANT_VISUALS[selectedPot.plantId].photoUrl}
                        alt={selectedPlant.name.en}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PlantVisualThumb
                          plantId={selectedPot.plantId}
                          plantName={selectedPlant.name.en}
                          className="w-12 h-12"
                        />
                      </div>
                    )}
                    <button
                      type="button"
                      aria-label="Close pot inspector"
                      onClick={() => setSelectedUid(null)}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface text-text-primary border border-border inline-flex items-center justify-center hover:border-primary transition-colors"
                    >
                      <MaterialIcon name="close" size={15} />
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-headline text-[19px] font-bold text-text-primary leading-tight">
                        {selectedPlant.name.en}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-surface border border-border font-mono text-[10.5px] font-bold text-text-primary">
                        {selectedContainer?.size_inches ?? 12}&quot;
                      </span>
                    </div>
                    <p className="font-body text-[12.5px] text-text-muted mt-1.5 leading-snug">
                      {selectedInShade
                        ? 'Currently in wall shade. Drag this pot into the sunlit area for stronger fruiting.'
                        : `Well-placed in sun. ~${selectedContainerWeightKg} kg wet weight — keep on 2-inch brick risers.`}
                    </p>
                  </div>

                  {selectedEntries.length > 0 && containers.length > 0 && (
                    <div className="flex flex-col gap-1.5 pt-2 border-t border-border">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
                          Grow bag size
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            changeQuantity(selectedPot.plantId, -1);
                            setSelectedUid(null);
                          }}
                          className="font-label text-[11px] font-semibold text-status-error hover:underline"
                        >
                          Remove 1
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {containers.slice(0, 4).map((c) => {
                          const active = selectedPot.containerId === c.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => changePotSize(selectedPot.plantId, c.id)}
                              className={`px-2 py-1 rounded-md font-mono text-[11px] border transition-colors ${
                                active
                                  ? 'bg-primary text-on-primary border-primary font-bold'
                                  : 'bg-surface text-text-primary border-border hover:border-primary/60'
                              }`}
                            >
                              {c.size_inches}&quot;
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Sequential Stepper (← ••• →) */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                  <button
                    type="button"
                    aria-label="Previous pot"
                    onClick={() => stepHotspot(-1)}
                    className="w-8 h-8 rounded-full bg-surface border border-border hover:border-primary text-text-primary inline-flex items-center justify-center transition-colors"
                  >
                    <MaterialIcon name="arrow_back" size={15} />
                  </button>
                  <span className="font-mono text-[11px] text-text-muted tabular-nums">
                    {selectedPotIdx + 1} / {pots.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next pot"
                    onClick={() => stepHotspot(1)}
                    className="w-8 h-8 rounded-full bg-text-primary text-bg inline-flex items-center justify-center hover:opacity-90 transition-opacity"
                  >
                    <MaterialIcon name="arrow_forward" size={15} />
                  </button>
                </div>
              </m.aside>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Inspector / Hint Strip (Full Parity with Desktop) */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[12px] text-text-muted px-1">
          {selectedPot && selectedPlant ? (
            <div className="md:hidden w-full rounded-2xl bg-raised border border-border p-3.5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-label text-[14px] font-bold text-text-primary truncate">
                    {selectedPlant.name.en} ({selectedContainer?.size_inches ?? 12}&quot; · ~{selectedContainerWeightKg} kg)
                  </div>
                  <div className="font-body text-[12px] text-text-muted mt-0.5">
                    {selectedInShade
                      ? 'In wall shade — drag to sun'
                      : 'Good sun spot · tap another pot to swap'}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close pot inspector"
                  onClick={() => setSelectedUid(null)}
                  className="w-7 h-7 rounded-full bg-bg border border-border text-text-primary inline-flex items-center justify-center shrink-0"
                >
                  <MaterialIcon name="close" size={14} />
                </button>
              </div>

              {selectedEntries.length > 0 && containers.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {containers.slice(0, 4).map((c) => {
                      const active = selectedPot.containerId === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => changePotSize(selectedPot.plantId, c.id)}
                          className={`px-2.5 py-1 rounded-md font-mono text-[11px] border transition-colors ${
                            active
                              ? 'bg-primary text-on-primary border-primary font-bold'
                              : 'bg-bg text-text-primary border-border'
                          }`}
                        >
                          {c.size_inches}&quot;
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      changeQuantity(selectedPot.plantId, -1);
                      setSelectedUid(null);
                    }}
                    className="font-label text-[11.5px] font-semibold text-status-error hover:underline"
                  >
                    Remove 1
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  aria-label="Previous pot"
                  onClick={() => stepHotspot(-1)}
                  className="w-8 h-8 rounded-full bg-bg border border-border text-text-primary inline-flex items-center justify-center"
                >
                  <MaterialIcon name="arrow_back" size={15} />
                </button>
                <span className="font-mono text-[11px] text-text-muted tabular-nums">
                  {selectedPotIdx + 1} / {pots.length}
                </span>
                <button
                  type="button"
                  aria-label="Next pot"
                  onClick={() => stepHotspot(1)}
                  className="w-8 h-8 rounded-full bg-text-primary text-bg inline-flex items-center justify-center"
                >
                  <MaterialIcon name="arrow_forward" size={15} />
                </button>
              </div>
            </div>
          ) : (
            <span>Drag any pot freely, or click a pot pin to inspect its sun &amp; weight.</span>
          )}
        </div>
      </div>
    </div>
  );
}
