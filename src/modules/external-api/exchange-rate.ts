import { env } from "@/lib/env";

export type SupportedCurrency = "IDR" | "USD" | "SGD" | "EUR";

export interface ExchangeRatesResult {
  base: "IDR";
  rates: Record<SupportedCurrency, number>;
  source: "LIVE_API" | "CACHE" | "FALLBACK";
  provider: string;
  updatedAt: string;
}

const FALLBACK_RATES: Record<SupportedCurrency, number> = {
  IDR: 1,
  USD: 0.000062,
  SGD: 0.000083,
  EUR: 0.000057,
};

let cache: { data: ExchangeRatesResult; expiresAt: number } | null = null;
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 jam

export async function getExchangeRates(): Promise<ExchangeRatesResult> {
  if (cache && cache.expiresAt > Date.now()) {
    return { ...cache.data, source: "CACHE" };
  }

  const endpoint = `${env.exchangeRateApiUrl}/latest?from=IDR&to=USD,SGD,EUR`;
  try {
    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      date?: string;
      rates?: { USD?: number; SGD?: number; EUR?: number };
    };

    const result: ExchangeRatesResult = {
      base: "IDR",
      rates: {
        IDR: 1,
        USD: json.rates?.USD ?? FALLBACK_RATES.USD,
        SGD: json.rates?.SGD ?? FALLBACK_RATES.SGD,
        EUR: json.rates?.EUR ?? FALLBACK_RATES.EUR,
      },
      source: "LIVE_API",
      provider: "Frankfurter Exchange Rate API",
      updatedAt: json.date || new Date().toISOString().slice(0, 10),
    };

    cache = { data: result, expiresAt: Date.now() + CACHE_TTL_MS };
    return result;
  } catch {
    return {
      base: "IDR",
      rates: FALLBACK_RATES,
      source: "FALLBACK",
      provider: "Frankfurter API (fallback rate)",
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  }
}

export function convertFromIdr(
  amountIdr: number,
  currency: SupportedCurrency,
  rates: Record<SupportedCurrency, number>
): number {
  if (currency === "IDR") return amountIdr;
  const rate = rates[currency] ?? FALLBACK_RATES[currency];
  return Number((amountIdr * rate).toFixed(2));
}
