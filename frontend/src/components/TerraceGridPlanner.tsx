import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlanner } from '../context/PlannerContext';
import { ApiContainer, ApiPlant } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';
import { Badge, Card, HeroCard, SegmentedControl, StatTile } from './ui';

type ShadeEdge = 'open' | 'top' | 'left';
type TerraceSize = 'balcony' | 'medium' | 'terrace';

interface PlacedPot {
  uid: string;
  plantId: string;
  containerId: string;
  xPct: number;
  yPct: number;
}

const SIZE_CONFIG: Record<
  TerraceSize,
  { label: string; dims: string; areaSqft: number; cols: number; rows: number }
> = {
  balcony: { label: 'Balcony', dims: '9 × 6 ft', areaSqft: 54, cols: 4, rows: 3 },
  medium: { label: 'Medium Terrace', dims: '12 × 8 ft', areaSqft: 96, cols: 5, rows: 3 },
  terrace: { label: 'Full Terrace', dims: '15 × 10 ft', areaSqft: 150, cols: 6, rows: 4 },
};

const SHADE_OPTIONS: { id: ShadeEdge; label: string; icon: string }[] = [
  { id: 'open', label: 'Open Sun', icon: 'wb_sunny' },
  { id: 'top', label: 'Top Wall Shade', icon: 'vertical_align_top' },
  { id: 'left', label: 'Left Wall Shade', icon: 'align_horizontal_left' },
];

