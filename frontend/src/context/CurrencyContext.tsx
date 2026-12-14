import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  convertBaseRateToDisplay,
  convertDisplayRateToBase,
  CURRENCY_CONFIGS,
  CurrencyCode,
  CurrencyConfig,
  detectDefaultCurrency,
  formatCurrencyAmount,
  formatCurrencyWhole,
} from '../utils/currency';

const STORAGE_KEY = 'tm_currency_v1';

function readInitialCurrency(): CurrencyCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && saved in CURRENCY_CONFIGS) {
      return saved as CurrencyCode;
    }
  } catch {
    // ignore storage errors
  }
  return detectDefaultCurrency();
}

interface CurrencyContextValue {
  currency: CurrencyCode;
  config: CurrencyConfig;
  setCurrency: (next: CurrencyCode) => void;
  formatWhole: (baseAmount: number) => string;
  formatAmount: (baseAmount: number) => string;
  baseRateToDisplay: (baseRate: number) => number;
  displayRateToBase: (displayRate: number) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => readInitialCurrency());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, currency);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
  }, []);

  const config = CURRENCY_CONFIGS[currency];

  const formatWhole = useCallback(
    (baseAmount: number) => formatCurrencyWhole(baseAmount, currency),
    [currency]
  );

  const formatAmount = useCallback(
    (baseAmount: number) => formatCurrencyAmount(baseAmount, currency),
    [currency]
  );

  const baseRateToDisplay = useCallback(
    (baseRate: number) => convertBaseRateToDisplay(baseRate, currency),
    [currency]
  );

  const displayRateToBase = useCallback(
    (displayRate: number) => convertDisplayRateToBase(displayRate, currency),
    [currency]
  );

  const value = useMemo(
    () => ({
      currency,
      config,
      setCurrency,
      formatWhole,
      formatAmount,
      baseRateToDisplay,
      displayRateToBase,
    }),
    [currency, config, setCurrency, formatWhole, formatAmount, baseRateToDisplay, displayRateToBase]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
}
