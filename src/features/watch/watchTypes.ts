import type { Decimal, PriceWithPrecision, TickerSymbol } from "../../core/types";

export type WatchItem = {
  ticker: TickerSymbol;
  exchangeName: string;
  gateName: string;
  tickerSymbol: string;

  precision: Decimal;

  currentPrice: PriceWithPrecision;
  bid: PriceWithPrecision;
  offer: PriceWithPrecision;
  changePercent: Decimal;
  change: PriceWithPrecision;
  open: PriceWithPrecision;
  close: PriceWithPrecision;
  prevSessionPrice: PriceWithPrecision;
  high: PriceWithPrecision;
  low: PriceWithPrecision;
  lowLimit: PriceWithPrecision;
  highLimit: PriceWithPrecision;
  sigma: Decimal;
  mad: Decimal;
};

export type WatchListState = {
  items: WatchItem[];
  current: WatchItem | null;
  isLoading: boolean;
  error: string | null;
};


