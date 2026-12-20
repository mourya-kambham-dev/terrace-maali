import { WorkedExamplesSection } from '../components/WorkedExamplesSection';
import { WorkedExample } from '../types/garden';

interface WorkedExamplesPageProps {
  onBack?: () => void;
  onOpenPlanner?: () => void;
  onLoadExample: (example: WorkedExample) => void;
}

export function WorkedExamplesPage({
  onOpenPlanner,
  onLoadExample,
}: WorkedExamplesPageProps) {
  return (
    <div className="step-enter w-full bg-bg min-h-[100dvh] flex flex-col">
      <WorkedExamplesSection
        onLoadExample={onLoadExample}
        onContinueToPlanner={onOpenPlanner}
      />
    </div>
  );
}
