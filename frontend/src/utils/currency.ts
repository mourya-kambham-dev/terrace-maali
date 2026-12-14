export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
  perBaseUnit: number;
  rateMax: number;
  rateStep: number;
  rateMin: number;
}

export const CURRENCY_CONFIGS: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: '₹ INR',
    locale: 'en-IN',
    perBaseUnit: 1,
    rateMin: 1,
    rateStep: 1,
    rateMax: 300,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: '$ USD',
    locale: 'en-US',
    perBaseUnit: 1 / 80,
    rateMin: 0.05,
    rateStep: 0.05,
    rateMax: 15,
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    label: '€ EUR',
    locale: 'en-IE',
    perBaseUnit: 1 / 88,
    rateMin: 0.05,
    rateStep: 0.05,
    rateMax: 15,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: '£ GBP',
    locale: 'en-GB',
    perBaseUnit: 1 / 102,
    rateMin: 0.05,
    rateStep: 0.05,
    rateMax: 15,
  },
};

export const CURRENCY_ORDER: CurrencyCode[] = ['INR', 'USD', 'EUR', 'GBP'];

const EUROZONE_LOCALES = new Set([
  'de',
  'fr',
  'es',
  'it',
  'nl',
  'pt',
  'fi',
  'el',
  'sk',
  'sl',
  'et',
  'lv',
  'lt',
  'mt',
  'ga',
  'lb',
]);

export function detectDefaultCurrency(): CurrencyCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') {
      return 'INR';
    }
    if (tz === 'Europe/London') {
      return 'GBP';
    }

    const langs =
      typeof navigator !== 'undefined'
        ? navigator.languages && navigator.languages.length > 0
          ? navigator.languages
          : [navigator.language]
        : [];

    for (const rawLang of langs) {
      if (!rawLang) continue;
      const normalized = rawLang.toLowerCase();
      if (normalized.endsWith('-in')) return 'INR';
      if (normalized.endsWith('-gb')) return 'GBP';
      const primary = normalized.split('-')[0];
      if (EUROZONE_LOCALES.has(primary) || normalized.endsWith('-ie')) {
        return 'EUR';
      }
    }

    if (tz.startsWith('Europe/')) {
      return 'EUR';
    }
  } catch {
    // Fallback to USD if Intl/navigator unavailable
  }
  return 'USD';
}

export function formatCurrencyWhole(baseAmount: number, code: CurrencyCode): string {
  const cfg = CURRENCY_CONFIGS[code];
  const converted = Math.max(0, Math.round(baseAmount * cfg.perBaseUnit));
  return `${cfg.symbol}${converted.toLocaleString(cfg.locale)}`;
}

export function formatCurrencyAmount(baseAmount: number, code: CurrencyCode): string {
  const cfg = CURRENCY_CONFIGS[code];
  const converted = Math.max(0, baseAmount * cfg.perBaseUnit);
  if (converted === 0) return `${cfg.symbol}0`;
  if (code === 'INR' || converted >= 10) {
    return `${cfg.symbol}${Math.round(converted).toLocaleString(cfg.locale)}`;
  }
  return `${cfg.symbol}${converted.toFixed(2)}`;
}

export function convertBaseRateToDisplay(baseRate: number, code: CurrencyCode): number {
  const cfg = CURRENCY_CONFIGS[code];
  const val = baseRate * cfg.perBaseUnit;
  if (code === 'INR') return Math.round(val);
  return Number(val.toFixed(2));
}

export function convertDisplayRateToBase(displayRate: number, code: CurrencyCode): number {
  const cfg = CURRENCY_CONFIGS[code];
  const rawBase = displayRate / cfg.perBaseUnit;
  return Math.min(2000, Math.max(1, Math.round(rawBase * 100) / 100));
}
