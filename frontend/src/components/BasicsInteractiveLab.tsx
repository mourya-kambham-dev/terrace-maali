import { useState } from 'react';
import { AnimatedNumber } from './AnimatedNumber';
import { MaterialIcon } from './MaterialIcon';
import { SoilMixVisualBar } from './SoilMixVisualBar';

/**
 * Interactive Visual Proof & Weight Lab for BasicsDeck:
 * 1) Before/After comparison slider: Plain Garden Mud vs 40-30-30 Light Mix
 * 2) Live roof weight savings calculator across 50L–300L
 */
export function BasicsInteractiveLab() {
  const [splitPct, setSplitPct] = useState(52);
  const [volumeLiters, setVolumeLiters] = useState(120);

  // Densities (kg/L wet): plain garden mud ~1.65 vs 40-30-30 light mix ~0.95
  const mudWetKg = Math.round(volumeLiters * 1.65);
  const lightWetKg = Math.round(volumeLiters * 0.95);
  const savedKg = mudWetKg - lightWetKg;

  return (
    <section
      aria-label="Interactive soil weight and mix lab"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
    >
      {/* Left 7 cols: Interactive Before / After Mix Comparison */}
      <div className="lg:col-span-7 warm-card rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Interactive Comparison
            </span>
            <h2 className="font-headline text-title-md text-text-primary">
              Plain Garden Mud vs 40-30-30 Light Mix
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-secondary/12 text-secondary font-mono text-[11px] font-bold">
            ~42% lighter
          </span>
        </div>

        {/* Split Comparison Canvas */}
        <div className="relative h-[180px] sm:h-[200px] rounded-xl border border-border overflow-hidden select-none">
          {/* Right / Underlay: 40-30-30 Light Mix */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#FBF7F0] via-[#F2ECE0] to-[#E6DFD0] p-4 flex flex-col justify-between items-end text-right">
            <span className="px-2.5 py-0.5 rounded-full bg-secondary text-white font-label text-[11px]">
              40-30-30 Light Mix
            </span>
            <div className="max-w-[230px]">
              <div className="font-mono text-[18px] font-bold text-secondary tabular-nums">
                0.95 kg / L wet
              </div>
              <p className="font-body text-[12px] text-text-muted mt-0.5">
                Spongy cocopeat + compost pockets drain fast and protect roof slabs.
              </p>
            </div>
          </div>

          {/* Left / Overlay: Plain Garden Mud (clipped by splitPct) */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#4A3525] via-[#3A281B] to-[#261910] p-4 flex flex-col justify-between text-left"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <span className="px-2.5 py-0.5 rounded-full bg-status-error text-white font-label text-[11px] self-start">
              Plain Garden Mud
            </span>
            <div className="max-w-[230px]">
              <div className="font-mono text-[18px] font-bold text-[#F7D7C4] tabular-nums">
                1.65 kg / L wet
              </div>
              <p className="font-body text-[12px] text-white/80 mt-0.5">
                Compacts into brick-hard clay, suffocates roots, and overloads slabs.
              </p>
            </div>
          </div>

          {/* Vertical Divider Handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
            style={{ left: `${splitPct}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface border border-border shadow-md flex items-center justify-center text-text-primary">
              <MaterialIcon name="compare_arrows" size={15} />
            </div>
          </div>
        </div>

        {/* Accessible Range Scrubber */}
        <div className="flex items-center gap-3">
          <span className="font-label text-[11.5px] text-text-muted shrink-0">Mud</span>
          <input
            type="range"
            min={10}
            max={90}
            value={splitPct}
            aria-label="Compare plain garden mud and 40-30-30 light mix"
            onChange={(e) => setSplitPct(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <span className="font-label text-[11.5px] text-secondary shrink-0">40-30-30</span>
        </div>
      </div>

      {/* Right 5 cols: Live Roof Weight Savings Meter */}
      <div className="lg:col-span-5 warm-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-label text-[11px] uppercase tracking-wider text-text-muted">
              Slab Weight Lab
            </span>
            <h2 className="font-headline text-title-md text-text-primary">
              Test Your Soil Volume
            </h2>
          </div>
          <span className="font-mono text-[14px] font-bold text-text-primary tabular-nums px-2.5 py-1 rounded-lg bg-raised border border-border">
            {volumeLiters} L
          </span>
        </div>

        <input
          type="range"
          min={50}
          max={300}
          step={10}
          value={volumeLiters}
          aria-label="Select total soil volume in liters"
          onChange={(e) => setVolumeLiters(Number(e.target.value))}
          className="w-full accent-secondary cursor-pointer"
        />

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-surface border border-border p-2.5">
            <div className="font-mono text-[15px] font-bold text-text-muted line-through tabular-nums">
              <AnimatedNumber value={mudWetKg} format={(n) => `${n} kg`} />
            </div>
            <div className="font-body text-[11px] text-text-muted">Plain mud</div>
          </div>
          <div className="rounded-xl bg-surface border border-border p-2.5">
            <div className="font-mono text-[15px] font-bold text-text-primary tabular-nums">
              <AnimatedNumber value={lightWetKg} format={(n) => `${n} kg`} />
            </div>
            <div className="font-body text-[11px] text-text-muted">40-30-30</div>
          </div>
          <div className="rounded-xl bg-secondary/12 border border-secondary/30 p-2.5">
            <div className="font-mono text-[15px] font-bold text-secondary tabular-nums">
              -<AnimatedNumber value={savedKg} format={(n) => `${n} kg`} />
            </div>
            <div className="font-body text-[11px] text-secondary">Saved on roof</div>
          </div>
        </div>

        <div className="rounded-xl bg-surface border border-border p-2.5">
          <SoilMixVisualBar compact totalLiters={volumeLiters} />
        </div>
      </div>
    </section>
  );
}
