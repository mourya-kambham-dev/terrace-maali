import { PAGE_HERO_IMAGES } from '../data/plantPhotos';
import { MaterialIcon } from './MaterialIcon';

interface MemberGateCardProps {
  featureName?: string;
  onSignIn: () => void;
  onBackToPlanner: () => void;
}

export function MemberGateCard({
  featureName,
  onSignIn,
  onBackToPlanner,
}: MemberGateCardProps) {
  const perks = [
    {
      iconName: 'checklist',
      title: 'Day 1–30 Setup Checklist',
      desc: 'Track cocopeat soaking, seed germination tests, and plant-specific reminders.',
    },
    {
      iconName: 'menu_book',
      title: "Beginner's Terrace Gardening Guide",
      desc: 'Swipeable field cards covering 40-30-30 soil, UV HDPE bags, sun, and neem care.',
    },
    {
      iconName: 'bookmark',
      title: 'Save & Compare Plans',
      desc: 'Keep your garden plans synced and compare budgets & roof loads side-by-side.',
    },
  ];

  return (
    <div className="step-enter w-full max-w-2xl mx-auto px-4 sm:px-6 py-8 my-auto">
      <section className="rounded-3xl overflow-hidden border border-border shadow-2xl bg-surface">
        {/* Editorial Botanical Cover Strip */}
        <div className="relative bg-[#0A1615] text-[#FAE4B5] px-6 sm:px-8 py-7 overflow-hidden">
          <img
            src={PAGE_HERO_IMAGES.basics}
            alt="Terrace garden plants"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0A1615] via-[#0A1615]/80 to-[#0A1615]/50"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col items-center text-center gap-2.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
              <MaterialIcon name="lock" size={22} filled className="text-[#EDAE1C]" />
            </div>
            {featureName && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#A7D2CE] font-mono text-[11px] uppercase tracking-wider">
                <MaterialIcon name="verified" size={13} filled />
                <span>{featureName}</span>
              </span>
            )}
            <h1 className="font-display text-[26px] sm:text-[32px] font-extrabold text-white text-balance leading-tight">
              Grow Beyond the Plan
            </h1>
            <p className="font-body text-[14px] sm:text-[15px] text-white/80 text-pretty max-w-[42ch]">
              Sign in free to unlock your interactive Day 1–30 Checklist, 18-card Basics Deck, and saved terrace plans.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 flex flex-col gap-5">
          <ul className="flex flex-col gap-2.5">
            {perks.map((perk) => (
              <li
                key={perk.title}
                className="rounded-xl bg-raised border border-border p-3.5 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-surface border border-border flex items-center justify-center shrink-0">
                  <MaterialIcon name={perk.iconName} size={18} className="text-accent-text" />
                </div>
                <div className="min-w-0">
                  <div className="font-label text-label-md text-text-primary">{perk.title}</div>
                  <div className="font-body text-[13px] text-text-muted leading-snug">
                    {perk.desc}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={onSignIn}
              className="flex-1 min-h-[50px] px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-primary-hover active:scale-[0.985] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>Unlock Free — Google or Email</span>
              <MaterialIcon name="arrow_forward" size={17} weight={600} />
            </button>

            <button
              type="button"
              onClick={onBackToPlanner}
              className="min-h-[50px] px-5 py-2.5 rounded-xl border border-border bg-surface-elevated text-text-primary font-label text-[13px] hover:border-primary transition-colors"
            >
              Back to Planner
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
