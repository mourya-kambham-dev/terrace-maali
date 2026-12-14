import { useCurrency } from '../context/CurrencyContext';
import { PriceBenchmark } from '../types/garden';
import { MaterialIcon } from './MaterialIcon';

interface PriceCheckInlineProps {
  benchmark?: PriceBenchmark;
  compact?: boolean;
}

/** Compact market range + external "Check price" links for verifying assumed unit rates online. */
export function PriceCheckInline({ benchmark, compact = false }: PriceCheckInlineProps) {
  const { formatAmount, formatWhole } = useCurrency();

  if (!benchmark || benchmark.check_links.length === 0) {
    return null;
  }

  const [minInr, maxInr] = benchmark.typical_range_inr;
  const formatVal = minInr < 1 ? formatAmount : formatWhole;

  return (
    <div className="no-print flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
      <span className="font-mono text-[11px] text-text-muted tabular-nums">
        Market {formatVal(minInr)}–{formatVal(maxInr)} {benchmark.unit_label} · {benchmark.last_checked}
      </span>
      <span className="inline-flex flex-wrap items-center gap-1.5">
        {benchmark.check_links.slice(0, compact ? 2 : 3).map((link) => (
          <a
            key={`${benchmark.id}-${link.site}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-raised border border-border font-label text-[11px] text-accent hover:border-accent hover:underline transition-colors"
            title={`${link.label} — ${benchmark.verification_note}`}
          >
            <span>{link.site}</span>
            <MaterialIcon name="open_in_new" size={11} />
          </a>
        ))}
      </span>
    </div>
  );
}

interface PriceVerificationPanelProps {
  benchmarks: PriceBenchmark[];
  totalInr: number;
  totalVolumeLiters: number;
}

/** Expandable verification & pre-mixed comparison panel showing real store links and benchmark notes. */
export function PriceVerificationPanel({
  benchmarks,
  totalInr,
  totalVolumeLiters,
}: PriceVerificationPanelProps) {
  const { formatAmount, formatWhole } = useCurrency();
  const premixed = benchmarks.find((b) => b.id === 'premixed_soil');
  const materialBenchmarks = benchmarks.filter(
    (b) => b.category === 'material' || b.category === 'tools'
  );

  // Typical pre-mixed potting soil runs ~₹45/kg at ~0.75 kg/L (~₹34/L)
  const estimatedPremixedCostInr = Math.round(totalVolumeLiters * 0.75 * (premixed?.assumed_inr ?? 45));
  const estimatedSavingsInr = Math.max(0, estimatedPremixedCostInr - totalInr);

  return (
    <div className="no-print rounded-xl bg-raised border border-border p-3.5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MaterialIcon name="fact_check" size={17} className="text-accent-text" />
          <span className="font-label text-[12px] uppercase tracking-wide text-text-primary">
            Verify Prices on Real Websites
          </span>
        </div>
        <span className="font-mono text-[11px] text-text-muted">
          Benchmarked {premixed?.last_checked ?? 'Dec 2026'}
        </span>
      </div>

      {premixed && estimatedPremixedCostInr > totalInr && (
        <div className="rounded-lg bg-surface border border-border p-2.5 flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-label text-[12px] text-text-primary">
              Why DIY 40-30-30 saves ~{formatWhole(estimatedSavingsInr)}
            </span>
            <span className="font-mono text-[11px] text-savings-text tabular-nums">
              {formatWhole(totalInr)} vs ~{formatWhole(estimatedPremixedCostInr)} ready mix
            </span>
          </div>
          <p className="font-body text-[12px] text-text-muted leading-snug">
            {premixed.verification_note}
          </p>
          <PriceCheckInline benchmark={premixed} compact />
        </div>
      )}

      <ul className="divide-y divide-border">
        {materialBenchmarks.map((item) => {
          const [minInr] = item.typical_range_inr;
          const formatVal = minInr < 1 ? formatAmount : formatWhole;
          return (
            <li key={item.id} className="py-2 first:pt-0 last:pb-0 flex flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-label text-[12px] text-text-primary">{item.label}</span>
                <span className="font-mono text-[11px] text-text-primary tabular-nums shrink-0">
                  {formatVal(item.assumed_inr)} {item.unit_label}
                </span>
              </div>
              <p className="font-body text-[11px] text-text-muted leading-snug">
                {item.verification_note}
              </p>
              <PriceCheckInline benchmark={item} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
