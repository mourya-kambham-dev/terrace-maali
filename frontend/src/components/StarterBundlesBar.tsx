import { PlantId, SunlightBand } from '../types/garden';
import { PlantVisualThumb } from './PlantVisualThumb';

interface StarterBundle {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  plants: Record<PlantId, number>;
  recommendedSun: SunlightBand;
}

const STARTER_BUNDLES: StarterBundle[] = [
  {
    id: 'chutney',
    title: 'Herb & Tea Trio',
    subtitle: 'Coriander · Mint · Holy Basil',
    icon: 'spa',
    plants: { coriander: 1, mint: 1, tulsi: 1 },
    recommendedSun: 'partial',
  },
  {
    id: 'veggies',
    title: 'Easy 3-Pot Veggies',
    subtitle: 'Tomato · Chilli · Spinach',
    icon: 'eco',
    plants: { tomato: 1, chilli: 1, spinach: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'greens',
    title: 'Quick Balcony Greens',
    subtitle: 'Spinach · Fenugreek · Coriander',
    icon: 'grass',
    plants: { spinach: 1, fenugreek: 1, coriander: 1 },
    recommendedSun: 'partial',
  },
];

interface StarterBundlesBarProps {
  selectedPlants: Record<PlantId, number>;
  onApplyBundle: (plants: Record<PlantId, number>, recommendedSun: SunlightBand) => void;
}

function isBundleActive(
  selectedPlants: Record<PlantId, number>,
  bundlePlants: Record<PlantId, number>
): boolean {
  const activeEntries = Object.entries(selectedPlants).filter(([, qty]) => qty > 0);
  const bundleEntries = Object.entries(bundlePlants);
  if (activeEntries.length !== bundleEntries.length) return false;
  return bundleEntries.every(([id, qty]) => selectedPlants[id] === qty);
}

export function StarterBundlesBar({
  selectedPlants,
  onApplyBundle,
}: StarterBundlesBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
          Quick start bundles (1 tap)
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {STARTER_BUNDLES.map((bundle) => {
          const active = isBundleActive(selectedPlants, bundle.plants);
          return (
            <button
              key={bundle.id}
              type="button"
              aria-pressed={active}
              onClick={() => onApplyBundle(bundle.plants, bundle.recommendedSun)}
              className={`text-left rounded-xl p-3 border transition-colors flex items-center gap-2.5 ${
                active
                  ? 'bg-primary text-on-primary border-primary'
                  : 'warm-card hover:border-primary'
              }`}
            >
              <div className="flex items-center -space-x-2 shrink-0">
                {Object.keys(bundle.plants).map((pid) => (
                  <PlantVisualThumb
                    key={pid}
                    plantId={pid}
                    plantName={pid}
                    className="w-7 h-7 ring-2 ring-surface"
                    roundedClass="rounded-full"
                  />
                ))}
              </div>
              <div className="min-w-0">
                <div className="font-label text-[13px] leading-tight truncate">
                  {bundle.title}
                </div>
                <div
                  className={`font-body text-[12px] leading-tight truncate ${
                    active ? 'opacity-90' : 'text-text-muted'
                  }`}
                >
                  {bundle.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
