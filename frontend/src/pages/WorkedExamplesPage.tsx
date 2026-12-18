import { MaterialIcon } from '../components/MaterialIcon';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { WorkedExamplesSection } from '../components/WorkedExamplesSection';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { WorkedExample } from '../types/garden';

interface WorkedExamplesPageProps {
  onBack: () => void;
  onOpenPlanner: () => void;
  onLoadExample: (example: WorkedExample) => void;
}

export function WorkedExamplesPage({
  onBack,
  onOpenPlanner,
  onLoadExample,
}: WorkedExamplesPageProps) {
  return (
    <div className="step-enter w-full bg-bg min-h-[100dvh] flex flex-col">
      <PageHeroHeader
        compact
        title="Real terrace setups, bills & harvests"
        subtitle="Compare mixing your own soil against ready potting mix, step through Day 1 to harvest, or load any setup into the planner."
        imageUrl={PAGE_HERO_IMAGES.examples}
        imageAlt="Freshly harvested homegrown vegetables in a basket"
        backButton={{ label: 'Back', onClick: onBack }}
        actions={
          <button
            type="button"
            onClick={onOpenPlanner}
            className="min-h-[38px] px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors shadow"
          >
            <MaterialIcon name="calculate" size={16} />
            <span>Open Custom Planner</span>
          </button>
        }
      />

      <WorkedExamplesSection onLoadExample={onLoadExample} />
    </div>
  );
}
