/**
 * Sun-drenched Indian terrace garden illustration.
 * Uses CSS theme tokens so it adapts cleanly across Bright, Sunset, and Dark themes.
 */
export function TerraceHeroIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 230"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Theme-reactive raised backdrop */}
      <rect x="0" y="0" width="420" height="230" rx="16" fill="var(--color-raised)" />
      <circle cx="348" cy="52" r="30" fill="var(--color-badge-sun-bg)" />
      <circle cx="348" cy="52" r="19" fill="var(--color-progress-fill)" fillOpacity="0.65" />
      <circle cx="348" cy="52" r="11" fill="var(--color-progress-fill)" />

      {/* Parapet wall & drainage riser line */}
      <rect x="18" y="148" width="384" height="10" rx="4" fill="var(--color-border)" />
      <rect x="18" y="158" width="384" height="54" rx="8" fill="var(--color-bg)" stroke="var(--color-border)" strokeWidth="1" />
      <line x1="18" y1="184" x2="402" y2="184" stroke="var(--color-border)" strokeWidth="1.5" strokeDasharray="6 6" />

      {/* Riser bricks under bags */}
      <rect x="52" y="182" width="66" height="8" rx="3" fill="var(--color-badge-shade-bg)" />
      <rect x="168" y="182" width="82" height="8" rx="3" fill="var(--color-badge-shade-bg)" />
      <rect x="292" y="182" width="68" height="8" rx="3" fill="var(--color-badge-shade-bg)" />

      {/* Left 12x12 HDPE Grow Bag (Chilli / Herbs) */}
      <rect x="54" y="122" width="62" height="60" rx="8" fill="var(--color-surface)" stroke="var(--color-selected-border)" strokeWidth="2.2" />
      <rect x="54" y="122" width="62" height="12" rx="4" fill="var(--color-selected-border)" fillOpacity="0.22" />
      <path d="M85 122V78" stroke="var(--color-accent-text)" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M85 102C72 102 65 92 65 82C77 82 83 90 85 102Z"
        fill="var(--color-badge-shade-bg)"
        stroke="var(--color-accent-text)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M85 92C98 92 105 82 105 72C93 72 87 80 85 92Z"
        fill="var(--color-badge-shade-bg)"
        stroke="var(--color-accent-text)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="108" r="4" fill="var(--color-selected-border)" />
      <circle cx="98" cy="98" r="3.5" fill="var(--color-progress-fill)" />

      {/* Center 15x15 HDPE Grow Bag (Tomatoes) */}
      <rect x="166" y="110" width="86" height="72" rx="10" fill="var(--color-surface)" stroke="var(--color-selected-border)" strokeWidth="2.4" />
      <rect x="166" y="110" width="86" height="14" rx="5" fill="var(--color-selected-border)" fillOpacity="0.22" />
      <text
        x="209"
        y="152"
        textAnchor="middle"
        fill="var(--color-text-muted)"
        fontSize="11"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        40-30-30
      </text>
      <path d="M209 110V56" stroke="var(--color-accent-text)" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M209 92L185 74" stroke="var(--color-accent-text)" strokeWidth="2" strokeLinecap="round" />
      <path d="M209 80L233 64" stroke="var(--color-accent-text)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="182" cy="72" r="8" fill="var(--color-selected-border)" fillOpacity="0.25" stroke="var(--color-selected-border)" strokeWidth="2" />
      <circle cx="235" cy="62" r="9" fill="var(--color-badge-sun-bg)" stroke="var(--color-icon-gold)" strokeWidth="2" />
      <circle cx="209" cy="52" r="8" fill="var(--color-selected-border)" fillOpacity="0.25" stroke="var(--color-selected-border)" strokeWidth="2" />
      <circle cx="196" cy="84" r="5" fill="var(--color-selected-border)" />
      <circle cx="223" cy="76" r="5.5" fill="var(--color-selected-border)" />

      {/* Right 9x9 Herb Bag */}
      <rect x="294" y="130" width="64" height="52" rx="8" fill="var(--color-surface)" stroke="var(--color-accent-text)" strokeWidth="2.2" />
      <rect x="294" y="130" width="64" height="11" rx="4" fill="var(--color-badge-shade-bg)" />
      <path d="M326 130V95" stroke="var(--color-accent-text)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="316" cy="96" r="7" fill="var(--color-badge-shade-bg)" stroke="var(--color-accent-text)" strokeWidth="1.8" />
      <circle cx="336" cy="92" r="7" fill="var(--color-badge-sun-bg)" stroke="var(--color-icon-gold)" strokeWidth="1.8" />
      <circle cx="326" cy="82" r="7.5" fill="var(--color-badge-shade-bg)" stroke="var(--color-accent-text)" strokeWidth="1.8" />

      {/* RCC Slab Safe Callout Pill */}
      <rect x="24" y="20" width="144" height="28" rx="14" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.2" />
      <circle cx="38" cy="34" r="4.5" fill="var(--color-selected-border)" />
      <circle cx="50" cy="34" r="4.5" fill="var(--color-progress-fill)" />
      <circle cx="62" cy="34" r="4.5" fill="var(--color-accent-text)" />
      <text
        x="74"
        y="38"
        fill="var(--color-text)"
        fontSize="11"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        RCC Slab Safe
      </text>
    </svg>
  );
}
