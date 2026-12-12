import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Scales,
  ShieldCheck,
  Sparkle,
  Tag,
} from '@phosphor-icons/react';
import { m } from 'framer-motion';
import { useState } from 'react';
import { TerraceHeroIllustration } from '../components/TerraceHeroIllustration';
import { useLang } from '../context/LangContext';

interface LandingPageProps {
  onOpenPlanner: () => void;
  onBrowseBasics: () => void;
}

const SAMPLE_MODES = {
  scratch: {
    pots: '3 Grow Bags (15×15, 12×12, 9×9)',
    budget: '₹1,450',
    savings: 'Saves ~₹350',
    soil: '18 kg Soil · 5 kg Cocopeat · 6 kg Compost',
    weight: '~44 kg wet load',
  },
  existing: {
    pots: '3 Existing Pots (soil only)',
    budget: '₹890',
    savings: 'Saves ~₹240',
    soil: '18 kg Soil · 5 kg Cocopeat · 6 kg Compost',
    weight: '~44 kg wet load',
  },
} as const;

export function LandingPage({ onOpenPlanner, onBrowseBasics }: LandingPageProps) {
  const { t } = useLang();
  const [sampleMode, setSampleMode] = useState<'scratch' | 'existing'>('scratch');
  const activeSample = SAMPLE_MODES[sampleMode];

  return (
    <div className="step-enter w-full bg-bg">
      {/* Desktop Editorial Hero (>= 1024px) */}
      <section className="hidden lg:block max-w-7xl mx-auto px-6 py-12 xl:py-16">
        <div className="grid grid-cols-12 gap-10 xl:gap-12 items-center">
          {/* Left 7 Columns */}
          <div className="col-span-7 flex flex-col gap-6">
            <div className="inline-flex self-start items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-[13px] text-primary">
              <Sparkle size={15} weight="fill" className="text-icon-gold" aria-hidden="true" />
              <span>{t.landing.eyebrow}</span>
            </div>

            <h1 className="font-display text-[44px] xl:text-[52px] leading-[1.1] tracking-[-0.025em] font-extrabold text-text-primary text-balance">
              {t.landing.headline}
            </h1>

            <p className="font-body text-[18px] leading-[1.6] text-text-muted max-w-2xl text-pretty">
              {t.landing.subheadline}
            </p>

            {/* 3 Inline Trust Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-raised border border-line font-label text-[13px] text-main">
                <CheckCircle size={16} weight="fill" className="text-status-success" aria-hidden="true" />
                <span>{t.landing.trustBadgeSoil}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-badge-shade-bg font-label text-[13px] text-badge-shade-text">
                <Scales size={16} weight="duotone" aria-hidden="true" />
                <span>{t.landing.trustBadgeSlab}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-badge-sun-bg font-label text-[13px] text-badge-sun-text">
                <ShieldCheck size={16} weight="duotone" aria-hidden="true" />
                <span>{t.landing.trustBadgeSpecs}</span>
              </span>
            </div>

            {/* Dual Actions: 1 Terracotta primary CTA, Teal secondary */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="min-h-[52px] px-7 py-3 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors hover:bg-btn-primary-hover active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>{t.landing.openPlannerCta}</span>
              </button>

              <button
                type="button"
                onClick={onBrowseBasics}
                className="min-h-[52px] px-6 py-3 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-lg inline-flex items-center justify-center gap-2 transition-colors hover:bg-raised active:scale-[0.985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
              >
                <BookOpen size={19} weight="duotone" aria-hidden="true" />
                <span>{t.landing.browseBasicsCta}</span>
              </button>
            </div>

            <p className="font-body text-[14px] text-text-muted">
              {t.landing.ctaMicrocopy}
            </p>
          </div>

          {/* Right 5 Columns: Elevated Visual Showcase Card */}
          <div className="col-span-5">
            <m.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl bg-surface-elevated border border-border p-5 shadow-[0_12px_36px_rgba(35,33,20,0.08)] flex flex-col gap-4"
            >
              <TerraceHeroIllustration className="w-full h-auto rounded-xl" />

              {/* Interactive Sample Breakdown Card */}
              <div className="rounded-xl bg-surface-elevated border border-border p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-title text-title-lg text-text-primary">
                      {t.landing.sampleHeading}
                    </h2>
                    <p className="font-body text-[13px] text-text-muted">
                      {t.landing.sampleInteractiveHint}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-savings-bg text-savings-text font-label text-[12px] tabular-nums shrink-0">
                    <Tag size={13} weight="fill" aria-hidden="true" />
                    <span>{activeSample.savings}</span>
                  </span>
                </div>

                {/* Interactive Mode Switcher inside Sample Card */}
                <div
                  role="tablist"
                  aria-label="Sample plan mode"
                  className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-surface border border-border"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sampleMode === 'scratch'}
                    onClick={() => setSampleMode('scratch')}
                    className={`py-1.5 px-2.5 rounded-md font-label text-[12px] transition-colors ${
                      sampleMode === 'scratch'
                        ? 'bg-primary text-on-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {t.workspace.modeScratchShort}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={sampleMode === 'existing'}
                    onClick={() => setSampleMode('existing')}
                    className={`py-1.5 px-2.5 rounded-md font-label text-[12px] transition-colors ${
                      sampleMode === 'existing'
                        ? 'bg-primary text-on-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {t.workspace.modeExistingShort}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-lg bg-surface border border-border p-2.5">
                    <div className="font-body text-[12px] text-text-muted">
                      {t.landing.sampleBudgetLabel}
                    </div>
                    <div className="font-display text-[22px] font-bold text-text-primary tabular-nums">
                      {activeSample.budget}
                    </div>
                  </div>
                  <div className="rounded-lg bg-surface border border-border p-2.5">
                    <div className="font-body text-[12px] text-text-muted">
                      {t.landing.sampleWeightLabel}
                    </div>
                    <div className="font-mono text-[15px] font-semibold text-secondary tabular-nums mt-1">
                      {activeSample.weight}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 text-[13px] font-body text-text-muted border-t border-border pt-2.5">
                  <div className="flex justify-between gap-2">
                    <span>{t.landing.samplePotsLabel}</span>
                    <span className="font-label text-text-primary tabular-nums">
                      {activeSample.pots}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span>{t.landing.sampleSoilLabel}</span>
                    <span className="font-label text-text-primary tabular-nums text-right">
                      {activeSample.soil}
                    </span>
                  </div>
                </div>
              </div>
            </m.div>
          </div>
        </div>
      </section>

      {/* Mobile Pocket Hero (< 1024px) */}
      <section className="lg:hidden max-w-xl mx-auto px-4 pt-5 pb-28 flex flex-col gap-5">
        <div className="inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border font-label text-[12px] text-primary">
          <Sparkle size={14} weight="fill" className="text-icon-gold" aria-hidden="true" />
          <span>{t.landing.eyebrow}</span>
        </div>

        <h1 className="font-display text-[30px] leading-[1.15] tracking-[-0.02em] font-bold text-text-primary text-balance">
          {t.landing.headline}
        </h1>

        <p className="font-body text-body-md text-text-muted text-pretty">
          {t.landing.subheadline}
        </p>

        <div className="rounded-2xl bg-surface-elevated border border-border p-4 flex flex-col gap-3">
          <TerraceHeroIllustration className="w-full h-auto rounded-xl" />
          <div className="flex items-center justify-between gap-2 pt-1">
            <div>
              <div className="font-label text-[13px] text-text-muted">
                {t.landing.sampleHeading}
              </div>
              <div className="font-display text-[22px] font-bold text-text-primary tabular-nums">
                {t.landing.sampleBudgetValue}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-savings-bg text-savings-text font-label text-[12px] tabular-nums">
              <Tag size={13} weight="fill" aria-hidden="true" />
              <span>{t.landing.sampleSavings}</span>
            </span>
          </div>
          <p className="font-body text-[13px] text-text-muted">
            {t.landing.sampleSoilValue} · {t.landing.sampleWeightValue}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5" aria-label={t.landing.pillarsAriaLabel}>
          <div className="warm-card rounded-xl p-3.5 flex items-start gap-3">
            <Scales size={20} weight="duotone" className="text-accent-text shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-label text-[14px] text-text-primary">{t.landing.pillar1Title}</h2>
              <p className="font-body text-[13px] text-text-muted">{t.landing.pillar1Body}</p>
            </div>
          </div>
          <div className="warm-card rounded-xl p-3.5 flex items-start gap-3">
            <CheckCircle size={20} weight="duotone" className="text-selected-border shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-label text-[14px] text-text-primary">{t.landing.pillar2Title}</h2>
              <p className="font-body text-[13px] text-text-muted">{t.landing.pillar2Body}</p>
            </div>
          </div>
          <div className="warm-card rounded-xl p-3.5 flex items-start gap-3">
            <ShieldCheck size={20} weight="duotone" className="text-icon-gold shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-label text-[14px] text-text-primary">{t.landing.pillar3Title}</h2>
              <p className="font-body text-[13px] text-text-muted">{t.landing.pillar3Body}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBrowseBasics}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-btn-secondary-bg border-[1.5px] border-btn-secondary-border text-btn-secondary-text font-label text-label-md inline-flex items-center justify-center gap-2"
        >
          <BookOpen size={18} weight="duotone" aria-hidden="true" />
          <span>{t.landing.browseBasicsCta}</span>
        </button>

        {/* Mobile Sticky Bottom CTA */}
        <div className="fixed bottom-0 inset-x-0 z-20 bg-surface/95 backdrop-blur-sm border-t border-line px-4 py-3">
          <button
            type="button"
            onClick={onOpenPlanner}
            className="w-full min-h-[50px] px-5 py-2.5 rounded-xl bg-btn-primary-bg text-btn-primary-text font-label text-label-lg inline-flex items-center justify-center gap-2 hover:bg-btn-primary-hover active:scale-[0.985]"
          >
            <span>{t.landing.ctaButton}</span>
            <ArrowRight size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
