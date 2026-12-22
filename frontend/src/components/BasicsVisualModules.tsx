import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import {
  ContainerDepth,
  ContainerType,
  SeasonType,
  SoilPresetId,
  useTerracePlan,
  WaterContainerType,
} from '../context/TerracePlanContext';
import { PLANT_VISUALS } from '../data/plantPhotos';
import { BasicsInteractiveLab } from './BasicsInteractiveLab';
import { MaterialIcon } from './MaterialIcon';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const GUIDE_PHOTOS = {
  fullSunTerrace:
    'https://images.unsplash.com/photo-1784434555998-5dcb6c4c2bb9?auto=format&fit=crop&w=1200&q=80',
  partialShadeTerrace:
    'https://images.unsplash.com/photo-1692964298713-d806c371eca1?auto=format&fit=crop&w=1200&q=80',
  containers:
    'https://images.unsplash.com/photo-1795370556091-adf56084dba5?auto=format&fit=crop&w=1200&q=80',
  soilMix:
    'https://images.unsplash.com/photo-1668888501413-4cbcfe853442?auto=format&fit=crop&w=900&q=80',
  handsSoil:
    'https://images.unsplash.com/photo-1763639522234-529d4d70a892?auto=format&fit=crop&w=900&q=80',
  watering:
    'https://images.unsplash.com/photo-1515150144380-bca9f1650ed9?auto=format&fit=crop&w=1000&q=80',
  seedlings:
    'https://images.unsplash.com/photo-1743012249840-12390e07ba2c?auto=format&fit=crop&w=1000&q=80',
  leafCheck:
    'https://images.unsplash.com/photo-1495287949939-c5d3daf1cab4?auto=format&fit=crop&w=1000&q=80',
  saplings:
    'https://images.unsplash.com/photo-1771868978827-12ecd5507173?auto=format&fit=crop&w=1000&q=80',
  nursery:
    'https://images.unsplash.com/photo-1534811939961-e17907ba11c4?auto=format&fit=crop&w=1000&q=80',
  buyingTools:
    'https://images.unsplash.com/photo-1566739262189-95a0af45c272?auto=format&fit=crop&w=900&q=80',
} as const;

/* -------------------------------------------------------------------------- */
/* 1. SUN (SUNLIGHT & PLACEMENT)                                              */
/* -------------------------------------------------------------------------- */
interface CropGuideItem {
  id: string;
  name: string;
  potSize: string;
  watering: string;
  harvest: string;
}

const FULL_SUN_CROPS: CropGuideItem[] = [
  { id: 'tomato', name: 'Tomato', potSize: '12×12" pot', watering: 'Every morning', harvest: '60–75 days' },
  { id: 'chilli', name: 'Chilli', potSize: '12×12" pot', watering: 'Every morning', harvest: '65–80 days' },
  { id: 'brinjal', name: 'Brinjal', potSize: '15×15" pot', watering: 'Every morning', harvest: '70–85 days' },
  { id: 'okra', name: 'Okra', potSize: '15×15" pot', watering: 'Daily in summer', harvest: '50–60 days' },
];

const PARTIAL_SHADE_CROPS: CropGuideItem[] = [
  { id: 'coriander', name: 'Coriander', potSize: '9×9" pot', watering: 'Light daily mist', harvest: '30–40 days' },
  { id: 'spinach', name: 'Spinach', potSize: '9×9" pot', watering: 'Every 1–2 days', harvest: '35–45 days' },
  { id: 'mint', name: 'Mint', potSize: '9×9" pot', watering: 'Keep evenly moist', harvest: '30–40 days' },
  { id: 'fenugreek', name: 'Methi', potSize: '9×9" pot', watering: 'Light daily mist', harvest: '25–30 days' },
];

