import { CareTroubleshooter } from '../components/CareTroubleshooter';
import { MaterialIcon } from '../components/MaterialIcon';
import { useLang } from '../context/LangContext';

interface CarePageProps {
  onOpenPlanner: () => void;
  onOpenBasics: () => void;
}

export function CarePage({ onOpenPlanner, onOpenBasics }: CarePageProps) {
  const { t } = useLang();

  return (
    <div className="step-enter max-w-4xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-2 text-primary font-label text-[13px]">
            <MaterialIcon name="healing" size={18} />
            <span>{t.nav.care}</span>
          </div>
          <h1 className="font-display text-headline-md md:text-headline-lg text-text-primary">
            {t.care.pageHeading}
          </h1>
          <p className="font-body text-body-md text-text-muted max-w-2xl">
            {t.care.pageSubheading}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPlanner}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-raised border border-border font-label text-[13px] text-text-primary inline-flex items-center gap-1.5 hover:border-selected-border transition-colors"
          >
            <MaterialIcon name="calculate" size={16} className="text-primary" />
            <span>{t.care.openPlannerCta}</span>
          </button>
          <button
            type="button"
            onClick={onOpenBasics}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-raised border border-border font-label text-[13px] text-text-primary inline-flex items-center gap-1.5 hover:border-selected-border transition-colors"
          >
            <MaterialIcon name="menu_book" size={16} className="text-selected-border" />
            <span>{t.nav.basics}</span>
          </button>
        </div>
      </header>

      <CareTroubleshooter />
    </div>
  );
}
