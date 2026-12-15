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
  return (
    <div className={`flex flex-col ${compact ? 'gap-2' : 'gap-2.5'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-label text-[12px] text-text-muted">
          40-30-30 mix by pot volume
        </span>
        {totalLiters !== undefined && (
          <span className="font-mono text-[12px] text-text-primary tabular-nums">
            {totalLiters} L total
          </span>
        )}
      </div>

      {/* Proportional visual bar */}
      <div
        className="w-full h-3 rounded-full overflow-hidden flex border border-border bg-surface"
        role="img"
        aria-label="40 percent garden soil, 30 percent expanded cocopeat, 30 percent vermicompost"
      >
        <div
          className="h-full bg-[#AE3721]"
          style={{ width: '40%' }}
          title="40% Garden Soil"
        />
        <div
          className="h-full bg-[#E5A000]"
          style={{ width: '30%' }}
          title="30% Expanded Cocopeat (12x swell)"
        />
        <div
          className="h-full bg-[#134540]"
          style={{ width: '30%' }}
          title="30% Vermicompost"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 text-[11px] sm:text-[12px]">
        <div className="flex items-start gap-1.5 min-w-0">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#AE3721] mt-1 shrink-0" />
          <div className="min-w-0">
            <div className="font-label text-text-primary truncate">
              40% Soil{soilKg !== undefined ? ` · ${soilKg} kg` : ''}
            </div>
            {!compact && (
              <div className="font-body text-[11px] text-text-muted">Root grip</div>
            )}
          </div>
        </div>

        <div className="flex items-start gap-1.5 min-w-0">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#E5A000] mt-1 shrink-0" />
          <div className="min-w-0">
            <div className="font-label text-text-primary truncate">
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

        <div className="flex items-start gap-1.5 min-w-0">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#134540] mt-1 shrink-0" />
          <div className="min-w-0">
            <div className="font-label text-text-primary truncate">
              30% Compost{vermicompostKg !== undefined ? ` · ${vermicompostKg} kg` : ''}
            </div>
            {!compact && (
              <div className="font-body text-[11px] text-text-muted">Gentle NPK</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
