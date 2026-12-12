import { Check, Info } from '@phosphor-icons/react';
import { AnimatePresence, m } from 'framer-motion';
import { useLang } from '../context/LangContext';
import { ApiPlant, PlantId } from '../types/garden';
import { PartialShadeIcon, PlantIcon, SunIcon } from './BrandMark';

interface PlantCardProps {
  plant: ApiPlant;
  qty: number;
  isTipOpen: boolean;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onToggleTip: (id: string) => void;
}

export function PlantCard({
  plant,
  qty,
  isTipOpen,
  onTogglePlant,
  onChangeQuantity,
  onToggleTip,
}: PlantCardProps) {
  const { t } = useLang();
  const isSelected = qty > 0;
  const plantName = plant.name.en;
  const bagLabel = plant.recommended_container_id.replace('x', '×');

  return (
    <m.article
      layout
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`relative rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors duration-150 ${isSelected ? 'warm-card-selected' : 'warm-card hover:border-primary'
        }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onTogglePlant(plant.id)}
          className="text-left flex flex-col gap-2.5 flex-1 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${isSelected
              ? 'bg-surface-elevated border-primary/30'
              : 'bg-surface border-border'
              }`}
            aria-hidden="true"
          >
            <PlantIcon id={plant.id} />
          </div>

          <div className="flex flex-col gap-1.5">
            <h2 className="font-label text-label-lg text-text-primary leading-snug">
              {plantName}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {plant.sun === 'full' ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] leading-none">
                  <SunIcon />
                  <span>
                    {t.picker.sunFull} · {plant.sunlight_hours}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[12px] leading-none">
                  <PartialShadeIcon />
                  <span>
                    {t.picker.sunPartial} · {plant.sunlight_hours}
                  </span>
                </span>
              )}
            </div>
            <p className="font-body text-[14px] text-text-muted tabular-nums">
              {t.picker.minBagPrefix} {bagLabel}
            </p>
          </div>
        </button>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <AnimatePresence>
            {isSelected && (
              <m.span
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center"
                aria-hidden="true"
              >
                <Check size={14} weight="bold" />
              </m.span>
            )}
          </AnimatePresence>
          <button
            type="button"
            aria-expanded={isTipOpen}
            aria-label={`${t.picker.tipButtonAriaLabel} ${plantName}`}
            onClick={() => onToggleTip(plant.id)}
            className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-colors ${isTipOpen
              ? 'bg-accent text-on-accent'
              : 'bg-surface border border-border text-text-muted hover:text-accent'
              }`}
          >
            <Info size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {isTipOpen && (
          <m.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="rounded-lg bg-raised border border-line border-l-4 border-l-status-warning px-2.5 py-2 font-body text-[13px] leading-snug text-main"
          >
            {plant.tip.en}
          </m.p>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {isSelected && (
          <m.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="w-full h-10 rounded-full bg-surface-elevated border border-border flex items-center justify-between px-1"
          >
            <button
              type="button"
              onClick={() => onChangeQuantity(plant.id, -1)}
              aria-label={`${t.picker.decreaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
              className="w-9 h-9 rounded-full text-text-primary inline-flex items-center justify-center hover:bg-surface active:scale-90 font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              −
            </button>
            <span className="font-mono text-mono-md text-text-primary tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => onChangeQuantity(plant.id, 1)}
              aria-label={`${t.picker.increaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
              className="w-9 h-9 rounded-full text-text-primary inline-flex items-center justify-center hover:bg-surface active:scale-90 font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              +
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </m.article>
  );
}
