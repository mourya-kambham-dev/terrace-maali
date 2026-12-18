import { PlantId, SunlightBand } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { PlantVisualThumb } from './PlantVisualThumb';
import { ChoiceCard } from './ui';

interface StarterBundle {
  id: string;
  title: string;
  subtitle: string;
  approxInr: string;
  icon: string;
  plants: Record<PlantId, number>;
  recommendedSun: SunlightBand;
}

const STARTER_BUNDLES: StarterBundle[] = [
  {
    id: 'chutney',
    title: 'Herb & Tea Trio',
    subtitle: 'Coriander · Mint · Holy Basil',
    approxInr: '~₹790',
    icon: 'spa',
    plants: { coriander: 1, mint: 1, tulsi: 1 },
    recommendedSun: 'partial',
  },
  {
    id: 'veggies',
    title: 'Easy 3-Pot Veggies',
    subtitle: 'Tomato · Chilli · Spinach',
    approxInr: '~₹1,180',
    icon: 'eco',
    plants: { tomato: 1, chilli: 1, spinach: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'greens',
    title: 'Quick Balcony Greens',
    subtitle: 'Spinach · Fenugreek · Coriander',
    approxInr: '~₹740',
    icon: 'grass',
    plants: { spinach: 1, fenugreek: 1, coriander: 1 },
    recommendedSun: 'partial',
  },
];

interface StarterBundlesBarProps {
  selectedPlants: Record<PlantId, number>;
  onApplyBundle: (plants: Record<PlantId, number>, recommendedSun: SunlightBand) => void;
  onOpenOptimizer?: () => void;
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
  onOpenOptimizer,
}: StarterBundlesBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-[12px] uppercase tracking-wide text-text-muted">
          Quick start bundles (1 tap)
        </span>
        {onOpenOptimizer && (
          <button
            type="button"
            onClick={onOpenOptimizer}
            className="font-label text-[12px] text-accent-text hover:underline inline-flex items-center gap-1"
          >
            <MaterialIcon name="auto_awesome" size={14} />
            <span>Custom Budget &amp; Space (₹) →</span>
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {STARTER_BUNDLES.map((bundle) => {
          const active = isBundleActive(selectedPlants, bundle.plants);
          return (
            <ChoiceCard
              key={bundle.id}
              selected={active}
              onClick={() => onApplyBundle(bundle.plants, bundle.recommendedSun)}
              className="flex flex-col gap-3 h-full min-h-[116px]"
            >
              <div className="flex items-center justify-between gap-2 pr-6">
                <div className="flex items-center -space-x-2 shrink-0">
                  {Object.keys(bundle.plants).map((pid) => (
                    <PlantVisualThumb
                      key={pid}
                      plantId={pid}
                      plantName={pid}
                      className="w-9 h-9 ring-2 ring-surface"
                      roundedClass="rounded-full"
                    />
                  ))}
                </div>
                <span className="font-mono text-[13px] font-semibold text-text-primary tabular-nums">
                  {bundle.approxInr}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-headline text-[16px] text-text-primary leading-snug line-clamp-2">
                  {bundle.title}
                </div>
                <div className="font-body text-[13px] text-text-muted leading-snug line-clamp-2 mt-0.5">
                  {bundle.subtitle}
                </div>
              </div>
            </ChoiceCard>
          );
        })}
      </div>
    </div>
  );
}
