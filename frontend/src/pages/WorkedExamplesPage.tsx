import { MaterialIcon } from '../components/MaterialIcon';
import { WorkedExamplesSection } from '../components/WorkedExamplesSection';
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
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface border border-border font-label text-[13px] text-text-primary inline-flex items-center gap-1.5 hover:border-primary transition-colors"
          >
            <MaterialIcon name="arrow_back" size={16} weight={600} />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlanner}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-raised border border-border font-label text-[13px] text-text-primary inline-flex items-center gap-1.5 hover:border-selected-border transition-colors"
          >
            <MaterialIcon name="calculate" size={16} className="text-primary" />
            <span>Open Planner</span>
          </button>
        </div>

        {/* Clear Beginner Guide: How the 40-30-30 Mix, Bag Sizes & Prices Work */}
        <section
          aria-label="How our soil mix and prices work"
          className="warm-card rounded-2xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wide text-accent-text">
              1 · Why 1.3 kg Cocopeat = 30%
            </span>
            <h2 className="font-title text-[16px] font-bold text-text-primary">
              Dry blocks swell 12× in water
            </h2>
            <p className="font-body text-[13px] text-text-muted leading-relaxed">
              Our 40-30-30 mix is by <strong>pot volume</strong>, not dry weight. A small 1.3 kg dry cocopeat brick soaks up water and fluffs into ~16 liters—giving 30% airy root space without heavy mud.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wide text-accent-text">
              2 · Bags vs Own Pots
            </span>
            <h2 className="font-title text-[16px] font-bold text-text-primary">
              Only buy what you don&apos;t have
            </h2>
            <p className="font-body text-[13px] text-text-muted leading-relaxed">
              Starting from scratch includes 220–260 GSM UV-stabilized HDPE bags (9×9 in for greens, 12–15 in for veggies). Already have pots? Bag costs drop to ₹0 and we calculate just the soil mix.
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] uppercase tracking-wide text-accent-text">
              3 · Verifiable Store Links
            </span>
            <h2 className="font-title text-[16px] font-bold text-text-primary">
              Check live market prices yourself
            </h2>
            <p className="font-body text-[13px] text-text-muted leading-relaxed">
              Every line item below links straight to Amazon.in, Flipkart, Ugaoo, or TrustBasket so you can compare rates before going to a local nursery—or adjust rates inside the planner.
            </p>
          </div>
        </section>
      </div>

      <WorkedExamplesSection onLoadExample={onLoadExample} />
    </div>
  );
}
