import { ApiContainer, ApiPlant } from '../types/garden';

export type CellZone = 'full_sun' | 'partial_sun' | 'shade' | 'drain' | 'walkway';

export interface GridPlacement {
  plantId: string;
  containerId: string;
}

export interface GridCell {
  row: number;
  col: number;
  zone: CellZone;
  bag: GridPlacement | null;
}

export interface SpatialEvaluation {
  placedCount: number;
  wetWeightKg: number;
  areaSqft: number;
  loadKgPerSqft: number;
  safetyLevel: 'light' | 'moderate' | 'heavy';
  sunMismatches: string[];
  drainWarnings: string[];
  companionPairs: string[];
}

export const CELL_SIZE_FT = 1.5;
export const CELL_AREA_SQFT = CELL_SIZE_FT * CELL_SIZE_FT; // 2.25 sq.ft.

export function createInitialGrid(rows: number, cols: number): GridCell[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      let zone: CellZone = 'full_sun';
      if (r === 0) zone = 'partial_sun'; // parapet wall shadow edge
      if (r === rows - 1 && c === cols - 1) zone = 'drain';
      return { row: r, col: c, zone, bag: null };
    })
  );
}

export function evaluateGrid(
  grid: GridCell[][],
  plantsById: Record<string, ApiPlant>,
  containersById: Record<string, ApiContainer>
): SpatialEvaluation {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const areaSqft = Number((rows * cols * CELL_AREA_SQFT).toFixed(1));

  let placedCount = 0;
  let wetWeightKg = 0;
  const sunMismatches: string[] = [];
  const drainWarnings: string[] = [];
  const companionSet = new Set<string>();

  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = grid[r][c];
      if (!cell.bag) continue;

      placedCount += 1;
      const plant = plantsById[cell.bag.plantId];
      const container = containersById[cell.bag.containerId];
      const liters = container?.volume_liters ?? 18;
      // Wet 40-30-30 soil mix ~ 1.35 kg/L saturated
      wetWeightKg += liters * 1.35;

      const label = plant?.name.en || cell.bag.plantId;
      if (cell.zone === 'drain') {
        drainWarnings.push(`${label} at (${r + 1},${c + 1}) is blocking the terrace drain.`);
      } else if (cell.zone === 'walkway') {
        drainWarnings.push(`${label} at (${r + 1},${c + 1}) is placed on a walkway.`);
      }

      if (plant?.sun === 'full' && (cell.zone === 'shade' || cell.zone === 'partial_sun')) {
        sunMismatches.push(
          `${label} at (${r + 1},${c + 1}) needs 6+ hrs full sun, currently in ${cell.zone.replace('_', ' ')}.`
        );
      }

      if (plant?.companions?.length) {
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const neighborBag = grid[nr][nc].bag;
          if (!neighborBag || neighborBag.plantId === cell.bag.plantId) continue;
          const neighborPlant = plantsById[neighborBag.plantId];
          if (!neighborPlant) continue;
          const neighborName = neighborPlant.name.en.toLowerCase();
          const isCompanion = plant.companions.some((comp) =>
            neighborName.includes(comp.toLowerCase()) || comp.toLowerCase().includes(neighborName)
          );
          if (isCompanion) {
            const pair = [plant.name.en, neighborPlant.name.en].sort().join(' + ');
            companionSet.add(pair);
          }
        }
      }
    }
  }

  wetWeightKg = Number(wetWeightKg.toFixed(1));
  const loadKgPerSqft = areaSqft > 0 ? Number((wetWeightKg / areaSqft).toFixed(1)) : 0;
  const safetyLevel: 'light' | 'moderate' | 'heavy' =
    loadKgPerSqft < 8 ? 'light' : loadKgPerSqft < 15 ? 'moderate' : 'heavy';

  return {
    placedCount,
    wetWeightKg,
    areaSqft,
    loadKgPerSqft,
    safetyLevel,
    sunMismatches,
    drainWarnings,
    companionPairs: Array.from(companionSet),
  };
}

export function autoPlaceBags(
  grid: GridCell[][],
  bags: GridPlacement[],
  plantsById: Record<string, ApiPlant>
): GridCell[][] {
  const next = grid.map((row) => row.map((cell) => ({ ...cell, bag: null as GridPlacement | null })));
  const availableCells: GridCell[] = [];
  for (const row of next) {
    for (const cell of row) {
      if (cell.zone !== 'drain' && cell.zone !== 'walkway') {
        availableCells.push(cell);
      }
    }
  }

  // Sort full_sun plants first, and full_sun cells first
  const sortedBags = [...bags].sort((a, b) => {
    const sa = plantsById[a.plantId]?.sun === 'full' ? 0 : 1;
    const sb = plantsById[b.plantId]?.sun === 'full' ? 0 : 1;
    return sa - sb;
  });

  const zoneRank: Record<CellZone, number> = {
    full_sun: 0,
    partial_sun: 1,
    shade: 2,
    walkway: 3,
    drain: 4,
  };
  availableCells.sort((a, b) => zoneRank[a.zone] - zoneRank[b.zone]);

  sortedBags.forEach((bag, idx) => {
    const target = availableCells[idx];
    if (target) {
      next[target.row][target.col].bag = bag;
    }
  });

  return next;
}
