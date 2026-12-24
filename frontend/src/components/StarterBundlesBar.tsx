import { PlantId, SunlightBand } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';
import { ChoiceCard } from './ui';

interface StarterBundle {
  id: string;
  title: string;
  subtitle: string;
  approxInr: string;
  photoUrl: string;
  photoAlt: string;
  plants: Record<PlantId, number>;
  recommendedSun: SunlightBand;
}

const STARTER_BUNDLES: StarterBundle[] = [
  {
    id: 'chutney',
    title: 'Chai & Chutney Herbs',
    subtitle: 'Coriander · Mint · Holy Basil',
    approxInr: '~₹790',
    photoUrl:
      'https://images.unsplash.com/photo-1692964298713-d806c371eca1?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Fresh culinary herbs growing on a shaded balcony',
    plants: { coriander: 1, mint: 1, tulsi: 1 },
    recommendedSun: 'partial',
  },
  {
    id: 'veggies',
    title: 'Daily Tomato, Chilli & Spinach',
    subtitle: 'Tomato · Chilli · Spinach',
    approxInr: '~₹1,180',
    photoUrl:
      'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Fresh vine-ripened tomatoes ready for kitchen harvest',
    plants: { tomato: 1, chilli: 1, spinach: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'greens',
    title: 'Fast 30-Day Leafy Greens',
    subtitle: 'Spinach · Fenugreek · Coriander',
    approxInr: '~₹740',
    photoUrl:
      'https://images.unsplash.com/photo-1588879460618-9249e7d947d1?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Young leafy greens thriving in moist composted soil',
    plants: { spinach: 1, fenugreek: 1, coriander: 1 },
    recommendedSun: 'partial',
  },
  {
    id: 'tadka',
    title: 'Everyday Curry & Tadka Pots',
    subtitle: 'Curry Leaf · Chilli · Coriander · Tomato',
    approxInr: '~₹1,490',
    photoUrl:
      'https://images.unsplash.com/photo-1754994701837-83376fb06c42?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Fresh green chillies and kitchen tadka aromatics',
    plants: { curry_leaf: 1, chilli: 1, coriander: 1, tomato: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'salad',
    title: 'Fresh Salad & Cherry Tomatoes',
    subtitle: 'Cherry Tomato · Radish · Spinach · Mint',
    approxInr: '~₹1,420',
    photoUrl:
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Fresh cherry tomatoes and crisp salad ingredients',
    plants: { cherry_tomato: 1, radish: 1, spinach: 1, mint: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'terrace-hardy',
    title: 'Sun-Hardy Summer Veggies',
    subtitle: 'Okra · Brinjal · Marigold · Lemongrass',
    approxInr: '~₹1,560',
    photoUrl:
      'https://images.unsplash.com/photo-1784434555998-5dcb6c4c2bb9?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Sunlit rooftop terrace containers with summer vegetables',
    plants: { okra: 1, brinjal: 1, marigold: 1, lemongrass: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'trellis-climbers',
    title: 'Climbing Cucumber & Gourds',
    subtitle: 'Cucumber · Bitter Gourd · Ridge Gourd',
    approxInr: '~₹1,440',
    photoUrl:
      'https://images.unsplash.com/photo-1775681150219-b3d45dcd03f2?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Lush terrace garden beds for climbing vegetable vines',
    plants: { cucumber: 1, bitter_gourd: 1, ridge_gourd: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'roots-pods',
    title: 'Carrots, Beetroot & Beans',
    subtitle: 'Carrot · Beetroot · French Beans',
    approxInr: '~₹1,140',
    photoUrl:
      'https://images.unsplash.com/photo-1611843467160-25afb8df1074?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Rich loose potting soil for root vegetables and beans',
    plants: { carrot: 1, beetroot: 1, french_beans: 1 },
    recommendedSun: 'full',
  },
  {
    id: 'balcony-fresh',
    title: 'Balcony Herbs & Strawberries',
    subtitle: 'Sweet Basil · Spring Onion · Amaranthus · Strawberry',
    approxInr: '~₹1,050',
    photoUrl:
      'https://images.unsplash.com/photo-1774979163719-26b41c6c8c05?auto=format&fit=crop&w=800&q=80',
    photoAlt: 'Potted herbs and berries arranged on a sunny balcony',
    plants: { sweet_basil: 1, spring_onion: 1, amaranthus: 1, strawberry: 1 },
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
              className="flex flex-col gap-3 h-full overflow-hidden"
            >
              <div className="relative w-full h-28 rounded-lg overflow-hidden bg-raised">
                <img
                  src={bundle.photoUrl}
                  alt={bundle.photoAlt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-surface/90 backdrop-blur-sm border border-border font-mono text-[12px] font-semibold text-text-primary tabular-nums">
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