function isSpotInShade(xPct: number, yPct: number, shadeEdge: ShadeEdge): boolean {
  if (shadeEdge === 'top') return yPct < 36;
  if (shadeEdge === 'left') return xPct < 32;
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

  // Fallback sample pots only when nothing is selected
  if (pots.length === 0) {
    pots.push(
      { uid: 'demo-tomato', plantId: 'tomato', containerId: '12x12', needsFull: true, sizeInches: 12 },
      { uid: 'demo-chilli', plantId: 'chilli', containerId: '12x12', needsFull: true, sizeInches: 12 },
      { uid: 'demo-coriander', plantId: 'coriander', containerId: '9x9', needsFull: false, sizeInches: 9 },
      { uid: 'demo-mint', plantId: 'mint', containerId: '9x9', needsFull: false, sizeInches: 9 }
    );
  }

  // Generate balanced 2D slots across all rows & columns (avoiding bottom-right drain corner)
  const slots: { r: number; c: number; xPct: number; yPct: number; shady: boolean; nearParapet: boolean }[] = [];
  for (let r = 0; r < cfg.rows; r++) {
    for (let c = 0; c < cfg.cols; c++) {
      if (r === cfg.rows - 1 && c === cfg.cols - 1) continue;
      const xPct = Math.round(((c + 0.5) / cfg.cols) * 84 + 8);
      const yPct = Math.round(((r + 0.5) / cfg.rows) * 76 + 12);
      slots.push({
        r,
        c,
        xPct,
        yPct,
        shady: isSpotInShade(xPct, yPct, shadeEdge),
        nearParapet: r === 0 || c === 0,
      });
    }
  }

  // Spread across rows cleanly: sunny slots first, then distribute across rows so pots don't pile in 1 row
  const sunnySlots = slots.filter((s) => !s.shady);
  const shadySlots = slots.filter((s) => s.shady);

  // Interleave rows in sunnySlots so 3-4 pots still spread across the terrace rather than 1 row
  const spreadSunny: typeof slots = [];
  const maxCols = cfg.cols;
  for (let c = 0; c < maxCols; c++) {
    for (let r = 0; r < cfg.rows; r++) {
      const match = sunnySlots.find((s) => s.r === r && s.c === c);
      if (match) spreadSunny.push(match);
    }
  }

  const orderedSlots = [...spreadSunny, ...shadySlots];
  // Sort full-sun and heavier bags first so they claim sunny / parapet-adjacent slots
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

  const [terraceSize, setTerraceSize] = useState<TerraceSize>('medium');
  const [shadeEdge, setShadeEdge] = useState<ShadeEdge>('top');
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
    const shadedFullSun: PlacedPot[] = [];

    for (const pot of pots) {
      const container = containersById[pot.containerId];
      const liters = container?.volume_liters ?? 18;
      const sizeIn = container?.size_inches ?? 12;
      wetKg += liters * 1.35;
      potFootprintSqft += (sizeIn / 12) ** 2;

      const plant = plantsById[pot.plantId];
      if (plant?.sun === 'full' && isSpotInShade(pot.xPct, pot.yPct, shadeEdge)) {
        shadedFullSun.push(pot);
      }
    }

    const areaSqft = SIZE_CONFIG[terraceSize].areaSqft;
    const loadUnderPots = potFootprintSqft > 0 ? Number((wetKg / potFootprintSqft).toFixed(1)) : 0;
    const avgOverTerrace = Number((wetKg / areaSqft).toFixed(1));
    const avgSunHours =
      pots.length > 0
        ? Number(
            (
              pots.reduce(
                (sum, p) => sum + (isSpotInShade(p.xPct, p.yPct, shadeEdge) ? 3.5 : 6.5),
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
      areaSqft,
      shadedFullSun,
    };
  }, [pots, containersById, plantsById, shadeEdge, terraceSize]);

  const handlePotClick = (uid: string) => {
    if (!selectedUid) {
      setSelectedUid(uid);
      return;
    }
    if (selectedUid === uid) {
      setSelectedUid(null);
      return;
    }
    // Swap positions between selectedUid and uid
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

  const handleFixShade = () => {
    setPots(
      buildAutoLayout(selectedEntries, plantsById, containersById, potOverrides, shadeEdge, terraceSize)
    );
    setSelectedUid(null);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Compact Helper Header */}
      <div className="warm-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-title-lg text-text-primary">
              Arrange Your Terrace
            </h2>
            {selectedEntries.length === 0 && (
              <span className="px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px]">
                Sample
              </span>
            )}
          </div>
          <p className="font-body text-[13px] text-text-muted">
            {selectedEntries.length > 0
              ? 'Your selected pots are arranged across sun & parapet zones. Tap any two pots to swap.'
              : 'Sample layout shown — pick plants in Plan & Mix to arrange your own pots.'}
          </p>
        </div>

        <SegmentedControl
          ariaLabel="Terrace size"
          value={terraceSize}
          onChange={setTerraceSize}
          options={(Object.keys(SIZE_CONFIG) as TerraceSize[]).map((sz) => ({
            id: sz,
            label: `${SIZE_CONFIG[sz].label} (${SIZE_CONFIG[sz].dims})`,
          }))}
        />
      </div>

      {/* Main Architectural Canvas + Helper Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
        <div className="warm-card-tinted rounded-3xl p-4 sm:p-5 flex flex-col gap-3">
          {/* Top Bar: Shade Edge Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-label text-[11.5px] uppercase tracking-wide text-text-muted mr-1">
                Where is wall shade?
              </span>
              {SHADE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setShadeEdge(opt.id)}
                  className={`px-3 py-1 rounded-full border font-label text-[12px] inline-flex items-center gap-1.5 transition-colors ${
                    shadeEdge === opt.id
                      ? 'bg-secondary text-on-secondary border-secondary'
                      : 'bg-surface border-border text-text-primary hover:border-selected-border'
                  }`}
                >
                  <MaterialIcon name={opt.icon} size={14} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {metrics.shadedFullSun.length > 0 && (
              <button
                type="button"
                onClick={handleFixShade}
                className="px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-primary-hover shadow-sm"
              >
                <MaterialIcon name="auto_fix_high" size={14} />
                <span>Move {metrics.shadedFullSun.length} to Sun</span>
              </button>
            )}
          </div>

          {/* Interactive Terracotta Floorplan */}
          <div
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingUid(null)}
            onPointerLeave={() => setDraggingUid(null)}
            className="relative w-full h-[360px] sm:h-[410px] rounded-2xl border border-border overflow-hidden select-none shadow-inner touch-none"
            style={{
              backgroundColor: 'var(--color-bg)',
              backgroundImage:
                'linear-gradient(to right, rgba(174, 55, 33, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(174, 55, 33, 0.06) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          >
            {/* Dynamic Shade Overlay */}
            {shadeEdge === 'top' && (
              <div
                className="absolute inset-x-0 top-0 h-[36%] pointer-events-none border-b border-dashed border-secondary/50 flex items-start justify-center pt-2.5"
                style={{ background: 'linear-gradient(180deg, rgba(19,69,64,0.20) 0%, rgba(19,69,64,0.03) 100%)' }}
              >
                <span className="px-3 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[11px] shadow-sm">
                  Parapet Shade Zone (3–4 hrs sun)
                </span>
              </div>
            )}
            {shadeEdge === 'left' && (
              <div
                className="absolute inset-y-0 left-0 w-[32%] pointer-events-none border-r border-dashed border-secondary/50 flex items-center justify-center"
                style={{ background: 'linear-gradient(90deg, rgba(19,69,64,0.20) 0%, rgba(19,69,64,0.03) 100%)' }}
              >
                <span className="px-3 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[11px] shadow-sm -rotate-90 whitespace-nowrap">
                  Wall Shade Zone
                </span>
              </div>
            )}

            {/* Drain Corner Marker */}
            <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-surface/95 border border-border font-label text-[11px] text-text-muted inline-flex items-center gap-1.5 pointer-events-none shadow-sm">
              <MaterialIcon name="water_drop" size={13} className="text-accent-text" />
              <span>Terrace Drain</span>
            </div>

            {/* Placed Pots */}
            {pots.map((pot) => {
              const plant = plantsById[pot.plantId];
              const isSelected = selectedUid === pot.uid;
              const inShadeWarning =
                plant?.sun === 'full' && isSpotInShade(pot.xPct, pot.yPct, shadeEdge);
              const sizeInches = containersById[pot.containerId]?.size_inches ?? 12;
              const diameter = sizeInches >= 15 ? 70 : sizeInches >= 12 ? 60 : 50;

              return (
                <button
                  key={pot.uid}
                  type="button"
                  onPointerDown={() => setDraggingUid(pot.uid)}
                  onClick={() => handlePotClick(pot.uid)}
                  style={{
                    left: `${pot.xPct}%`,
                    top: `${pot.yPct}%`,
                    width: `${diameter}px`,
                    height: `${diameter}px`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  title={`${plant?.name.en || pot.plantId} (${pot.containerId}) — drag or tap to swap`}
                  className={`absolute rounded-full border-2 transition-shadow flex flex-col items-center justify-center shadow-md cursor-grab active:cursor-grabbing ${
                    isSelected
                      ? 'border-primary ring-4 ring-primary/30 scale-110 z-20'
                      : inShadeWarning
                        ? 'border-status-warning ring-2 ring-status-warning/40 z-10'
                        : 'border-surface hover:scale-105 z-10'
                  } bg-surface`}
                >
                  <PlantVisualThumb
                    plantId={pot.plantId}
                    plantName={plant?.name.en || pot.plantId}
                    className="w-full h-full"
                    roundedClass="rounded-full"
                  />
                  <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-1.5 py-0.2 rounded bg-surface/95 border border-border font-label text-[10px] text-text-primary whitespace-nowrap shadow-sm">
                    {plant?.name.en.split('/')[0].trim() || pot.plantId}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Floorplan Legend */}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11.5px] font-label text-text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-bg border border-border" />
              <span>Sunny Zone</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-badge-shade-bg border border-secondary/40" />
              <span>Teal Shade Zone</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MaterialIcon name="water_drop" size={13} className="text-accent-text" />
              <span>Drain Corner (kept clear)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MaterialIcon name="swap_horiz" size={14} className="text-primary" />
              <span>Tap any 2 pots to swap</span>
            </span>
          </div>
        </div>

        {/* Live Terrace Meters Sidebar using HeroCard + StatTiles */}
        <aside className="flex flex-col gap-3">
          <HeroCard className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[12px] uppercase tracking-wide text-hero-muted">
                Live Terrace Meters
              </span>
              {selectedEntries.length === 0 && <Badge tone="sun">Sample</Badge>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <StatTile onHero label="Total Wet Load" value={`${metrics.wetKg} kg`} />
              <StatTile onHero label="Avg Sun" value={`~${metrics.avgSunHours} hrs`} />
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-label text-hero-muted">Roof-load meter</span>
                <span className="font-mono font-semibold text-hero-numeral tabular-nums">
                  {metrics.avgOverTerrace} / 15 kg/ft²
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="progress-fill h-full w-full rounded-full"
                  style={{
                    backgroundColor:
                      metrics.avgOverTerrace >= 12 ? 'var(--color-status-warning)' : 'var(--color-hero-numeral)',
                    transform: `scaleX(${Math.min(1, metrics.avgOverTerrace / 15)})`,
                  }}
                />
              </div>
            </div>
          </HeroCard>

          <Card tone="surface" className="p-4 flex flex-col gap-2.5">
            <div className="rounded-xl bg-raised border border-border p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-label text-[12px] text-text-muted">Load under pots</span>
                <span className="font-display text-[18px] text-text-primary tabular-nums">
                  {metrics.loadUnderPots} kg/ft²
                </span>
              </div>
              <p className="font-body text-[12px] text-text-muted mt-0.5">
                Weight concentrated directly beneath the bags.
              </p>
            </div>

            <div className="rounded-xl bg-raised border border-border p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-label text-[12px] text-text-muted">Average over terrace</span>
                <span className="font-display text-[18px] text-text-primary tabular-nums">
                  {metrics.avgOverTerrace} kg/ft²
                </span>
              </div>
              <p className="font-body text-[12px] text-text-muted mt-0.5">
                Spread across your {metrics.areaSqft} sq.ft. terrace area.
              </p>
            </div>

            <div className="rounded-xl bg-raised/50 border border-border p-3 text-[13px] font-body text-text-primary">
              {metrics.shadedFullSun.length === 0 ? (
                <span className="inline-flex items-start gap-2">
                  <MaterialIcon name="verified" size={16} className="text-secondary shrink-0 mt-0.5" />
                  <span>All sun-loving plants are in bright spots, and the drain corner is clear.</span>
                </span>
              ) : (
                <span className="inline-flex items-start gap-2">
                  <MaterialIcon name="wb_twilight" size={16} className="text-status-warning shrink-0 mt-0.5" />
                  <span>
                    {metrics.shadedFullSun.length} sun-loving plant(s) are in the shade zone. Tap{' '}
                    <strong>Move to Sun</strong> to fix automatically.
                  </span>
                </span>
              )}
            </div>

            <p className="font-body text-[12px] text-text-muted">
              Guide only, not a structural check. Keep heaviest 15&quot; bags near parapet walls or beams.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
}
