import { PlantCatalogItem, PlantId } from '../types/garden';

export const PLANT_CATALOG: PlantCatalogItem[] = [
  {
    id: 'tomato',
    sun: 'full-sun',
    bagSize: '12×12',
    bagStyle: 'hdpe',
    tags: ['full-sun', 'tough', 'small-bags'],
    soilKgPerPot: 12,
    bagCostInr: 140,
  },
  {
    id: 'coriander',
    sun: 'partial-shade',
    bagSize: '12×6',
    bagStyle: 'wide',
    tags: ['partial-shade', 'tough', 'small-bags'],
    soilKgPerPot: 9,
    bagCostInr: 120,
  },
  {
    id: 'chilli',
    sun: 'full-sun',
    bagSize: '12×12',
    bagStyle: 'hdpe',
    tags: ['full-sun', 'tough', 'small-bags'],
    soilKgPerPot: 12,
    bagCostInr: 140,
  },
  {
    id: 'spinach',
    sun: 'partial-shade',
    bagSize: '12×6',
    bagStyle: 'wide',
    tags: ['partial-shade', 'tough', 'small-bags'],
    soilKgPerPot: 9,
    bagCostInr: 120,
  },
  {
    id: 'mint',
    sun: 'partial-shade',
    bagSize: '12×6',
    bagStyle: 'wide',
    tags: ['partial-shade', 'tough', 'small-bags'],
    soilKgPerPot: 9,
    bagCostInr: 120,
  },
  {
    id: 'brinjal',
    sun: 'full-sun',
    bagSize: '15×15',
    bagStyle: 'hdpe',
    tags: ['full-sun', 'tough'],
    soilKgPerPot: 18,
    bagCostInr: 180,
  },
];

export const DEFAULT_SELECTED_PLANTS: Record<PlantId, number> = {
  tomato: 1,
  coriander: 1,
  chilli: 1,
  spinach: 0,
  mint: 0,
  brinjal: 0,
};

