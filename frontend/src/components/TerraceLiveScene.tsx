import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ApiPlant, Season, SunlightBand } from '../types/garden';
import { PlantVisualThumb } from './PlantVisualThumb';
import { Card } from './ui';

interface TerraceLiveSceneProps {
  cityLabel: string;
  season: Season;
  sunlightBand: SunlightBand;
  selectedEntries: { plant_id: string; count: number }[];
  catalog: ApiPlant[];
}

/**
 * Illustrated "living terrace" parapet scene using brand CSS tokens.
 * Each added plant drops a pot into the scene with a 220ms pop animation.
 */
export function TerraceLiveScene({
  cityLabel,
  season,
  sunlightBand,
  selectedEntries,
  catalog,
}: TerraceLiveSceneProps) {
  const shouldReduceMotion = useReducedMotion();

  const pots: { key: string; plantId: string; name: string }[] = [];
  for (const entry of selectedEntries) {
    const plant = catalog.find((p) => p.id === entry.plant_id);
    const name = plant?.name.en || entry.plant_id;
    for (let i = 0; i < entry.count; i++) {
      if (pots.length < 10) {
        pots.push({ key: `${entry.plant_id}-${i}`, plantId: entry.plant_id, name });
      }
    }
  }

  const totalCount = selectedEntries.reduce((sum, e) => sum + e.count, 0);

  return (
    <Card tone="surface" className="p-4 sm:p-5 overflow-hidden">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <div>
          <span className="font-label text-[12px] uppercase tracking-wide text-text-muted block">
            Living terrace · {cityLabel}, {season}
          </span>
          <h2 className="font-headline text-headline-md text-text-primary">
            {totalCount === 0
              ? 'Your terrace is ready for its first pot'
              : `${totalCount} grow ${totalCount === 1 ? 'bag' : 'bags'} in ${
                  sunlightBand === 'full'
                    ? '6+ hrs sun'
                    : sunlightBand === 'partial'
                      ? '3–5 hrs sun'
                      : 'gentle shade'
                }`}
          </h2>
        </div>
      </div>

      <div className="relative rounded-xl bg-page/75 border border-border px-4 pt-5 pb-3.5 min-h-[124px] flex flex-col justify-end overflow-hidden">
        <svg
          aria-hidden="true"
          viewBox="0 0 600 116"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-55"
          preserveAspectRatio="none"
        >
          <circle
            cx={sunlightBand === 'shade' ? 76 : 540}
            cy="26"
            r="16"
            fill="none"
            stroke="var(--color-tertiary)"
            strokeWidth="2"
          />
          <line x1="0" y1="74" x2="600" y2="74" stroke="var(--color-border)" strokeWidth="2" />
          <line
            x1="0"
            y1="94"
            x2="600"
            y2="94"
            stroke="var(--color-border)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
        </svg>

        <div className="relative z-10 flex flex-wrap items-end gap-3 min-h-[72px]">
          <AnimatePresence initial={false}>
            {pots.length === 0 ? (
              <div className="w-full text-center py-2 font-body text-[14px] text-text-muted">
                Pick a bundle or plant below to drop pots onto your terrace
              </div>
            ) : (
              pots.map((pot) => (
                <m.div
                  key={pot.key}
                  initial={shouldReduceMotion ? false : { scale: 0.65, opacity: 0, y: -12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-0.5"
                  title={pot.name}
                >
                  <div className="w-11 h-11 rounded-full bg-surface border-2 border-selected-border shadow-soft overflow-hidden">
                    <PlantVisualThumb
                      plantId={pot.plantId}
                      plantName={pot.name}
                      className="w-full h-full"
                      roundedClass="rounded-full"
                    />
                  </div>
                  <div className="w-9 h-3 rounded-b-md bg-primary border border-primary" />
                </m.div>
              ))
            )}
          </AnimatePresence>
          {totalCount > 10 && (
            <span className="px-2.5 py-1 rounded-full bg-surface border border-border font-label text-[12px] text-text-primary">
              +{totalCount - 10} more
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
