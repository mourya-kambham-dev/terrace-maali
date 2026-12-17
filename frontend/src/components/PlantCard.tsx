import { AnimatePresence, m } from 'framer-motion';
import { useState } from 'react';
import { useLang } from '../context/LangContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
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

function getSunWarning(plant: ApiPlant, sunlightBand?: SunlightBand): string | null {
  if ((sunlightBand === 'partial' || sunlightBand === 'shade') && plant.sun === 'full') {
    return `Needs 6+ hrs sun`;
  }
  return null;
}

export function PlantCard({
  plant,
  qty,
  isTipOpen,
  onTogglePlant,
  onChangeQuantity,
  onToggleTip,
  sunlightBand,
}: PlantCardProps) {
  const { t } = useLang();
  const [imgFailed, setImgFailed] = useState(false);
  const isSelected = qty > 0;
  const plantName = plant.name.en;
  const bagLabel = plant.recommended_container_id.replace('x', '×');
  const visual = PLANT_VISUALS[plant.id];
  const sunWarning = getSunWarning(plant, sunlightBand);

  return (
    <m.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`group relative rounded-2xl overflow-hidden flex flex-col justify-between transition-colors duration-150 ${
        isSelected ? 'warm-card-selected' : 'warm-card hover:border-primary'
      }`}
    >
      {/* Top Botanical Media Frame + Slide-Up Text Area */}
      <div className="relative flex-1 flex flex-col overflow-hidden">
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onTogglePlant(plant.id)}
          className="w-full text-left block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div className="relative w-full aspect-[16/10] bg-[#0A1615] overflow-hidden border-b border-border/60">
            {visual && !imgFailed ? (
              <img
                src={visual.photoUrl}
                alt={plantName}
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${
                  visual?.accentBg ?? 'from-primary/20 to-secondary/20'
                } flex items-center justify-center`}
              >
                <PlantIcon id={plant.id} />
              </div>
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25"
              aria-hidden="true"
            />

            {/* Top Row: Category & Selected Check */}
            <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
              <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 font-mono text-[10px] uppercase tracking-wider text-white/90">
                {visual?.categoryLabel ?? (plant.tags[1] || 'Crop')}
              </span>
              <AnimatePresence mode="wait">
                {isSelected && (
                  <m.span
                    key="selected-check"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="confirm-pulse w-6 h-6 rounded-full bg-primary text-on-primary shadow flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <MaterialIcon name="check" size={14} weight={700} />
                  </m.span>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Overlay: Sun Badge + Harvest Window */}
            <div className="absolute bottom-2 inset-x-2.5 flex items-center justify-between gap-1.5">
              {plant.sun === 'full' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-badge-sun-bg text-badge-sun-text font-label text-[11px] leading-tight shadow-sm">
                  <SunIcon />
                  <span>{plant.sunlight_hours}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-badge-shade-bg text-badge-shade-text font-label text-[11px] leading-tight shadow-sm">
                  <PartialShadeIcon />
                  <span>{plant.sunlight_hours}</span>
                </span>
              )}

              {plant.days_to_harvest && (
                <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 font-mono text-[10px] text-white tabular-nums">
                  {plant.days_to_harvest}
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Body Content */}
        <div className="p-3.5 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onTogglePlant(plant.id)}
              className="text-left flex-1 min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent rounded"
            >
              <h2 className="font-title text-[16px] font-bold text-text-primary leading-snug truncate">
                {plantName}
              </h2>
              {plant.botanical_name && (
                <p className="font-body italic text-[11px] text-text-muted truncate">
                  {plant.botanical_name}
                </p>
              )}
            </button>

            <button
              type="button"
              aria-expanded={isTipOpen}
              aria-label={`${t.picker.tipButtonAriaLabel} ${plantName}`}
              onClick={() => onToggleTip(plant.id)}
              className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors ${
                isTipOpen
                  ? 'bg-accent text-on-accent'
                  : 'bg-raised border border-border text-text-muted hover:text-primary hover:border-primary'
              }`}
              title="Grow guide & care specs"
            >
              <MaterialIcon name="info" size={16} weight={600} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[12px] font-mono text-text-muted tabular-nums">
            <span className="inline-flex items-center gap-1">
              <MaterialIcon name="shopping_bag" size={13} className="text-accent-text" />
              <span>{bagLabel}&quot; bag</span>
            </span>
            {sunWarning ? (
              <span className="font-label text-[11px] text-status-warning inline-flex items-center gap-0.5">
                <MaterialIcon name="warning" size={12} />
                <span>{sunWarning}</span>
              </span>
            ) : (
              <span className="font-label text-[11px] text-accent-text">
                {plant.difficulty ?? 'Easy'}
              </span>
            )}
          </div>
        </div>

        {/* Slide-Up Text Area */}
        <AnimatePresence initial={false}>
          {isTipOpen && (
            <m.div
              initial={{ y: '55%', opacity: 0.92 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '55%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="absolute inset-0 z-10 bg-surface border-b border-border/60 p-3.5 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0 flex-1">
                  <h2 className="font-title text-[16px] font-bold text-text-primary leading-snug truncate">
                    {plantName}
                  </h2>
                  {plant.botanical_name && (
                    <p className="font-body italic text-[11px] text-text-muted truncate">
                      {plant.botanical_name}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  aria-expanded={isTipOpen}
                  aria-label={`${t.picker.tipButtonAriaLabel} ${plantName}`}
                  onClick={() => onToggleTip(plant.id)}
                  className="w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 bg-accent text-on-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                  title="Close grow guide"
                >
                  <MaterialIcon name="close" size={16} weight={600} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 text-[12px] font-mono text-text-muted tabular-nums shrink-0">
                <span className="inline-flex items-center gap-1">
                  <MaterialIcon name="shopping_bag" size={13} className="text-accent-text" />
                  <span>{bagLabel}&quot; bag</span>
                </span>
                {sunWarning ? (
                  <span className="font-label text-[11px] text-status-warning inline-flex items-center gap-0.5">
                    <MaterialIcon name="warning" size={12} />
                    <span>{sunWarning}</span>
                  </span>
                ) : (
                  <span className="font-label text-[11px] text-accent-text">
                    {plant.difficulty ?? 'Easy'}
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto rounded-xl bg-raised border border-border p-2.5 flex flex-col gap-1.5 text-[12px] leading-snug">
                <p className="font-body text-text-primary">{plant.tip.en}</p>
                {plant.watering_cadence && (
                  <div className="font-body text-text-muted">
                    <strong className="font-label text-text-primary">Water:</strong>{' '}
                    {plant.watering_cadence}
                  </div>
                )}
                {plant.spacing_note && (
                  <div className="font-body text-text-muted">
                    <strong className="font-label text-text-primary">Spacing:</strong>{' '}
                    {plant.spacing_note}
                  </div>
                )}
                {plant.companions && plant.companions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    <span className="font-label text-[11px] text-text-muted">Pairs with:</span>
                    {plant.companions.map((comp) => (
                      <span
                        key={comp}
                        className="px-1.5 py-0.5 rounded bg-surface border border-border font-label text-[10px] text-text-primary"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fixed-height bottom action slot */}
      <div className="px-3.5 pb-3.5 pt-0.5 min-h-[46px] flex items-center">
        {isSelected ? (
          <div className="confirm-pulse w-full min-h-[42px] rounded-xl bg-raised border border-primary/40 flex items-center justify-between p-1 gap-1">
            <button
              type="button"
              onClick={() => onChangeQuantity(plant.id, -1)}
              aria-label={`${t.picker.decreaseQtyPrefix} ${plantName} ${t.picker.qtySuffix}`}
              className="w-10 h-8 rounded-lg bg-surface border border-border text-text-primary inline-flex items-center justify-center hover:border-primary active:scale-90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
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
              className="w-10 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center hover:bg-primary-hover active:scale-90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <MaterialIcon name="add" size={16} weight={600} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onTogglePlant(plant.id)}
            className="w-full min-h-[42px] px-3 rounded-xl bg-surface-elevated border border-border font-label text-[13px] text-text-primary inline-flex items-center justify-center gap-1.5 hover:border-primary hover:bg-raised active:scale-[0.98] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <MaterialIcon name="add" size={16} weight={600} className="text-primary" />
            <span>{t.workspace.addPlantLabel.replace(/^\+\s*/, '')}</span>
          </button>
        )}
      </div>
    </m.article>
  );
}
