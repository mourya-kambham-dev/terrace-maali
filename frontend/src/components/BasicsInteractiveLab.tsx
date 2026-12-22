import { useState } from 'react';
import { useTerracePlan } from '../context/TerracePlanContext';
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { SoilMixVisualBar } from './SoilMixVisualBar';

const MUD_PHOTO =
  'https://images.unsplash.com/photo-1763639522234-529d4d70a892?auto=format&fit=crop&w=900&q=80';
const LIGHT_MIX_PHOTO =
  'https://images.unsplash.com/photo-1668888501413-4cbcfe853442?auto=format&fit=crop&w=900&q=80';

/**
 * Interactive Soil Comparison & Roof Weight Helper connected to TerracePlanContext.
 */
export function BasicsInteractiveLab() {
  const [splitPct, setSplitPct] = useState(50);
  const { potCount, setPotCount, soilPreset } = useTerracePlan();

  const volumeLiters = potCount * 22;
  const mudWetKg = Math.round(volumeLiters * 1.65);
  const lightDensity = soilPreset === 'lightweight' ? 0.85 : soilPreset === 'herb' ? 0.9 : 0.95;
  const lightWetKg = Math.round(volumeLiters * lightDensity);
  const savedKg = mudWetKg - lightWetKg;

  const isHeavyLoad = lightWetKg > 150;
  const potSliderPct = ((potCount - 2) / (12 - 2)) * 100;

  return (
    <section
      aria-label="Interactive soil comparison and pot weight helper"
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
    >
      {/* Left 7 cols: Interactive Mud vs Light Mix Comparison */}
      <div className="lg:col-span-7 guide-card rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Slide to Compare
            </span>
            <h3 className="font-headline text-title-md text-text-main">
              Plain Garden Mud vs. Light Terrace Mix
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-secondary/12 text-secondary font-label text-[11.5px] font-bold inline-flex items-center gap-1">
            <MaterialIcon name="feather" size={14} />
            <span>Nearly half the weight</span>
          </span>
        </div>

        <div className="relative h-[180px] sm:h-[195px] rounded-xl border border-line overflow-hidden select-none">
          {/* Right / Light Mix Layer */}
          <div className="absolute inset-0">
            <img
              src={LIGHT_MIX_PHOTO}
              alt="Airy light terrace potting mix"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-l from-[#0E322F]/90 via-[#0E322F]/65 to-[#0E322F]/30"
            />
            <div className="relative z-10 h-full p-4 flex flex-col justify-between items-end text-right">
              <span className="px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-[11px]">
                Light Terrace Mix
              </span>
              <div className="max-w-[230px]">
                <div className="font-title text-[16px] font-bold text-white">
                  Airy &amp; Roof-Safe
                </div>
                <p className="font-body text-[12px] text-white/90 mt-0.5">
                  Drains excess rain fast so roots breathe and your terrace stays light.
                </p>
              </div>
            </div>
          </div>

          {/* Left / Plain Mud Layer (clipped) */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <img
              src={MUD_PHOTO}
              alt="Dense compacted garden mud"
              loading="lazy"
              className="w-full h-full object-cover sepia-[0.35] brightness-75"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#2A1810]/92 via-[#2A1810]/70 to-[#2A1810]/35"
            />
            <div className="relative z-10 h-full p-4 flex flex-col justify-between text-left">
              <span className="px-2.5 py-0.5 rounded-full bg-status-error text-white font-label text-[11px] self-start">
                Plain Garden Mud
              </span>
              <div className="max-w-[230px]">
                <div className="font-title text-[16px] font-bold text-[#F7D7C4]">
                  Heavy &amp; Compacted
                </div>
                <p className="font-body text-[12px] text-white/90 mt-0.5">
                  Turns hard when dry, waterlogs in rain, and adds heavy load to your roof.
                </p>
              </div>
            </div>
          </div>

          {/* Handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-white shadow-md"
            style={{ left: `${splitPct}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface border-2 border-primary shadow-md flex items-center justify-center text-primary">
              <MaterialIcon name="compare_arrows" size={15} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-label text-[11.5px] text-text-muted shrink-0">Plain Mud</span>
          <input
            type="range"
            min={10}
            max={90}
            value={splitPct}
            aria-label="Compare plain garden mud and light terrace mix"
            onChange={(e) => setSplitPct(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, var(--color-primary) ${splitPct}%, var(--color-border) ${splitPct}%)`,
            }}
            className="terrace-slider w-full"
          />
          <span className="font-label text-[11.5px] text-secondary shrink-0">Light Mix</span>
        </div>
      </div>

      {/* Right 5 cols: Pot-Count Roof Weight Helper */}
      <div className="lg:col-span-5 guide-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Roof Weight Checker
            </span>
            <h3 className="font-headline text-title-md text-text-main">
              How Many Medium Pots?
            </h3>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full font-label text-[11px] font-bold shrink-0 inline-flex items-center gap-1 ${
              isHeavyLoad
                ? 'bg-primary/15 text-primary border border-primary/30'
                : 'bg-secondary text-on-secondary'
            }`}
          >
            <MaterialIcon name={isHeavyLoad ? 'warning' : 'verified_user'} size={13} />
            <span>{isHeavyLoad ? 'Use Lightweight Mix' : 'Roof-Safe Load'}</span>
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[12.5px] font-label">
            <span className="text-text-muted">Selected setup</span>
            <span className="font-mono font-bold text-text-main tabular-nums">
              {potCount} {potCount === 1 ? 'pot' : 'pots'} (~{volumeLiters} L)
            </span>
          </div>
          <input
            type="range"
            min={2}
            max={12}
            step={1}
            value={potCount}
            aria-label="Select number of medium pots"
            onChange={(e) => setPotCount(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, var(--color-secondary) ${potSliderPct}%, var(--color-border) ${potSliderPct}%)`,
            }}
            className="terrace-slider w-full"
          />
          <div className="flex items-center justify-between font-mono text-[10.5px] text-text-muted tabular-nums px-0.5">
            <span>2 pots</span>
            <span>5</span>
            <span>8</span>
            <span>12 pots</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="guide-subcard rounded-xl p-2.5">
            <div className="font-mono text-[15px] font-bold text-text-muted line-through tabular-nums">
              <AnimatedNumber value={mudWetKg} format={(n) => `${n} kg`} />
            </div>
            <div className="font-body text-[11px] text-text-muted">Plain mud</div>
          </div>
          <div className="guide-subcard rounded-xl p-2.5">
            <div className="font-mono text-[15px] font-bold text-text-main tabular-nums">
              <AnimatedNumber value={lightWetKg} format={(n) => `${n} kg`} />
            </div>
            <div className="font-body text-[11px] text-text-muted">Light mix</div>
          </div>
          <div className="rounded-xl bg-secondary/12 border border-secondary/30 p-2.5">
            <div className="font-mono text-[15px] font-bold text-secondary tabular-nums">
              -<AnimatedNumber value={savedKg} format={(n) => `${n} kg`} />
            </div>
            <div className="font-body text-[11px] text-secondary">Saved on roof</div>
          </div>
        </div>

        <div className="guide-subcard rounded-xl p-2.5">
          <SoilMixVisualBar compact totalLiters={volumeLiters} />
        </div>
      </div>
    </section>
  );
}
