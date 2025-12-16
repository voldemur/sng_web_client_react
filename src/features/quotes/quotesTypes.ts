import type { TickerSymbol } from "../../core/types";

export type QuoteItem = {
  price: number;
  quantity: number;
};

export type Quotes = {
  ticker: TickerSymbol;
  bids: QuoteItem[];
  offers: QuoteItem[];
  lastUpdate: string; // ISO date string
};

/**
 * Получить лучшую цену покупки (максимальную из bids).
 * Bids отсортированы от минимальной к максимальной цене.
 */
export function getBestBid(quotes: Quotes | null): QuoteItem | null {
  if (!quotes || quotes.bids.length === 0) return null;
  return quotes.bids[quotes.bids.length - 1];
}

/**
 * Получить лучшую цену продажи (минимальную из offers).
 * Offers отсортированы от минимальной к максимальной цене.
 */
export function getBestOffer(quotes: Quotes | null): QuoteItem | null {
  if (!quotes || quotes.offers.length === 0) return null;
  return quotes.offers[0];
}

