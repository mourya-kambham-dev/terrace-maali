import { CareTroubleshooter } from '../components/CareTroubleshooter';
import { MaterialIcon } from '../components/MaterialIcon';
import { MagneticButton } from '../components/motion';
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
              <button
                type="button"
                onClick={onOpenBasics}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-white/20 hover:text-white transition-colors"
              >
                <MaterialIcon name="menu_book" size={15} />
                <span>{t.nav.basics}</span>
              </button>
            )}
            <MagneticButton
              onClick={onOpenPlanner}
              className="min-h-[38px] px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-[12px] inline-flex items-center gap-1.5 hover:bg-primary-hover transition-colors shadow"
            >
              <MaterialIcon name="calculate" size={15} />
              <span>{t.care.openPlannerCta}</span>
            </MagneticButton>
          </div>
        }
      />

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
        <CareTroubleshooter />
      </div>
    </div>
  );
}
