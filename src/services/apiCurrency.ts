import type { ExchangeRate, Currency } from "../types/expense";
import { apiFetch } from './apiService';

const API_HOST = process.env.REACT_APP_API_URL || 'https://tripwise-8w47.onrender.com';
const API_BASE_URL = `${API_HOST}/api`;

// Common currencies supported by the app
export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' }
];

// Get current exchange rate between two currencies
export async function getExchangeRate(from: string, to: string): Promise<ExchangeRate | null> {
  try {
    const response = await apiFetch(`${API_BASE_URL}/currency/exchange-rate?from=${from}&to=${to}`);
    if (!response.ok) {
      // Fallback to a free exchange rate API if backend doesn't support it yet
      return await getFallbackExchangeRate(from, to);
    }
    return await response.json();
  } catch (error: any) {
    // Silently fallback to external API if backend is unavailable
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.info('Using fallback exchange rate API (backend unavailable)');
    } else {
      console.error('Failed to fetch exchange rate:', error);
    }
    return await getFallbackExchangeRate(from, to);
  }
}

// Fallback exchange rate service using a free API
async function getFallbackExchangeRate(from: string, to: string): Promise<ExchangeRate | null> {
  try {
    // Using exchangerate-api.com (free tier allows 1500 requests/month)
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
    if (!response.ok) return null;
    
    const data = await response.json();
    const rate = data.rates[to];
    
    if (!rate) return null;
    
    return {
      from,
      to,
      rate,
      lastUpdated: new Date().toISOString()
    };
  } catch (error) {
    console.error('Failed to fetch fallback exchange rate:', error);
    return null;
  }
}

// Convert amount from one currency to another
export async function convertCurrency(amount: number, from: string, to: string): Promise<number | null> {
  if (from === to) return amount;
  
  const exchangeRate = await getExchangeRate(from, to);
  if (!exchangeRate) return null;
  
  return Number((amount * exchangeRate.rate).toFixed(2));
}

// Get multiple exchange rates at once
export async function getMultipleExchangeRates(from: string, toCurrencies: string[]): Promise<ExchangeRate[]> {
  const rates = await Promise.all(
    toCurrencies.map(async (to) => {
      const rate = await getExchangeRate(from, to);
      return rate;
    })
  );
  
  return rates.filter((rate): rate is ExchangeRate => rate !== null);
}

// Format currency with proper symbol and locale
export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode);
  const symbol = currency?.symbol || currencyCode;
  
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    // Fallback formatting if Intl doesn't support the currency
    return `${symbol} ${amount.toFixed(2)}`;
  }
}

// Get currency info by code
export function getCurrencyInfo(code: string): Currency | undefined {
  return SUPPORTED_CURRENCIES.find(currency => currency.code === code);
}

// Cache for exchange rates to avoid excessive API calls
class ExchangeRateCache {
  private cache = new Map<string, { rate: ExchangeRate; timestamp: number }>();
  private readonly CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

  private getCacheKey(from: string, to: string): string {
    return `${from}-${to}`;
  }

  get(from: string, to: string): ExchangeRate | null {
    const key = this.getCacheKey(from, to);
    const cached = this.cache.get(key);
    
    if (!cached) return null;
    
    const now = Date.now();
    if (now - cached.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }
    
    return cached.rate;
  }

  set(from: string, to: string, rate: ExchangeRate): void {
    const key = this.getCacheKey(from, to);
    this.cache.set(key, { rate, timestamp: Date.now() });
  }

  clear(): void {
    this.cache.clear();
  }
}

export const exchangeRateCache = new ExchangeRateCache();

// Enhanced exchange rate function with caching
export async function getCachedExchangeRate(from: string, to: string): Promise<ExchangeRate | null> {
  // Check cache first
  const cached = exchangeRateCache.get(from, to);
  if (cached) return cached;
  
  // Fetch fresh rate
  const rate = await getExchangeRate(from, to);
  if (rate) {
    exchangeRateCache.set(from, to, rate);
  }
  
  return rate;
}