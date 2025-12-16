import type { WatchItem } from "./watchTypes";
import type { TickerSymbol } from "../../core/types";

function makeTicker(
  symbol: string,
  gateName: string,
  exchangeName: string
): TickerSymbol {
  return {
    symbol,
    type: "Stock",
    info: {
      gateName,
      exchangeName
    }
  };
}

export async function loadWatchList(): Promise<WatchItem[]> {
  // TODO: заменить на реальные вызовы backend / шины котировок.
  const precision = 2;

  const instruments: Array<{
    ticker: TickerSymbol;
    bid: number | null;
    offer: number | null;
    last: number | null;
    open: number | null;
    high: number | null;
    low: number | null;
  }> = [
    {
      ticker: makeTicker("SBER", "MOEX_GATE", "MOEX"),
      bid: 280.1,
      offer: 280.3,
      last: 280.2,
      open: 278.5,
      high: 281.0,
      low: 277.9
    },
    {
      ticker: makeTicker("GAZP", "MOEX_GATE", "MOEX"),
      bid: 170.5,
      offer: 170.6,
      last: 170.55,
      open: 168.0,
      high: 171.2,
      low: 167.7
    }
  ];

  return instruments.map((x) => ({
    ticker: x.ticker,
    exchangeName: x.ticker.info.exchangeName,
    gateName: x.ticker.info.gateName,
    tickerSymbol: x.ticker.symbol,
    precision,
    currentPrice: { value: x.last, precision },
    bid: { value: x.bid, precision },
    offer: { value: x.offer, precision },
    changePercent: null,
    change: { value: null, precision },
    open: { value: x.open, precision },
    close: { value: null, precision },
    prevSessionPrice: { value: null, precision },
    high: { value: x.high, precision },
    low: { value: x.low, precision },
    lowLimit: { value: null, precision },
    highLimit: { value: null, precision },
    sigma: null,
    mad: null
  }));
}


