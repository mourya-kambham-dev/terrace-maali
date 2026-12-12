import type { ReactNode } from 'react';
import { PlantId } from '../types/garden';

export function BrandLogoMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const sizeClass =
    size === 'md' ? 'w-16 h-16 rounded-lg' : 'w-8 h-8 rounded shrink-0';

  return (
    <img
      src="/TerraceMaali.svg"
      alt=""
      aria-hidden="true"
      className={`${sizeClass} object-cover`}
    />
  );
}

const DEFAULT_PLANT_ICON: ReactNode = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 20V9" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
    <path
      d="M12 13.5C8.5 13.5 6.5 11.2 6.5 8.5C9.5 8.5 11.5 10.5 12 13.5Z"
      fill="var(--color-selected-border)"
      fillOpacity="0.14"
      stroke="var(--color-selected-border)"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M12 11C15.5 11 17.5 8.7 17.5 6C14.5 6 12.5 8 12 11Z"
      fill="var(--color-icon-gold)"
      fillOpacity="0.22"
      stroke="var(--color-icon-gold)"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
  </svg>
);

const PLANT_ICONS: Record<string, ReactNode> = {
  tomato: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="13.5" r="6.5" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.75" />
      <path d="M12 7V4.2" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 7C10.4 5.9 8.9 6.3 8.2 7.4M12 7C13.6 5.9 15.1 6.3 15.8 7.4M12 7C11.4 8.2 12.6 8.2 12 7Z" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.3 12.2C9.4 10.9 10.4 10 11.7 10" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  coriander: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 20.5V9.5" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 14.5L8.2 11.5M12 12.2L15.8 9.2" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="7.5" cy="10.2" r="2.4" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.75" />
      <circle cx="16.5" cy="8.2" r="2.4" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.75" />
      <circle cx="12" cy="6.2" r="2.5" fill="var(--color-selected-border)" fillOpacity="0.16" stroke="var(--color-selected-border)" strokeWidth="1.75" />
      <circle cx="12" cy="6.2" r="0.8" fill="var(--color-icon-gold)" />
    </svg>
  ),
  chilli: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M14.6 6.2C16.8 7.5 17.5 10.5 16.5 13.8C15.5 17.1 12.6 19.6 9.5 20.4C8.9 20.6 8.5 19.9 8.9 19.4C11.1 16.6 12.1 13.7 12.1 10.6C12.1 8.4 13.1 6.8 14.6 6.2Z" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M14.6 6.2C14.9 4.8 15.9 4 17.2 4" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M15.2 10.6C15.1 12.3 14.5 13.9 13.4 15.2" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  spinach: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 4.5C8.5 4.5 6.8 7.4 6.8 11C6.8 14.4 9.1 16.8 12 16.8C14.9 16.8 17.2 14.4 17.2 11C17.2 7.4 15.5 4.5 12 4.5Z" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 20.6V9.2" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 13L14.5 10.5M12 15.2L9.5 12.7" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  mint: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 20.5V8.2" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 14.2C8.8 14.2 6.8 12.2 6.8 9.6C9.5 9.6 11.5 11.6 12 14.2Z" fill="var(--color-selected-border)" fillOpacity="0.15" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 12C15.2 12 17.2 10 17.2 7.4C14.5 7.4 12.5 9.4 12 12Z" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 8.2C10.5 6.6 10.5 4.8 12 4C13.5 4.8 13.5 6.6 12 8.2Z" fill="var(--color-icon-gold)" fillOpacity="0.24" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  ),
  brinjal: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 7.5C9 7.5 7.4 11 7.4 14.5C7.4 17.8 9.4 20 12 20C14.6 20 16.6 17.8 16.6 14.5C16.6 11 15 7.5 12 7.5Z" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.75" />
      <path d="M9 8.6L10.5 6.6L12 7.6L13.5 6.6L15 8.6" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 6.6V4" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M10 13.6C10 12.1 10.7 11.1 11.5 10.6" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  okra: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 4.5C9.5 6.8 8.8 11.5 9.8 16.5C10.3 18.8 11.2 20 12 20.5C12.8 20 13.7 18.8 14.2 16.5C15.2 11.5 14.5 6.8 12 4.5Z" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 5V19.5" stroke="var(--color-icon-gold)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 4.5V2.8" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  fenugreek: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 20.5V10.5" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="9.2" cy="9.5" r="2.3" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.65" />
      <circle cx="14.8" cy="9.5" r="2.3" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.65" />
      <circle cx="12" cy="6.2" r="2.4" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-icon-gold)" strokeWidth="1.65" />
    </svg>
  ),
  radish: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 9C9.5 9 8.2 11.2 8.8 14.2C9.3 16.6 10.8 18.8 12 20.5C13.2 18.8 14.7 16.6 15.2 14.2C15.8 11.2 14.5 9 12 9Z" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 9C10.5 6.8 8.8 6.2 7.5 6.8M12 9C13.5 6.8 15.2 6.2 16.5 6.8M12 9V4.2" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  marigold: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="10" r="5" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-icon-gold)" strokeWidth="1.75" />
      <circle cx="12" cy="10" r="2.3" fill="var(--color-selected-border)" fillOpacity="0.2" stroke="var(--color-selected-border)" strokeWidth="1.65" />
      <path d="M12 15V20.5M12 17.5L9.2 16M12 18.5L14.8 17" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  tulsi: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 20.5V6" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 14.5C9 14.5 7.2 12.6 7.2 10.2C9.8 10.2 11.6 12 12 14.5Z" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.65" strokeLinejoin="round" />
      <path d="M12 12.5C15 12.5 16.8 10.6 16.8 8.2C14.2 8.2 12.4 10 12 12.5Z" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.65" strokeLinejoin="round" />
      <circle cx="12" cy="4.6" r="1.3" fill="var(--color-icon-gold)" />
    </svg>
  ),
  curry_leaf: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 19.5C9.5 14 13 9.5 17.5 5.5" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M9.5 15.2L6.8 13.5M12 12.2L9.2 10.4M14.5 9.2L11.8 7.5" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M11 14L14.2 14.5M13.5 11L16.8 11.4" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  bottle_gourd: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 4.5C10.8 4.5 10.2 5.6 10.4 7.5C10.6 9.5 9 11.2 8.6 13.8C8.1 17 9.6 19.8 12 19.8C14.4 19.8 15.9 17 15.4 13.8C15 11.2 13.4 9.5 13.6 7.5C13.8 5.6 13.2 4.5 12 4.5Z" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M12 4.5C12.5 3.4 13.6 3 14.6 3.3" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
  cherry_tomato: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 5.5C11 6.5 13.5 8 15.5 10.5" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="8.5" cy="11.2" r="3" fill="var(--color-selected-border)" fillOpacity="0.16" stroke="var(--color-selected-border)" strokeWidth="1.65" />
      <circle cx="15.2" cy="14.5" r="3.2" fill="var(--color-icon-gold)" fillOpacity="0.22" stroke="var(--color-selected-border)" strokeWidth="1.65" />
      <circle cx="9.8" cy="17.2" r="2.6" fill="var(--color-selected-border)" fillOpacity="0.14" stroke="var(--color-icon-gold)" strokeWidth="1.65" />
    </svg>
  ),
  lemongrass: (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 20V7.5M12 20C10.5 14 8.5 10 6.5 6.8M12 20C13.5 14 15.5 10 17.5 6.8" stroke="var(--color-selected-border)" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M9.5 19.5C9.5 17 10.6 15.5 12 15.5C13.4 15.5 14.5 17 14.5 19.5" stroke="var(--color-icon-gold)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  ),
};

