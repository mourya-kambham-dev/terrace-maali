export type AppPage = 'login' | 'setup' | 'picker' | 'result';

export type StartMode = 'scratch' | 'existing';

export type BudgetTier = 'starter' | 'balanced' | 'full';

export type SunType = 'full-sun' | 'partial-shade';

export type PlantFilter = 'all' | 'full-sun' | 'partial-shade' | 'tough' | 'small-bags';

export type PlantId = 'tomato' | 'coriander' | 'chilli' | 'spinach' | 'mint' | 'brinjal';

export interface PlantCatalogItem {
  id: PlantId;
  sun: SunType;
  bagSize: '12×12' | '12×6' | '15×9' | '15×15';
  bagStyle: 'hdpe' | 'wide';
  tags: PlantFilter[];
  soilKgPerPot: number;
  bagCostInr: number;
}

export interface SelectedPlantsMap {
  tomato: number;
  coriander: number;
  chilli: number;
  spinach: number;
  mint: number;
  brinjal: number;
}

export interface GardenState {
  startMode: StartMode;
  budgetTier: BudgetTier;
  selectedPlants: Record<PlantId, number>;
}

