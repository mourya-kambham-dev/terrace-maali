import { CareTroubleshooter } from '../components/CareTroubleshooter';
import { ArrowRevealButton, SlideTextButton } from '../components/motion';
import { PageHeroHeader } from '../components/PageHeroHeader';
import { useLang } from '../context/LangContext';
import { PAGE_HERO_IMAGES } from '../data/plantPhotos';

interface CarePageProps {
  onOpenPlanner: () => void;
  onOpenBasics?: () => void;
}

export function CarePage({ onOpenPlanner, onOpenBasics }: CarePageProps) {
  const { t } = useLang();

  return (
    <div className="step-enter w-full bg-bg min-h-[100dvh] flex flex-col">
      <PageHeroHeader
        compact
        title={t.care.pageHeading}
        subtitle={t.care.pageSubheading}
        imageUrl={PAGE_HERO_IMAGES.care}
        imageAlt="Tending and watering potted terrace herbs"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {onOpenBasics && (
              <SlideTextButton
                variant="ghost"
                onClick={onOpenBasics}
                className="min-h-[44px] px-4 py-1.5 bg-[#0E322F]/75 border border-[#FAE4B5]/30 text-[#FAE4B5] hover:bg-[#0E322F]"
              >
                {t.nav.basics}
              </SlideTextButton>
            )}
            <ArrowRevealButton
              onClick={onOpenPlanner}
              pillClassName="bg-btn-primary-bg text-btn-primary-text shadow"
              circleClassName="bg-btn-primary-bg text-btn-primary-text shadow"
            >
              Open Planner
            </ArrowRevealButton>
          </div>
        }
      />

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <CareTroubleshooter />
      </main>
    </div>
  );
}
