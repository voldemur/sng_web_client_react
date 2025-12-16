export type Decimal = number | null;

export type PriceWithPrecision = {
  value: Decimal;
  precision: Decimal;
};

export type FinancialInstrumentType =
  | "FuturesContract"
  | "Stock"
  | "RepoStock"
  | "Option"
  | "CalendarSpread"
  | "Other";

export type TickerInfo = {
  gateName: string;
  exchangeName: string;
};

export type TickerSymbol = {
  symbol: string;
  type: FinancialInstrumentType;
  info: TickerInfo;
};

export type Direction = "Buy" | "Sell";