/**
 * Uniform 24x24 botanical line-art illustrations for all 15 starter terrace plants.
 * Strictly Coral/Terracotta (var(--color-selected-border)) and Turmeric (var(--color-icon-gold)) — zero green.
 */
export function PlantIcon({ id }: { id: PlantId }) {
  return <>{PLANT_ICONS[id] ?? DEFAULT_PLANT_ICON}</>;
}

export function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="4" fill="var(--color-icon-gold)" />
      <path
        d="M12 2V5M12 19V22M4.93 4.93L7.05 7.05M16.95 16.95L19.07 19.07M2 12H5M19 12H22M4.93 19.07L7.05 16.95M16.95 7.05L19.07 4.93"
        stroke="var(--color-icon-gold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PartialShadeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="15" cy="9" r="3" stroke="var(--color-accent-text)" strokeWidth="1.75" />
      <path
        d="M7 18H16.5C18.43 18 20 16.43 20 14.5C20 12.68 18.61 11.18 16.84 11.02C16.25 8.7 14.15 7 11.65 7C8.72 7 6.35 9.37 6.35 12.3C4.85 12.65 3.75 13.99 3.75 15.6C3.75 16.92 4.82 18 7 18Z"
        fill="var(--color-badge-shade-bg)"
        stroke="var(--color-accent-text)"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}
