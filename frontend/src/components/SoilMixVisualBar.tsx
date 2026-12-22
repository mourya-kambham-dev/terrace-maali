import { m, useReducedMotion } from 'framer-motion';
import { SlidingNumber } from './motion';

interface SoilMixVisualBarProps {
  soilKg?: number;
  cocopeatKg?: number;
  cocopeatExpandedL?: number;
  vermicompostKg?: number;
  totalLiters?: number;
  compact?: boolean;
}

/**
 * Visual 40-30-30 substrate proportion bar so users grasp volume vs. dry weight in 2 seconds
 * without reading multi-paragraph explanations.
 */
export function SoilMixVisualBar({
  soilKg,
  cocopeatKg,
  cocopeatExpandedL,
  vermicompostKg,
  totalLiters,
  compact = false,
}: SoilMixVisualBarProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className={`flex flex-col ${compact ? 'gap-2' : 'gap-2.5'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-label text-[12px] text-text-muted">
          Light soil recipe (by pot space)
        </span>
        {totalLiters !== undefined && (
          <span className="font-mono text-[12px] text-text-primary tabular-nums inline-flex items-baseline gap-1">
            <SlidingNumber value={totalLiters} />
            <span>L total</span>
          </span>
        )}
      </div>

      {/* Proportional visual bar */}
      <div
        className="w-full h-3 rounded-full overflow-hidden flex border border-border bg-surface"
        role="img"
        aria-label="40 percent garden soil, 30 percent expanded cocopeat, 30 percent vermicompost"
      >
        <m.div
          className="h-full bg-[#AE3721] origin-left"
          initial={shouldReduceMotion ? false : { width: 0 }}
          whileInView={{ width: '40%' }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          title="40% Garden Soil"
        />
        <m.div
          className="h-full bg-[#E5A000] origin-left"
          initial={shouldReduceMotion ? false : { width: 0 }}
          whileInView={{ width: '30%' }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          title="30% Expanded Cocopeat (12x swell)"
        />
        <m.div
          className="h-full bg-[#134540] origin-left"
          initial={shouldReduceMotion ? false : { width: 0 }}
          whileInView={{ width: '30%' }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          title="30% Vermicompost"
        />
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11.5px] sm:text-[12px]">
        <div className="flex items-start gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#AE3721] mt-1 shrink-0" />
          <div>
            <div className="font-label text-text-primary whitespace-nowrap">
              40% Soil{soilKg !== undefined ? ` · ${soilKg} kg` : ''}
            </div>
            {!compact && (
              <div className="font-body text-[11px] text-text-muted">Root grip</div>
            )}
          </div>
        </div>

        <div className="flex items-start gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#E5A000] mt-1 shrink-0" />
          <div>
            <div className="font-label text-text-primary whitespace-nowrap">
              30% Coco{cocopeatKg !== undefined ? ` · ${cocopeatKg} kg` : ''}
            </div>
            {!compact && (
              <div className="font-body text-[11px] text-text-muted">
                {cocopeatExpandedL !== undefined
                  ? `Swells to ~${cocopeatExpandedL} L`
                  : 'Swells 12× in water'}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-start gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#134540] mt-1 shrink-0" />
          <div>
            <div className="font-label text-text-primary whitespace-nowrap">
              30% Compost{vermicompostKg !== undefined ? ` · ${vermicompostKg} kg` : ''}
            </div>
            {!compact && (
              <div className="font-body text-[11px] text-text-muted">Gentle nutrients</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
