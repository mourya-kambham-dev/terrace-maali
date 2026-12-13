import { AnimatePresence, m } from 'framer-motion';
import { useLang } from '../context/LangContext';
import { ApiPlant, PlantId, SunlightBand } from '../types/garden';
import { PartialShadeIcon, PlantIcon, SunIcon } from './BrandMark';
import { MaterialIcon } from './MaterialIcon';

interface PlantCardProps {
  plant: ApiPlant;
  qty: number;
  isTipOpen: boolean;
  onTogglePlant: (id: PlantId) => void;
  onChangeQuantity: (id: PlantId, delta: number) => void;
  onToggleTip: (id: string) => void;
  minimal?: boolean;
  sunlightBand?: SunlightBand;
}

function getHumanCue(plant: ApiPlant, sunlightBand?: SunlightBand): { text: string; warn: boolean } {
  const needsSunWarn =
    (sunlightBand === 'partial' || sunlightBand === 'shade') && plant.sun === 'full';
  if (needsSunWarn) {
    return { text: 'Needs 6+ hrs sun', warn: true };
  }
  const sizeWord =
    plant.min_bag_size >= 15 ? 'Deep pot' : plant.min_bag_size >= 12 ? 'Medium pot' : 'Small pot';
  const easyWord = plant.tags.includes('tough') ? 'Easy' : plant.sun === 'partial' ? 'Partial sun' : 'Full sun';
  return { text: `${easyWord} · ${sizeWord}`, warn: false };
}

export function PlantCard({
  plant,
  qty,
  isTipOpen,
  onTogglePlant,
  onChangeQuantity,
  onToggleTip,
  minimal = false,
  sunlightBand,
}: PlantCardProps) {
  const { t } = useLang();
  const isSelected = qty > 0;
  const plantName = plant.name.en;
  const bagLabel = plant.recommended_container_id.replace('x', '×');
  const cue = getHumanCue(plant, sunlightBand);

  return (
    <m.article
      layout
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`relative rounded-xl p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-colors duration-150 ${
        isSelected ? 'warm-card-selected' : 'warm-card hover:border-primary'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onTogglePlant(plant.id)}
          className="text-left flex flex-col gap-2 flex-1 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
              isSelected
                ? 'bg-surface-elevated border-primary/30'
                : 'bg-surface border-border'
            }`}
            aria-hidden="true"
          >
            <PlantIcon id={plant.id} />
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-label text-label-lg text-text-primary leading-snug">
              {plantName}
            </h2>
            {minimal ? (
              <p
                className={`font-body text-[12px] leading-snug ${
                  cue.warn ? 'text-status-warning font-medium' : 'text-text-muted'
                }`}
              >
                {cue.text}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-1.5">
                  {plant.sun === 'full' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[12px] leading-tight">
                      <SunIcon />
                      <span>
                        {t.picker.sunFull} · {plant.sunlight_hours}
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[12px] leading-tight">
                      <PartialShadeIcon />
                      <span>
                        {t.picker.sunPartial} · {plant.sunlight_hours}
                      </span>
                    </span>
                  )}
                </div>
                <p className="font-body text-[13px] text-text-muted tabular-nums">
                  {t.picker.minBagPrefix} {bagLabel}
                </p>
              </>
            )}
          </div>
        </button>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <AnimatePresence mode="wait">
            {isSelected && (
              <m.span
                key="selected-check"
                initial={{ scale: 0.6, opacity: 0, filter: 'blur(4px)' }}
                animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                exit={{ scale: 0.6, opacity: 0, filter: 'blur(4px)' }}
                transition={{ duration: 0.18 }}
                className="confirm-pulse w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <MaterialIcon name="check" size={14} weight={700} />
              </m.span>
            )}
          </AnimatePresence>
          {(!minimal || isSelected) && (
            <button
              type="button"
              aria-expanded={isTipOpen}
              aria-label={`${t.picker.tipButtonAriaLabel} ${plantName}`}
              onClick={() => onToggleTip(plant.id)}
              className={`w-10 h-10 -mr-1 rounded-full inline-flex items-center justify-center transition-colors ${
                isTipOpen
                  ? 'bg-accent text-on-accent'
                  : 'bg-surface border border-border text-text-muted hover:text-accent'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={isTipOpen ? 'tip-close' : 'tip-info'}
                  initial={{ opacity: 0, scale: 0.75, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.75, filter: 'blur(4px)' }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center justify-center"
                >
                  <MaterialIcon name={isTipOpen ? 'close' : 'info'} size={17} weight={600} />
                </m.span>
              </AnimatePresence>
            </button>
          )}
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

      {/* Fixed-height bottom action slot prevents layout jump (Fitts' law 44px targets) */}
      <div className="min-h-[44px] flex items-center">
        {isSelected ? (
          <div className="confirm-pulse w-full min-h-[44px] rounded-xl bg-raised border border-primary/40 flex items-center justify-between p-1 gap-1">
            <button
              type="button"
              onClick={() => onChangeQuantity(plant.id, -1)}
              aria-label={`${t.picker.decreaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
              className="w-11 h-9 rounded-lg bg-surface border border-border text-text-primary inline-flex items-center justify-center hover:border-primary active:scale-90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <MaterialIcon name="remove" size={16} weight={600} />
            </button>
            <span className="font-mono text-[13px] font-semibold text-text-primary tabular-nums px-1">
              {qty} {qty === 1 ? t.picker.potLabel : t.picker.potsLabel}
            </span>
            <button
              type="button"
              onClick={() => onChangeQuantity(plant.id, 1)}
              aria-label={`${t.picker.increaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
              className="w-11 h-9 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center hover:bg-primary-hover active:scale-90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <MaterialIcon name="add" size={16} weight={600} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onTogglePlant(plant.id)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-surface-elevated border border-border font-label text-[13px] text-text-primary inline-flex items-center justify-center gap-1.5 hover:border-primary hover:bg-raised active:scale-[0.98] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <MaterialIcon name="add" size={16} weight={600} className="text-primary" />
            <span>{t.workspace.addPlantLabel.replace(/^\+\s*/, '')}</span>
          </button>
        )}
      </div>
    </m.article>
  );
}
