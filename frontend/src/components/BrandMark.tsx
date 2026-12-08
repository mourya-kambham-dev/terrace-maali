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

/**
 * Uniform 24x24 botanical line-art illustrations for the 6 starter terrace plants.
 * Strictly Coral/Terracotta (#C8432B) and Turmeric (#E5A000) — zero green.
 */
export function PlantIcon({ id }: { id: PlantId }) {
  switch (id) {
    case 'tomato':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="13.5" r="6.5" fill="#C8432B" fillOpacity="0.14" stroke="#C8432B" strokeWidth="1.75" />
          <path d="M12 7V4.2" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12 7C10.4 5.9 8.9 6.3 8.2 7.4M12 7C13.6 5.9 15.1 6.3 15.8 7.4M12 7C11.4 8.2 12.6 8.2 12 7Z" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.3 12.2C9.4 10.9 10.4 10 11.7 10" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'coriander':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 20.5V9.5" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12 14.5L8.2 11.5M12 12.2L15.8 9.2" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="7.5" cy="10.2" r="2.4" fill="#E5A000" fillOpacity="0.22" stroke="#C8432B" strokeWidth="1.75" />
          <circle cx="16.5" cy="8.2" r="2.4" fill="#E5A000" fillOpacity="0.22" stroke="#C8432B" strokeWidth="1.75" />
          <circle cx="12" cy="6.2" r="2.5" fill="#C8432B" fillOpacity="0.16" stroke="#C8432B" strokeWidth="1.75" />
          <circle cx="12" cy="6.2" r="0.8" fill="#E5A000" />
        </svg>
      );
    case 'chilli':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M15.2 6.2C15.2 6.2 18.6 8.1 17.6 13.1C16.6 18 11.2 20 8.6 19.4C7 19 7.6 17.3 9.6 16.3C12 15.1 13.2 12.5 13 9C12.9 7.4 13.8 6.2 15.2 6.2Z"
            fill="#C8432B"
            fillOpacity="0.16"
            stroke="#C8432B"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M14.6 6.2C14.9 4.8 15.9 4 17.2 4" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M15.2 10.6C15.1 12.3 14.5 13.9 13.4 15.2" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'spinach':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 18.8C8.4 18.8 6.5 15.4 7 11.4C7.5 7.5 10.5 5 12 4.4C13.5 5 16.5 7.5 17 11.4C17.5 15.4 15.6 18.8 12 18.8Z"
            fill="#E5A000"
            fillOpacity="0.18"
            stroke="#C8432B"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M12 20.6V9.2" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12 13L14.5 10.5M12 15.2L9.5 12.7" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'mint':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 20.5V8.2" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <path
            d="M12 14.2C8.8 14.2 6.8 12.2 6.8 9.6C9.5 9.6 11.5 11.6 12 14.2Z"
            fill="#C8432B"
            fillOpacity="0.15"
            stroke="#C8432B"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 12C15.2 12 17.2 10 17.2 7.4C14.5 7.4 12.5 9.4 12 12Z"
            fill="#E5A000"
            fillOpacity="0.22"
            stroke="#C8432B"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 8.2C10.5 6.6 10.5 4.8 12 4C13.5 4.8 13.5 6.6 12 8.2Z"
            fill="#E5A000"
            fillOpacity="0.24"
            stroke="#E5A000"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'brinjal':
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 7.5C9 7.5 7.4 11 7.4 14.5C7.4 17.8 9.4 20 12 20C14.6 20 16.6 17.8 16.6 14.5C16.6 11 15 7.5 12 7.5Z"
            fill="#C8432B"
            fillOpacity="0.14"
            stroke="#C8432B"
            strokeWidth="1.75"
          />
          <path d="M9 8.6L10.5 6.6L12 7.6L13.5 6.6L15 8.6" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 6.6V4" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M10 13.6C10 12.1 10.7 11.1 11.5 10.6" stroke="#E5A000" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 20V9" stroke="#C8432B" strokeWidth="1.75" strokeLinecap="round" />
          <path
            d="M12 13.5C8.5 13.5 6.5 11.2 6.5 8.5C9.5 8.5 11.5 10.5 12 13.5Z"
            fill="#C8432B"
            fillOpacity="0.14"
            stroke="#C8432B"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 11C15.5 11 17.5 8.7 17.5 6C14.5 6 12.5 8 12 11Z"
            fill="#E5A000"
            fillOpacity="0.22"
            stroke="#E5A000"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="4" fill="#E5A000" />
      <path
        d="M12 2V5M12 19V22M4.93 4.93L7.05 7.05M16.95 16.95L19.07 19.07M2 12H5M19 12H22M4.93 19.07L7.05 16.95M16.95 7.05L19.07 4.93"
        stroke="#E5A000"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PartialShadeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <circle cx="15" cy="9" r="3" stroke="#4A6583" strokeWidth="1.75" />
      <path
        d="M7 18H16.5C18.43 18 20 16.43 20 14.5C20 12.68 18.61 11.18 16.84 11.02C16.25 8.7 14.15 7 11.65 7C8.72 7 6.35 9.37 6.35 12.3C4.85 12.65 3.75 13.99 3.75 15.6C3.75 16.92 4.82 18 7 18Z"
        fill="#EEF3F8"
        stroke="#4A6583"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}