export function SunFinderVisual({ compact = false }: { compact?: boolean }) {
  const shouldReduceMotion = useReducedMotion();
  const { sunHours, toggleSunHour, setSunZone, terraceCrops, toggleTerraceCrop } = useTerracePlan();
  const [selectedCropId, setSelectedCropId] = useState<string>('tomato');

  const zone: 'sun' | 'shade' = sunHours.length >= 2 ? 'sun' : 'shade';
  const crops = zone === 'sun' ? FULL_SUN_CROPS : PARTIAL_SHADE_CROPS;
  const activeCrop = crops.find((c) => c.id === selectedCropId) ?? crops[0];
  const sunPercent = Math.round((sunHours.length / 3) * 100);

  return (
    <div className="guide-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Terrace Sun Hero */}
      <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <m.img
            key={zone}
            src={zone === 'sun' ? GUIDE_PHOTOS.fullSunTerrace : GUIDE_PHOTOS.partialShadeTerrace}
            alt={zone === 'sun' ? 'Sunny terrace garden' : 'Shaded terrace garden'}
            initial={shouldReduceMotion ? false : { opacity: 0.4, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(14, 27, 26, 0.92) 0%, rgba(14, 27, 26, 0.5) 48%, rgba(14, 27, 26, 0.08) 100%)',
          }}
        />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-[11.5px] mb-1.5">
            <MaterialIcon name={zone === 'sun' ? 'wb_sunny' : 'partly_cloudy_day'} size={14} />
            <span>{zone === 'sun' ? 'Sunny Spot · 6+ hrs' : 'Light Shade · 3–5 hrs'}</span>
          </span>
          <p className="font-body text-[13.5px] text-white leading-snug">
            {zone === 'sun'
              ? 'Put tall fruiting pots on the sunniest side of your terrace.'
              : 'Keep leafy herbs in morning sun or tucked behind taller plants.'}
          </p>
        </div>
      </div>

      {/* Daylight Timeline + Crop Mini-Dashboard */}
      <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="guide-subcard rounded-xl p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-label text-[12.5px] text-text-main inline-flex items-center gap-1.5">
              <MaterialIcon name="schedule" size={16} className="text-primary" />
              <span>Daylight Timeline (tap sunny hours)</span>
            </span>
            <span className="font-mono text-[11.5px] font-bold text-secondary tabular-nums">
              {sunHours.length}/3 slots ({zone === 'sun' ? '6+ hrs' : '3–5 hrs'})
            </span>
          </div>

          {/* Visual Daylight Timeline Bar */}
          <div className="w-full h-2 rounded-full bg-surface border border-line overflow-hidden">
            <m.div
              animate={{ width: `${Math.max(12, sunPercent)}%` }}
              transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 26 }}
              className="h-full rounded-full bg-gradient-to-r from-tertiary via-primary to-secondary"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {['9 AM', '1 PM', '4 PM'].map((hour) => {
              const active = sunHours.includes(hour);
              return (
                <button
                  key={hour}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSunHour(hour)}
                  className={`py-2 px-2.5 rounded-lg font-label text-[12.5px] border inline-flex items-center justify-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface text-text-main border-line hover:border-primary'
                  }`}
                >
                  <MaterialIcon name={active ? 'wb_sunny' : 'wb_cloudy'} size={15} />
                  <span>{hour}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setSunZone('sun');
                setSelectedCropId(FULL_SUN_CROPS[0].id);
              }}
              className={`py-1.5 px-3 rounded-lg font-label text-[12px] border inline-flex items-center justify-center gap-1.5 transition-colors ${
                zone === 'sun'
                  ? 'bg-primary/12 text-primary border-primary'
                  : 'bg-surface text-text-muted border-line hover:border-primary'
              }`}
            >
              <MaterialIcon name="wb_sunny" size={14} />
              <span>Sunny Spot (6+ hrs)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSunZone('shade');
                setSelectedCropId(PARTIAL_SHADE_CROPS[0].id);
              }}
              className={`py-1.5 px-3 rounded-lg font-label text-[12px] border inline-flex items-center justify-center gap-1.5 transition-colors ${
                zone === 'shade'
                  ? 'bg-secondary/15 text-secondary border-secondary'
                  : 'bg-surface text-text-muted border-line hover:border-secondary'
              }`}
            >
              <MaterialIcon name="partly_cloudy_day" size={14} />
              <span>Light Shade (3–5 hrs)</span>
            </button>
          </div>
        </div>

        {!compact && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              {crops.map((crop) => {
                const isSelected = activeCrop.id === crop.id;
                const isAdded = terraceCrops.includes(crop.id);
                return (
                  <button
                    key={crop.id}
                    type="button"
                    onClick={() => setSelectedCropId(crop.id)}
                    className={`text-left rounded-xl p-2 border transition-all flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-surface border-primary shadow-sm ring-1 ring-primary/30'
                        : 'guide-subcard hover:border-primary'
                    }`}
                  >
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-raised">
                      <img
                        src={PLANT_VISUALS[crop.id]?.photoUrl}
                        alt={crop.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      {isAdded && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-[10px] inline-flex items-center gap-0.5">
                          <MaterialIcon name="check" size={11} />
                          <span>Added</span>
                        </span>
                      )}
                    </div>
                    <span className="font-label text-[12.5px] text-text-main px-0.5">
                      {crop.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Crop Mini-Dashboard */}
            <div className="guide-subcard rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <div className="font-title text-[14.5px] text-text-main inline-flex items-center gap-1.5">
                  <MaterialIcon name="eco" size={16} className="text-secondary" />
                  <span>{activeCrop.name} Care Snapshot</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-label text-text-muted">
                  <span className="px-2 py-0.5 rounded-md bg-surface border border-line inline-flex items-center gap-1">
                    <MaterialIcon name="potted_plant" size={13} />
                    <span>{activeCrop.potSize}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-surface border border-line inline-flex items-center gap-1">
                    <MaterialIcon name="water_drop" size={13} />
                    <span>{activeCrop.watering}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-surface border border-line inline-flex items-center gap-1">
                    <MaterialIcon name="event_available" size={13} />
                    <span>{activeCrop.harvest}</span>
                  </span>
                </div>
              </div>

              <m.button
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                onClick={() => toggleTerraceCrop(activeCrop.id)}
                className={`px-3.5 py-2 rounded-xl font-label text-[12.5px] border inline-flex items-center gap-1.5 transition-colors ${
                  terraceCrops.includes(activeCrop.id)
                    ? 'bg-secondary text-on-secondary border-secondary'
                    : 'bg-primary text-on-primary border-primary hover:bg-primary-hover'
                }`}
              >
                <MaterialIcon
                  name={terraceCrops.includes(activeCrop.id) ? 'check' : 'add'}
                  size={15}
                />
                <span>
                  {terraceCrops.includes(activeCrop.id) ? 'Added to Terrace' : 'Add to Terrace'}
                </span>
              </m.button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. CONTAINERS (TOP FILTER BAR + VISUAL DEPTH COMPARISON CARDS)             */
/* -------------------------------------------------------------------------- */
export function ContainerDrainageVisual() {
  const { containerType, setContainerType, depth, setDepth } = useTerracePlan();

  const containerTypes: {
    id: ContainerType;
    label: string;
    icon: string;
    weightRating: string;
    drainageTip: string;
  }[] = [
    {
      id: 'grow_bags',
      label: 'Grow Bags',
      icon: 'shopping_bag',
      weightRating: 'Ultra-Light (Roof-Friendly)',
      drainageTip: 'Side-bottom drain holes stay open; rest on brick or drain-cell risers.',
    },
    {
      id: 'terracotta',
      label: 'Terracotta',
      icon: 'potted_plant',
      weightRating: 'Heavy (Place Near Walls)',
      drainageTip: 'Porous clay cools roots fast; place a saucer or riser underneath.',
    },
    {
      id: 'buckets',
      label: 'Recycled Buckets',
      icon: 'inventory_2',
      weightRating: 'Medium Weight',
      drainageTip: 'Drill 5–6 holes around the lower side wall and raise on two bricks.',
    },
    {
      id: 'self_watering',
      label: 'Self-Watering',
      icon: 'water_drop',
      weightRating: 'Medium Weight',
      drainageTip: 'Built-in overflow hole prevents soggy roots during heavy rain.',
    },
  ];

  const depthSpecs: Record<
    ContainerDepth,
    { label: string; inches: string; fillTip: string; crops: { id: string; name: string }[] }
  > = {
    shallow: {
      label: '6–8" Shallow',
      inches: '6–8 in',
      fillTip: 'Fill completely with light mix—ideal for quick leafy greens.',
      crops: [
        { id: 'coriander', name: 'Coriander' },
        { id: 'spinach', name: 'Spinach' },
        { id: 'mint', name: 'Mint' },
        { id: 'fenugreek', name: 'Methi' },
      ],
    },
    medium: {
      label: '10–12" Medium',
      inches: '10–12 in',
      fillTip: 'Great all-rounder depth for daily fruiting vegetables.',
      crops: [
        { id: 'tomato', name: 'Tomato' },
        { id: 'chilli', name: 'Chilli' },
        { id: 'radish', name: 'Radish' },
        { id: 'marigold', name: 'Marigold' },
      ],
    },
    deep: {
      label: '14"+ Deep',
      inches: '14+ in',
      fillTip: 'Line bottom 25% with dry twigs & leaves to save soil and boost drainage.',
      crops: [
        { id: 'brinjal', name: 'Brinjal' },
        { id: 'okra', name: 'Okra' },
        { id: 'tomato', name: 'Tomato' },
        { id: 'chilli', name: 'Chilli' },
      ],
    },
  };

  const activeType = containerTypes.find((t) => t.id === containerType) ?? containerTypes[0];
  const activeDepth = depthSpecs[depth];

  return (
    <div className="guide-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
      {/* Top Filter Bar */}
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {containerTypes.map((item) => {
            const active = containerType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setContainerType(item.id)}
                className={`py-2.5 px-3 rounded-xl font-label text-[12.5px] border inline-flex items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-primary text-on-primary border-primary'
                    : 'guide-subcard text-text-main hover:border-primary'
                }`}
              >
                <MaterialIcon name={item.icon} size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(['shallow', 'medium', 'deep'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDepth(d)}
              className={`py-2 px-3 rounded-xl font-label text-[12px] border transition-colors ${
                depth === d
                  ? 'bg-secondary text-on-secondary border-secondary'
                  : 'guide-subcard text-text-main hover:border-secondary'
              }`}
            >
              {depthSpecs[d].label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="guide-subcard rounded-xl p-4 flex flex-col gap-1.5">
          <span className="font-label text-[11px] uppercase tracking-wider text-text-muted inline-flex items-center gap-1">
            <MaterialIcon name="scale" size={14} className="text-secondary" />
            <span>Terrace Weight Rating</span>
          </span>
          <div className="font-title text-[15px] text-text-main">{activeType.weightRating}</div>
          <p className="font-body text-[12.5px] text-text-muted">
            Selected: {activeType.label} ({activeDepth.inches})
          </p>
        </div>

        <div className="guide-subcard rounded-xl p-4 flex flex-col gap-1.5">
          <span className="font-label text-[11px] uppercase tracking-wider text-text-muted inline-flex items-center gap-1">
            <MaterialIcon name="water_drop" size={14} className="text-primary" />
            <span>Drainage &amp; Slab Tip</span>
          </span>
          <p className="font-body text-[12.5px] text-text-main leading-snug">
            {activeType.drainageTip}
          </p>
        </div>

        <div className="guide-subcard rounded-xl p-4 flex flex-col gap-1.5">
          <span className="font-label text-[11px] uppercase tracking-wider text-text-muted inline-flex items-center gap-1">
            <MaterialIcon name="straighten" size={14} className="text-secondary" />
            <span>Depth &amp; Fill Tip</span>
          </span>
          <p className="font-body text-[12.5px] text-text-main leading-snug">
            {activeDepth.fillTip}
          </p>
        </div>
      </div>

      {/* Matching Crops Grid */}
      <div className="flex flex-col gap-2.5">
        <h3 className="font-headline text-title-md text-text-main">
          Best Crops for {activeDepth.label} {activeType.label}
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {activeDepth.crops.map((crop) => (
            <div key={crop.id} className="guide-subcard rounded-xl p-2.5 flex flex-col gap-1.5">
              <div className="w-full aspect-square rounded-lg overflow-hidden bg-raised">
                <img
                  src={PLANT_VISUALS[crop.id]?.photoUrl}
                  alt={crop.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-label text-[12.5px] text-text-main">{crop.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. SOIL (INTERACTIVE RATIO BAR + LIVE BREAKDOWN + LAB)                     */
/* -------------------------------------------------------------------------- */
const SOIL_PRESETS: Record<
  SoilPresetId,
  { label: string; cocopeat: number; compost: number; soil: number; desc: string }
> = {
  standard: {
    label: 'Standard Veggie Mix',
    cocopeat: 30,
    compost: 30,
    soil: 40,
    desc: 'Balanced everyday mix for tomatoes, chillies, and brinjal.',
  },
  herb: {
    label: 'Fast-Draining Herb Mix',
    cocopeat: 40,
    compost: 30,
    soil: 30,
    desc: 'Extra airy blend so coriander, mint, and methi roots never sit in soggy soil.',
  },
  lightweight: {
    label: 'Lightweight Terrace Mix',
    cocopeat: 45,
    compost: 30,
    soil: 25,
    desc: 'Minimal soil/perlite keeps big 15" grow bags light on your terrace roof.',
  },
};

const SOIL_CHECKLIST = [
  { id: 'squeeze', label: 'Squeeze test: feels like a wrung-out sponge' },
  { id: 'soak', label: 'Cocopeat soaked & fluffed before mixing' },
  { id: 'drain', label: 'Drainage holes clear at the bottom of the pot' },
];

export function SoilLabVisual() {
  const { soilPreset, setSoilPreset, soilChecks, toggleSoilCheck, potCount } = useTerracePlan();
  const current = SOIL_PRESETS[soilPreset];
  const totalLiters = potCount * 22;

  const cocoLiters = Math.round((totalLiters * current.cocopeat) / 100);
  const compostLiters = Math.round((totalLiters * current.compost) / 100);
  const soilLiters = totalLiters - cocoLiters - compostLiters;

  return (
    <div className="flex flex-col gap-5">
      <div className="guide-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-headline text-title-md text-text-main">{current.label}</h3>
            <p className="font-body text-[13px] text-text-muted">{current.desc}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-[11.5px] tabular-nums">
            For {potCount} pots (~{totalLiters} L)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(['standard', 'herb', 'lightweight'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSoilPreset(id)}
              className={`py-2.5 px-3 rounded-xl font-label text-[12.5px] border inline-flex items-center justify-center gap-1.5 transition-colors ${
                soilPreset === id
                  ? 'bg-primary text-on-primary border-primary'
                  : 'guide-subcard text-text-main hover:border-primary'
              }`}
            >
              <MaterialIcon name="compost" size={15} />
              <span>{SOIL_PRESETS[id].label}</span>
            </button>
          ))}
        </div>

        {/* Interactive 3-Part Ratio Bar + Labeled Legend Chips */}
        <div className="guide-subcard rounded-xl p-4 flex flex-col gap-3">
          <div className="w-full h-4 rounded-full overflow-hidden flex border border-line">
            <div
              style={{ width: `${current.cocopeat}%` }}
              className="bg-tertiary transition-all duration-300"
              title="Cocopeat"
            />
            <div
              style={{ width: `${current.compost}%` }}
              className="bg-secondary transition-all duration-300"
              title="Compost"
            />
            <div
              style={{ width: `${current.soil}%` }}
              className="bg-primary transition-all duration-300"
              title="Garden Soil or Perlite"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px] font-label">
            <div className="rounded-lg bg-surface border border-line px-3 py-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-text-main">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
                Cocopeat ({current.cocopeat}%)
              </span>
              <span className="font-mono font-bold text-text-main tabular-nums">{cocoLiters} L</span>
            </div>
            <div className="rounded-lg bg-surface border border-line px-3 py-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-text-main">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                Compost ({current.compost}%)
              </span>
              <span className="font-mono font-bold text-text-main tabular-nums">{compostLiters} L</span>
            </div>
            <div className="rounded-lg bg-surface border border-line px-3 py-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-text-main">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                Soil/Perlite ({current.soil}%)
              </span>
              <span className="font-mono font-bold text-text-main tabular-nums">{soilLiters} L</span>
            </div>
          </div>
        </div>

        {/* 3-Item Quick Soil Check */}
        <div className="flex flex-col gap-2">
          <span className="font-label text-[12px] text-text-muted">Quick Soil Check</span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {SOIL_CHECKLIST.map((item) => {
              const checked = soilChecks.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleSoilCheck(item.id)}
                  className={`text-left px-3 py-2.5 rounded-xl border font-label text-[12px] flex items-start gap-2 transition-colors ${
                    checked
                      ? 'bg-secondary/15 border-secondary text-text-main'
                      : 'guide-subcard text-text-main hover:border-primary'
                  }`}
                >
                  <span
                    className={`w-4 h-4 mt-0.5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                      checked
                        ? 'bg-secondary border-secondary text-on-secondary'
                        : 'bg-surface border-line text-transparent'
                    }`}
                  >
                    <MaterialIcon name="check" size={12} />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <BasicsInteractiveLab />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. WATERING (TODAY'S WATERING CARD + FINGER-TEST HELPER)                   */
/* -------------------------------------------------------------------------- */
type FingerFeel = 'dry' | 'damp' | 'soggy';

export function WateringSeedsVisual() {
  const { season, setSeason, wateringPotType, setWateringPotType } = useTerracePlan();
  const [feel, setFeel] = useState<FingerFeel>('dry');

  const scheduleMap: Record<SeasonType, Record<WaterContainerType, { freq: string; time: string }>> = {
    summer: {
      grow_bags: { freq: 'Once daily (twice on 40°C+ days)', time: '6:00–8:30 AM' },
      terracotta: { freq: 'Every morning + light evening check', time: '6:00–8:30 AM' },
      self_watering: { freq: 'Refill reservoir every 2–3 days', time: 'Anytime morning' },
    },
    monsoon: {
      grow_bags: { freq: 'Only if no rain for 2+ days', time: 'Morning check' },
      terracotta: { freq: 'Every 2–3 days if sheltered', time: 'Morning check' },
      self_watering: { freq: 'Drain excess tray water after rain', time: 'After heavy rain' },
    },
    winter: {
      grow_bags: { freq: 'Every 2 days', time: '8:00–10:00 AM' },
      terracotta: { freq: 'Every 2–3 days', time: '8:00–10:00 AM' },
      self_watering: { freq: 'Refill reservoir every 4–5 days', time: 'Morning' },
    },
  };

  const feelAdvice: Record<FingerFeel, { badge: string; badgeClass: string; text: string }> = {
    dry: {
      badge: 'Water Now',
      badgeClass: 'bg-primary text-on-primary',
      text: 'Soil feels dry and dusty 2 inches deep—water slowly until a few drops exit the base.',
    },
    damp: {
      badge: 'Wait Until Tomorrow',
      badgeClass: 'bg-secondary text-on-secondary',
      text: 'Soil feels cool and lightly damp like a wrung sponge—your roots have enough moisture.',
    },
    soggy: {
      badge: 'Skip & Check Holes',
      badgeClass: 'bg-status-error text-white',
      text: 'Soil is wet and muddy—skip watering for 2 days and clear bottom drainage holes.',
    },
  };

  const currentSchedule = scheduleMap[season][wateringPotType];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left 6 cols: Today's Watering Card */}
      <div className="lg:col-span-6 guide-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted inline-flex items-center gap-1">
              <MaterialIcon name="water_drop" size={14} className="text-primary" />
              <span>Today&apos;s Watering Card</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-[11px] capitalize">
              {season}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['summer', 'monsoon', 'winter'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                className={`py-2 px-2.5 rounded-xl font-label text-[12.5px] border capitalize transition-colors ${
                  season === s
                    ? 'bg-primary text-on-primary border-primary'
                    : 'guide-subcard text-text-main hover:border-primary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'grow_bags', label: 'Grow Bags' },
              { id: 'terracotta', label: 'Terracotta' },
              { id: 'self_watering', label: 'Self-Watering' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setWateringPotType(p.id as WaterContainerType)}
                className={`py-1.5 px-2 rounded-xl font-label text-[12px] border transition-colors ${
                  wateringPotType === p.id
                    ? 'bg-secondary text-on-secondary border-secondary'
                    : 'guide-subcard text-text-main hover:border-secondary'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="guide-subcard rounded-xl p-4 flex items-center gap-4">
          <img
            src={GUIDE_PHOTOS.watering}
            alt="Watering plants gently"
            loading="lazy"
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-line"
          />
          <div className="flex flex-col gap-0.5">
            <div className="font-label text-[12px] text-secondary">
              Best window: {currentSchedule.time}
            </div>
            <div className="font-title text-[15px] text-text-main">{currentSchedule.freq}</div>
          </div>
        </div>
      </div>

      {/* Right 6 cols: Interactive Finger-Test Helper */}
      <div className="lg:col-span-6 guide-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              2-Inch Finger Test
            </span>
            <h3 className="font-headline text-title-md text-text-main">
              Top 2 inches feel...
            </h3>
          </div>
          <span className={`px-2.5 py-1 rounded-full font-label text-[11.5px] ${feelAdvice[feel].badgeClass}`}>
            {feelAdvice[feel].badge}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(['dry', 'damp', 'soggy'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFeel(f)}
              className={`py-2.5 rounded-xl font-label text-[12.5px] border capitalize transition-colors ${
                feel === f
                  ? 'bg-primary text-on-primary border-primary'
                  : 'guide-subcard text-text-main hover:border-primary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="guide-subcard rounded-xl p-4 flex items-center gap-3.5">
          <img
            src={GUIDE_PHOTOS.seedlings}
            alt="Healthy seedlings in moist soil"
            loading="lazy"
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-line"
          />
          <p className="font-body text-[13px] text-text-main leading-snug">
            {feelAdvice[feel].text}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. PESTS (SYMPTOM TILES + SCANNABLE DIY RECIPE CARD)                       */
/* -------------------------------------------------------------------------- */
const PEST_SYMPTOMS = [
  {
    id: 'aphids',
    title: 'Curled Leaves / Aphids',
    icon: 'pest_control',
    severity: 'Common',
    ingredients: 'Cold-pressed neem oil + mild liquid soap',
    ratio: '1 tsp neem oil + 3 drops soap in 1 L water',
    timing: 'Spray leaf undersides at sunset every 5–7 days',
  },
  {
    id: 'powdery',
    title: 'White Powdery Spots',
    icon: 'blur_on',
    severity: 'Fungal',
    ingredients: 'Baking soda + clean water',
    ratio: '1 tsp baking soda in 1 L water',
    timing: 'Mist leaves in morning & trim crowded lower leaves',
  },
  {
    id: 'holes',
    title: 'Holes in Leaves',
    icon: 'bug_report',
    severity: 'Chewing Pest',
    ingredients: 'Wood ash or diluted neem oil',
    ratio: 'Light pinch of wood ash or 1 tsp/L neem spray',
    timing: 'Hand-pick caterpillars at dusk, then mist',
  },
  {
    id: 'mealybugs',
    title: 'Ants & Mealybugs',
    icon: 'coronavirus',
    severity: 'Sticky Clusters',
    ingredients: 'Mild soapy water + neem oil',
    ratio: '5 drops soap in 1 L water, followed by neem spray',
    timing: 'Wipe white clusters gently, then spray at dusk',
  },
] as const;

export function PestCareVisual() {
  const [selectedId, setSelectedId] = useState<string>('aphids');
  const { savedRemedies, toggleSavedRemedy } = useTerracePlan();
  const active = PEST_SYMPTOMS.find((p) => p.id === selectedId) ?? PEST_SYMPTOMS[0];
  const isSaved = savedRemedies.includes(active.id);

  return (
    <div className="guide-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {PEST_SYMPTOMS.map((item) => {
          const isSelected = item.id === active.id;
          const saved = savedRemedies.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`text-left p-3 rounded-xl border flex flex-col justify-between gap-2 transition-colors ${
                isSelected
                  ? 'bg-primary text-on-primary border-primary shadow-sm'
                  : 'guide-subcard text-text-main hover:border-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <MaterialIcon name={item.icon} size={18} />
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-label ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-surface border border-line text-text-muted'
                  }`}
                >
                  {item.severity}
                </span>
              </div>
              <div className="font-label text-[12.5px] leading-snug">{item.title}</div>
              {saved && (
                <span className="text-[10.5px] font-label inline-flex items-center gap-0.5 opacity-90">
                  <MaterialIcon name="check" size={12} />
                  <span>Saved</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Scannable DIY Remedy Recipe Card */}
      <div className="guide-subcard rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <img
          src={GUIDE_PHOTOS.leafCheck}
          alt="Inspecting green leaves"
          loading="lazy"
          className="md:col-span-3 w-full h-36 md:h-full rounded-xl object-cover border border-line"
        />
        <div className="md:col-span-9 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-headline text-title-md text-text-main">{active.title} Recipe</h3>
            <button
              type="button"
              onClick={() => toggleSavedRemedy(active.id)}
              className={`px-3.5 py-1.5 rounded-xl font-label text-[12.5px] border inline-flex items-center gap-1.5 transition-colors ${
                isSaved
                  ? 'bg-secondary text-on-secondary border-secondary'
                  : 'bg-surface text-text-main border-line hover:border-primary'
              }`}
            >
              <MaterialIcon name={isSaved ? 'bookmark_added' : 'bookmark_add'} size={15} />
              <span>{isSaved ? 'Remedy Saved' : 'Save Remedy'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12.5px]">
            <div className="rounded-lg bg-surface border border-line p-2.5">
              <div className="font-label text-[11px] text-text-muted uppercase">Ingredients</div>
              <div className="font-body text-text-main mt-0.5">{active.ingredients}</div>
            </div>
            <div className="rounded-lg bg-surface border border-line p-2.5">
              <div className="font-label text-[11px] text-text-muted uppercase">Ratio</div>
              <div className="font-body text-text-main mt-0.5">{active.ratio}</div>
            </div>
            <div className="rounded-lg bg-surface border border-line p-2.5">
              <div className="font-label text-[11px] text-text-muted uppercase">When to Spray</div>
              <div className="font-body text-text-main mt-0.5">{active.timing}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. BUYING (CATEGORY-GROUPED STARTER KIT & CHECKLIST)                       */
/* -------------------------------------------------------------------------- */
const STARTER_ITEMS = [
  {
    id: 'grow_bags',
    category: 'Pots & Risers',
    tier: 'budget',
    name: '4–6 HDPE Grow Bags (12×12")',
    note: 'Sun-proof & lightweight',
    photo: GUIDE_PHOTOS.containers,
  },
  {
    id: 'pot_risers',
    category: 'Pots & Risers',
    tier: 'complete',
    name: 'Drain-Cell / Brick Risers',
    note: 'Protects terrace floor',
    photo: GUIDE_PHOTOS.nursery,
  },
  {
    id: 'cocopeat',
    category: 'Soil & Nutrition',
    tier: 'budget',
    name: '5 kg Cocopeat Block',
    note: 'Expands when soaked',
    photo: GUIDE_PHOTOS.soilMix,
  },
  {
    id: 'vermicompost',
    category: 'Soil & Nutrition',
    tier: 'budget',
    name: '10 kg Vermicompost',
    note: 'Gentle plant food',
    photo: GUIDE_PHOTOS.handsSoil,
  },
  {
    id: 'seeds_pack',
    category: 'Seeds & Care',
    tier: 'budget',
    name: 'Fresh-Date Seed Packs',
    note: 'Check back packing date',
    photo: GUIDE_PHOTOS.seedlings,
  },
  {
    id: 'neem_oil',
    category: 'Seeds & Care',
    tier: 'complete',
    name: 'Cold-Pressed Neem Oil',
    note: 'Natural leaf spray',
    photo: GUIDE_PHOTOS.leafCheck,
  },
  {
    id: 'watering_can',
    category: 'Seeds & Care',
    tier: 'complete',
    name: 'Rose-Head Watering Can',
    note: 'Gentle on seedlings',
    photo: GUIDE_PHOTOS.buyingTools,
  },
  {
    id: 'saplings',
    category: 'Seeds & Care',
    tier: 'complete',
    name: '2–3 Nursery Saplings',
    note: 'Rest 5 days in shade',
    photo: GUIDE_PHOTOS.saplings,
  },
] as const;

export function SmartBuyingVisual() {
  const [tier, setTier] = useState<'budget' | 'complete'>('budget');
  const { buyingChecklist, toggleBuyingItem, clearBuyingList } = useTerracePlan();
  const [copied, setCopied] = useState(false);

  const visibleItems =
    tier === 'budget' ? STARTER_ITEMS.filter((i) => i.tier === 'budget') : STARTER_ITEMS;
  const selectedInView = visibleItems.filter((i) => buyingChecklist.includes(i.id)).length;
  const categories = Array.from(new Set(visibleItems.map((i) => i.category)));

  const handleCopyChecklist = async () => {
    const chosen = STARTER_ITEMS.filter((i) => buyingChecklist.includes(i.id));
    const lines = (chosen.length > 0 ? chosen : visibleItems).map(
      (i) => `- [ ] ${i.name} (${i.note})`
    );
    const text = `TerraceMaali Starter Checklist:\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="guide-card rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTier('budget')}
            className={`py-2 px-3 rounded-xl font-label text-[12.5px] border inline-flex items-center gap-1.5 transition-colors ${
              tier === 'budget'
                ? 'bg-primary text-on-primary border-primary'
                : 'guide-subcard text-text-main hover:border-primary'
            }`}
          >
            <MaterialIcon name="savings" size={15} />
            <span>Budget Starter (4)</span>
          </button>
          <button
            type="button"
            onClick={() => setTier('complete')}
            className={`py-2 px-3 rounded-xl font-label text-[12.5px] border inline-flex items-center gap-1.5 transition-colors ${
              tier === 'complete'
                ? 'bg-primary text-on-primary border-primary'
                : 'guide-subcard text-text-main hover:border-primary'
            }`}
          >
            <MaterialIcon name="shopping_bag" size={15} />
            <span>Complete Terrace Kit (8)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-[11.5px] tabular-nums">
            {selectedInView} of {visibleItems.length} in list
          </span>
          {buyingChecklist.length > 0 && (
            <button
              type="button"
              onClick={clearBuyingList}
              className="px-2.5 py-1.5 rounded-xl bg-surface border border-line font-label text-[12px] text-text-muted hover:text-text-main"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="px-3 py-1.5 rounded-xl bg-surface border border-line font-label text-[12.5px] text-text-main hover:border-primary inline-flex items-center gap-1.5 transition-colors"
          >
            <MaterialIcon name={copied ? 'check' : 'content_copy'} size={14} />
            <span>{copied ? 'Copied!' : 'Copy Checklist'}</span>
          </button>
        </div>
      </div>

      {/* Checklist Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-progress-track overflow-hidden">
        <div
          className="progress-fill h-full w-full rounded-full bg-secondary"
          style={{
            transform: `scaleX(${visibleItems.length > 0 ? selectedInView / visibleItems.length : 0})`,
          }}
        />
      </div>

      {/* Category-grouped Items */}
      <div className="flex flex-col gap-5">
        {categories.map((cat) => {
          const catItems = visibleItems.filter((i) => i.category === cat);
          return (
            <div key={cat} className="flex flex-col gap-2.5">
              <h3 className="font-label text-[12px] uppercase tracking-wider text-text-muted">
                {cat}
              </h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {catItems.map((item) => {
                  const isAdded = buyingChecklist.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isAdded}
                      onClick={() => toggleBuyingItem(item.id)}
                      className={`text-left rounded-xl p-2.5 border transition-all flex flex-col justify-between gap-2 ${
                        isAdded
                          ? 'bg-surface border-secondary ring-1 ring-secondary/30'
                          : 'guide-subcard hover:border-primary'
                      }`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-raised">
                          <img
                            src={item.photo}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          {isAdded && (
                            <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-[10px] inline-flex items-center gap-0.5">
                              <MaterialIcon name="check" size={11} />
                              <span>Added</span>
                            </span>
                          )}
                        </div>
                        <div className="font-label text-[12.5px] text-text-main leading-snug">
                          {item.name}
                        </div>
                        <div className="font-body text-[11.5px] text-text-muted">{item.note}</div>
                      </div>

                      <span
                        className={`text-center py-1 rounded-lg font-label text-[11.5px] inline-flex items-center justify-center gap-1 ${
                          isAdded
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface border border-line text-text-main'
                        }`}
                      >
                        <MaterialIcon name={isAdded ? 'check' : 'add'} size={13} />
                        <span>{isAdded ? 'In List' : 'Add to List'}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
