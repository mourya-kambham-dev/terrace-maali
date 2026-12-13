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
      desc: 'Track daily prep, watering, and plant-specific reminders.',
    },
    {
      iconName: 'menu_book',
      title: '5-Min Terrace Basics',
      desc: 'Bite-sized guides on 40-30-30 soil, pots, sun, and pests.',
    },
    {
      iconName: 'bookmark',
      title: 'Save & Compare Plans',
      desc: 'Keep your garden plans synced and compare budgets side-by-side.',
    },
  ];

  return (
    <div className="step-enter w-full max-w-lg mx-auto px-4 sm:px-6 py-8 my-auto">
      <section className="warm-card-tinted rounded-2xl p-6 sm:p-7 flex flex-col gap-5 border-t-[3px] border-t-primary">
        <div className="flex flex-col items-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-raised border border-border flex items-center justify-center">
            <MaterialIcon name="lock" size={24} filled className="text-primary" />
          </div>
          {featureName && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px]">
              <MaterialIcon name="verified" size={13} filled />
              <span>{featureName}</span>
            </span>
          )}
          <h1 className="font-display text-headline-md md:text-headline-lg text-text-primary text-balance">
            Grow Beyond the Plan
          </h1>
          <p className="font-body text-body-md text-text-muted text-pretty max-w-[38ch]">
            Sign in free to unlock your Day 1–30 Checklist, 5-Min Basics, and saved terrace plans.
          </p>
        </div>

        <ul className="flex flex-col gap-2.5">
          {perks.map((perk) => (
            <li
              key={perk.title}
              className="rounded-xl bg-surface-elevated border border-border p-3.5 flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-lg bg-raised border border-border flex items-center justify-center shrink-0">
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

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={onSignIn}
            className="w-full min-h-[50px] px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center gap-2 hover:bg-primary-hover active:scale-[0.985] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Unlock Free — Continue with Google or Email</span>
            <MaterialIcon name="arrow_forward" size={17} weight={600} />
          </button>

          <button
            type="button"
            onClick={onBackToPlanner}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-border bg-surface text-text-primary font-label text-[13px] hover:border-primary transition-colors"
          >
            Back to Planner
          </button>
        </div>
      </section>
    </div>
  );
}
