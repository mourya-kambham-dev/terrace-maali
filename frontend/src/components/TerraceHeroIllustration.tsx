/**
 * Editorial SVG showcase for the terraceMaali landing page.
 * Strictly Coral (#C8432B), Turmeric (#E5A000), Cerulean (#006CA8),
 * Warm Parapet (#FFF2E8), and Charcoal (#232120) — zero green.
 */
export function TerraceHeroIllustration() {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Cutaway illustration of Indian terrace HDPE grow bags on drainage risers showing 40-30-30 soil layers"
      className="w-full h-auto rounded-xl border border-border bg-surface-elevated"
    >
      {/* Midday sky backdrop */}
      <rect x="0" y="0" width="420" height="196" fill="#E6F4FC" />

      {/* Warm turmeric sun & rays */}
      <circle cx="352" cy="54" r="22" fill="#E5A000" fillOpacity="0.22" />
      <circle cx="352" cy="54" r="14" fill="#E5A000" />
      <path
        d="M352 22V29M352 79V86M320 54H327M377 54H384M329 31L334 36M370 72L375 77M375 31L370 36M334 72L329 77"
        stroke="#E5A000"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Distant skyline silhouettes */}
      <path
        d="M0 156H42V118H84V156H118V132H154V156H282V126H316V156H358V138H420V196H0V156Z"
        fill="#EEF3F8"
      />

      {/* Warm terrace parapet wall & slab */}
      <rect x="0" y="164" width="420" height="32" fill="#FFF2E8" />
      <line x1="0" y1="164" x2="420" y2="164" stroke="#232120" strokeWidth="1.75" />
      <rect x="0" y="196" width="420" height="64" fill="#FFFBF7" />
      <line x1="0" y1="196" x2="420" y2="196" stroke="#232120" strokeWidth="1.75" />

      {/* Drainage brick risers under bags */}
      <rect x="44" y="190" width="24" height="6" rx="1.5" fill="#006CA8" />
      <rect x="94" y="190" width="24" height="6" rx="1.5" fill="#006CA8" />
      <rect x="166" y="190" width="28" height="6" rx="1.5" fill="#006CA8" />
      <rect x="226" y="190" width="28" height="6" rx="1.5" fill="#006CA8" />
      <rect x="298" y="190" width="24" height="6" rx="1.5" fill="#006CA8" />
      <rect x="342" y="190" width="24" height="6" rx="1.5" fill="#006CA8" />

      {/* Left bag (9x9) */}
      <rect x="40" y="132" width="82" height="58" rx="6" fill="#C8432B" fillOpacity="0.16" stroke="#232120" strokeWidth="1.75" />
      <path d="M56 132V114M81 132V106M106 132V116" stroke="#C8432B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="56" cy="110" r="6" fill="#E5A000" fillOpacity="0.35" stroke="#C8432B" strokeWidth="1.5" />
      <circle cx="81" cy="102" r="7" fill="#C8432B" fillOpacity="0.25" stroke="#C8432B" strokeWidth="1.5" />
      <circle cx="106" cy="112" r="5.5" fill="#E5A000" fillOpacity="0.35" stroke="#C8432B" strokeWidth="1.5" />

      {/* Center cutaway bag (15x15) showing 40-30-30 layers */}
      <rect x="158" y="96" width="104" height="94" rx="8" fill="#FFFFFF" stroke="#232120" strokeWidth="2" />
      {/* 30% Vermicompost top layer */}
      <path d="M160 104C160 100 163 98 167 98H253C257 98 260 100 260 104V124H160V104Z" fill="#006CA8" fillOpacity="0.2" />
      {/* 30% Cocopeat middle layer */}
      <rect x="160" y="124" width="100" height="28" fill="#E5A000" fillOpacity="0.28" />
      {/* 40% Garden Soil bottom layer */}
      <path d="M160 152H260V182C260 186 257 188 253 188H167C163 188 160 186 160 182V152Z" fill="#C8432B" fillOpacity="0.24" />
      <line x1="160" y1="124" x2="260" y2="124" stroke="#232120" strokeWidth="1.25" strokeDasharray="3 3" />
      <line x1="160" y1="152" x2="260" y2="152" stroke="#232120" strokeWidth="1.25" strokeDasharray="3 3" />

      {/* Layer labels inside cutaway */}
      <text x="210" y="115" textAnchor="middle" fill="#004A77" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        30% Compost
      </text>
      <text x="210" y="142" textAnchor="middle" fill="#6E3F00" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        30% Cocopeat
      </text>
      <text x="210" y="174" textAnchor="middle" fill="#7F1313" fontSize="10" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        40% Garden Soil
      </text>

      {/* Center tomato plant stem & fruit */}
      <path d="M210 96V48" stroke="#C8432B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M210 78C194 76 186 67 186 58C196 58 205 66 210 78Z" fill="#E5A000" fillOpacity="0.3" stroke="#C8432B" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M210 68C226 66 234 57 234 48C224 48 215 56 210 68Z" fill="#C8432B" fillOpacity="0.2" stroke="#C8432B" strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx="196" cy="83" r="6" fill="#C8432B" />
      <circle cx="224" cy="74" r="5.5" fill="#E5A000" />

      {/* Right bag (12x12) */}
      <rect x="294" y="122" width="76" height="68" rx="6" fill="#E5A000" fillOpacity="0.2" stroke="#232120" strokeWidth="1.75" />
      <path d="M332 122V82" stroke="#C8432B" strokeWidth="2" strokeLinecap="round" />
      <path d="M332 104C320 102 314 94 314 86C322 86 328 93 332 104Z" fill="#C8432B" fillOpacity="0.22" stroke="#C8432B" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M332 95C344 93 350 85 350 77C342 77 336 84 332 95Z" fill="#E5A000" fillOpacity="0.32" stroke="#C8432B" strokeWidth="1.6" strokeLinejoin="round" />

      {/* Drainage droplet detail */}
      <path d="M180 206C180 210 177 213 177 213C177 213 174 210 174 206C174 204.3 175.3 203 177 203C178.7 203 180 204.3 180 206Z" fill="#006CA8" />
      <path d="M240 206C240 210 237 213 237 213C237 213 234 210 234 206C234 204.3 235.3 203 237 203C238.7 203 240 204.3 240 206Z" fill="#006CA8" />

      {/* Caption strip */}
      <text x="210" y="238" textAnchor="middle" fill="#5C5753" fontSize="11" fontWeight="600" fontFamily="DM Sans, sans-serif">
        220+ GSM HDPE Bags • Elevated on Drain Risers • ~40% Lighter Mix
      </text>
    </svg>
  );
}

