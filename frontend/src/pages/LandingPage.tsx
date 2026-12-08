import { ArrowRight, Scales, ShieldCheck, SlidersHorizontal, Tag, UserCircle } from '@phosphor-icons/react';
import { m } from 'framer-motion';
import { BrandLogoMark } from '../components/BrandMark';
import { TerraceHeroIllustration } from '../components/TerraceHeroIllustration';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

interface LandingPageProps {
  onStartPlan: () => void;
  onOpenSignIn: () => void;
}

export function LandingPage({ onStartPlan, onOpenSignIn }: LandingPageProps) {
  const { t } = useLang();
  const { isAuthenticated, user } = useAuth();

  const trustPillars = [
    {
      id: 'wet-weight',
      icon: <Scales size={24} weight="duotone" color="#006CA8" aria-hidden="true" />,
      title: t.landing.pillar1Title,
      body: t.landing.pillar1Body,
    },
    {
      id: 'soil-math',
      icon: <SlidersHorizontal size={24} weight="duotone" color="#C8432B" aria-hidden="true" />,
      title: t.landing.pillar2Title,
      body: t.landing.pillar2Body,
    },
    {
      id: 'anti-scam',
      icon: <ShieldCheck size={24} weight="duotone" color="#E5A000" aria-hidden="true" />,
      title: t.landing.pillar3Title,
      body: t.landing.pillar3Body,
    },
  ];

  return (
    <div className="step-enter min-h-[100dvh] w-full bg-bg flex flex-col">
      <header className="w-full border-b border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogoMark size="sm" />
            <span className="font-headline text-title-lg text-text-primary">
              {t.appName}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSignIn}
            className="min-h-[40px] px-3.5 py-1.5 rounded-full border border-border bg-surface-elevated text-accent font-label text-label-md inline-flex items-center gap-1.5 transition-colors hover:bg-accent-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <UserCircle size={18} weight="duotone" aria-hidden="true" />
            <span>{isAuthenticated && user ? user.name : t.landing.signInButton}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-7 md:py-10 flex flex-col gap-8">
        <section className="flex flex-col items-start gap-3 max-w-2xl">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-warning-bg text-warning-text font-label text-[13px]">
            {t.landing.eyebrow}
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-text-primary text-balance">
            {t.landing.headline}
          </h1>
          <p className="font-body text-body-lg text-text-muted text-pretty">
            {t.landing.subheadline}
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7">
            <TerraceHeroIllustration />
          </div>

          <aside className="lg:col-span-5 warm-elevated rounded-xl p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-text-muted">
                {t.landing.sampleHeading}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-savings-bg text-savings-text font-label text-[13px] tabular-nums">
                <Tag size={14} weight="fill" aria-hidden="true" />
                <span>{t.landing.sampleSavings}</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-surface border border-border p-3">
                <div className="font-body text-[13px] text-text-muted">{t.landing.samplePotsLabel}</div>
                <div className="font-mono text-title-lg text-text-primary tabular-nums">
                  {t.landing.samplePotsValue}
                </div>
              </div>
              <div className="rounded-lg bg-surface border border-border p-3">
                <div className="font-body text-[13px] text-text-muted">{t.landing.sampleBudgetLabel}</div>
                <div className="font-mono text-title-lg text-text-primary tabular-nums">
                  {t.landing.sampleBudgetValue}
                </div>
              </div>
              <div className="rounded-lg bg-surface border border-border p-3">
                <div className="font-body text-[13px] text-text-muted">{t.landing.sampleSoilLabel}</div>
                <div className="font-mono text-mono-md text-text-primary tabular-nums">
                  {t.landing.sampleSoilValue}
                </div>
              </div>
              <div className="rounded-lg bg-info-bg border border-border p-3">
                <div className="font-body text-[13px] text-info-text">{t.landing.sampleWeightLabel}</div>
                <div className="font-mono text-mono-md text-info-text tabular-nums">
                  {t.landing.sampleWeightValue}
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section className="flex flex-col items-center text-center gap-2.5">
          <m.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={onStartPlan}
            className="w-full sm:w-auto sm:min-w-[300px] min-h-[54px] px-7 py-3 rounded-xl bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>{t.landing.ctaButton}</span>
            <ArrowRight size={20} weight="bold" aria-hidden="true" />
          </m.button>
          <p className="font-body text-[14px] text-text-muted">
            {t.landing.ctaMicrocopy}
          </p>
        </section>

        <section
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
          aria-label={t.landing.pillarsAriaLabel}
        >
          {trustPillars.map((pillar) => (
            <article
              key={pillar.id}
              className="warm-card rounded-xl p-5 flex flex-col gap-2.5"
            >
              <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border flex items-center justify-center">
                {pillar.icon}
              </div>
              <h2 className="font-title text-title-lg text-text-primary">
                {pillar.title}
              </h2>
              <p className="font-body text-body-md text-text-muted text-pretty">
                {pillar.body}
              </p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

