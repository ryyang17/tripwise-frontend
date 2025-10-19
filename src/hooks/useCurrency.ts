import { useState, useEffect, useCallback } from 'react';
import { ExchangeRate, Currency } from '../types/expense';
import * as currencyService from '../services/apiCurrency';

/**
 * Custom hook for managing currency data and conversions
 */
export const useCurrency = () => {
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Get user's preferred currency from localStorage or default to EUR
  const [preferredCurrency, setPreferredCurrency] = useState<string>(() => {
    return localStorage.getItem('preferredCurrency') || 'EUR';
  });

  /**
   * Get all supported currencies
   */
  const getSupportedCurrencies = useCallback((): Currency[] => {
    return currencyService.SUPPORTED_CURRENCIES;
  }, []);

  /**
   * Update preferred currency and save to localStorage
   */
  const updatePreferredCurrency = useCallback((currencyCode: string) => {
    setPreferredCurrency(currencyCode);
    localStorage.setItem('preferredCurrency', currencyCode);
  }, []);

  /**
   * Get exchange rate between two currencies
   */
  const getExchangeRate = useCallback(async (from: string, to: string): Promise<ExchangeRate | null> => {
    setLoading(true);
    setError(null);
    try {
      const rate = await currencyService.getCachedExchangeRate(from, to);
      if (rate) {
        setLastUpdated(rate.lastUpdated);
      }
      return rate;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch exchange rate';
      setError(errorMessage);
      console.error('Error in getExchangeRate:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Convert amount from one currency to another
   */
  const convertAmount = useCallback(async (
    amount: number, 
    from: string, 
    to: string
  ): Promise<number | null> => {
    if (from === to) return amount;
    
    setLoading(true);
    setError(null);
    try {
      const convertedAmount = await currencyService.convertCurrency(amount, from, to);
      return convertedAmount;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to convert currency';
      setError(errorMessage);
      console.error('Error in convertAmount:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Convert amount to user's preferred currency
   */
  const convertToPreferred = useCallback(async (
    amount: number, 
    fromCurrency: string
  ): Promise<number | null> => {
    return convertAmount(amount, fromCurrency, preferredCurrency);
  }, [convertAmount, preferredCurrency]);

  /**
   * Format currency with proper symbol and locale
   */
  const formatCurrency = useCallback((amount: number, currencyCode?: string): string => {
    const currency = currencyCode || preferredCurrency;
    return currencyService.formatCurrency(amount, currency);
  }, [preferredCurrency]);

  /**
   * Get currency information by code
   */
  const getCurrencyInfo = useCallback((code: string): Currency | undefined => {
    return currencyService.getCurrencyInfo(code);
  }, []);

  /**
   * Fetch multiple exchange rates for common conversions
   */
  const fetchCommonExchangeRates = useCallback(async (baseCurrency?: string) => {
    const base = baseCurrency || preferredCurrency;
    const commonCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
    const targetCurrencies = commonCurrencies.filter(c => c !== base);

    setLoading(true);
    setError(null);
    try {
      const rates = await currencyService.getMultipleExchangeRates(base, targetCurrencies);
      setExchangeRates(rates);
      if (rates.length > 0) {
        setLastUpdated(new Date().toISOString());
      }
      return rates;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch exchange rates';
      setError(errorMessage);
      console.error('Error in fetchCommonExchangeRates:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [preferredCurrency]);

  /**
   * Clear exchange rate cache
   */
  const clearCache = useCallback(() => {
    currencyService.exchangeRateCache.clear();
    setExchangeRates([]);
    setLastUpdated(null);
  }, []);

  /**
   * Check if a currency code is supported
   */
  const isSupportedCurrency = useCallback((currencyCode: string): boolean => {
    return currencyService.SUPPORTED_CURRENCIES.some(c => c.code === currencyCode);
  }, []);

  /**
   * Get currency symbol for a given currency code
   */
  const getCurrencySymbol = useCallback((currencyCode: string): string => {
    const currency = getCurrencyInfo(currencyCode);
    return currency?.symbol || currencyCode;
  }, [getCurrencyInfo]);

  // Auto-fetch common exchange rates when preferred currency changes
  useEffect(() => {
    if (preferredCurrency) {
      fetchCommonExchangeRates();
    }
  }, [preferredCurrency, fetchCommonExchangeRates]);

  return {
    // State
    preferredCurrency,
    exchangeRates,
    loading,
    error,
    lastUpdated,
    
    // Actions
    updatePreferredCurrency,
    getExchangeRate,
    convertAmount,
    convertToPreferred,
    fetchCommonExchangeRates,
    clearCache,
    
    // Utilities
    formatCurrency,
    getCurrencyInfo,
    getCurrencySymbol,
    getSupportedCurrencies,
    isSupportedCurrency,
  };
};