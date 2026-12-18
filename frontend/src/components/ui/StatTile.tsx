interface StatTileProps {
  label: string;
  value: string;
  sublabel?: string;
  onHero?: boolean;
}

/** Tabular-numeral metric tile (20px radius on cards, 12px inside HeroCard). */
export function StatTile({ label, value, sublabel, onHero = false }: StatTileProps) {
  return (
    <div
      className={
        onHero
          ? 'rounded-xl bg-white/10 border border-white/15 p-3'
          : 'rounded-2xl bg-surface border border-border p-3.5 shadow-soft'
      }
    >
      <span
        className={`font-label text-[12px] block ${
          onHero ? 'text-hero-muted' : 'text-text-muted'
        }`}
      >
        {label}
      </span>
      <span
        className={`font-display text-[20px] sm:text-[22px] tabular-nums block mt-0.5 ${
          onHero ? 'text-hero-numeral' : 'text-text-primary'
        }`}
      >
        {value}
      </span>
      {sublabel && (
        <span
          className={`font-body text-[12px] block mt-0.5 ${
            onHero ? 'text-hero-muted' : 'text-text-muted'
          }`}
        >
          {sublabel}
        </span>
      )}
    </div>
  );
}
