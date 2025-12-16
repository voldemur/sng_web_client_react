import React, { useEffect, useState } from "react";
import type { WatchItem, WatchListState } from "../features/watch/watchTypes";
import { loadWatchList } from "../features/watch/mockWatchService";
import { formatPrice } from "../features/watch/openFormatter";
import { EntryOrderDialog } from "../features/orders/EntryOrderDialog";
import type { Direction } from "../core/types";
import { useQuotes } from "../features/quotes/useQuotes";
import { getBestBid, getBestOffer } from "../features/quotes/quotesTypes";

const initialState: WatchListState = {
  items: [],
  current: null,
  isLoading: false,
  error: null
};

export const WatchPage: React.FC = () => {
  const [state, setState] = useState<WatchListState>(initialState);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [orderDirection, setOrderDirection] = useState<Direction>("Buy");
  
  // Подписаться на котировки для текущего выбранного инструмента
  const quotes = useQuotes(state.current?.ticker ?? null);
  
  // Обновлять Bid/Ask в WatchItem из Quotes
  useEffect(() => {
    if (quotes && state.current) {
      const bestBid = getBestBid(quotes);
      const bestOffer = getBestOffer(quotes);
      
      setState((prev) => {
        if (!prev.current || prev.current.ticker.symbol !== quotes.ticker.symbol) {
          return prev;
        }
        
        const updatedItems = prev.items.map((item) => {
          if (item.ticker.symbol === quotes.ticker.symbol) {
            return {
              ...item,
              bid: bestBid
                ? { value: bestBid.price, precision: item.precision }
                : item.bid,
              offer: bestOffer
                ? { value: bestOffer.price, precision: item.precision }
                : item.offer
            };
          }
          return item;
        });
        
        const updatedCurrent = updatedItems.find(
          (item) => item.ticker.symbol === quotes.ticker.symbol
        );
        
        return {
          ...prev,
          items: updatedItems,
          current: updatedCurrent ?? prev.current
        };
      });
    }
  }, [quotes]);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, isLoading: true, error: null }));

    loadWatchList()
      .then((items) => {
        if (cancelled) return;
        setState({
          items,
          current: items[0] ?? null,
          isLoading: false,
          error: null
        });
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setState((s) => ({
          ...s,
          isLoading: false,
          error: e instanceof Error ? e.message : "Failed to load watch list"
        }));
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const onRowClick = (item: WatchItem) => {
    setState((s) => ({ ...s, current: item }));
  };

  const canTradeInstrument = (item: WatchItem | null): boolean => {
    if (!item) return false;
    const t = item.ticker.type;
    return (
      t === "FuturesContract" ||
      t === "Stock" ||
      t === "RepoStock" ||
      t === "Option" ||
      t === "CalendarSpread"
    );
  };

  const handleBuy = () => {
    if (!canTradeInstrument(state.current)) return;
    setOrderDirection("Buy");
    setOrderDialogOpen(true);
  };

  const handleSell = () => {
    if (!canTradeInstrument(state.current)) return;
    setOrderDirection("Sell");
    setOrderDialogOpen(true);
  };

  const handleDropAllOrders = () => {
    if (!canTradeInstrument(state.current)) return;
    console.log("Drop all orders for", state.current?.tickerSymbol);
  };

  const handleShowQuotes = () => {
    if (!canTradeInstrument(state.current)) return;
    console.log("Show quotes for", state.current?.tickerSymbol);
  };

  const { items, current, isLoading, error } = state;

  return (
    <section className="page">
      <header style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
        <div>
          <h1>Watch list</h1>
          <p style={{ marginTop: 4, opacity: 0.9 }}>
            Список инструментов с котировками (аналог WatchListView / WatchModule).
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          <button
            className="btn"
            onClick={handleBuy}
            disabled={!canTradeInstrument(current)}
          >
            Buy
          </button>
          <button
            className="btn"
            onClick={handleSell}
            disabled={!canTradeInstrument(current)}
          >
            Sell
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleDropAllOrders}
            disabled={!canTradeInstrument(current)}
          >
            Drop all orders
          </button>
          <button
            className="btn btn-ghost"
            onClick={handleShowQuotes}
            disabled={!canTradeInstrument(current)}
          >
            Show quotes
          </button>
        </div>
      </header>

      {isLoading && <div>Загрузка списка инструментов…</div>}
      {error && (
        <div style={{ color: "#fecaca", marginBottom: 8 }}>
          Ошибка загрузки: {error}
        </div>
      )}

      {!isLoading && items.length === 0 && !error && (
        <div>Нет инструментов в списке наблюдения.</div>
      )}

      {items.length > 0 && (
        <div className="watch-table-wrapper">
          <table className="watch-table">
            <thead>
              <tr>
                <th>Gate</th>
                <th>Market</th>
                <th>Security</th>
                <th>Bid</th>
                <th>Ask</th>
                <th>Min</th>
                <th>Max</th>
                <th>Open</th>
                <th>Last deal price</th>
                <th>High price limit</th>
                <th>Low price limit</th>
                <th>Prev. close price</th>
                <th>Sigma</th>
                <th>MAD</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isActive = item === current;
                return (
                  <tr
                    key={`${item.gateName}-${item.tickerSymbol}`}
                    className={isActive ? "row-active" : undefined}
                    onClick={() => onRowClick(item)}
                  >
                    <td>{item.gateName}</td>
                    <td>{item.exchangeName}</td>
                    <td>{item.tickerSymbol}</td>
                    <td>{formatPrice(item.bid)}</td>
                    <td>{formatPrice(item.offer)}</td>
                    <td>{formatPrice(item.low)}</td>
                    <td>{formatPrice(item.high)}</td>
                    <td>{formatPrice(item.open)}</td>
                    <td>{formatPrice(item.currentPrice)}</td>
                    <td>{formatPrice(item.highLimit)}</td>
                    <td>{formatPrice(item.lowLimit)}</td>
                    <td>{formatPrice(item.prevSessionPrice)}</td>
                    <td>{item.sigma ?? ""}</td>
                    <td>{item.mad ?? ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {state.current && (
        <EntryOrderDialog
          isOpen={orderDialogOpen}
          ticker={state.current.ticker}
          direction={orderDirection}
          initialPrice={
            orderDirection === "Buy"
              ? state.current.offer
              : state.current.bid
          }
          initialQuantity={1}
          onClose={() => setOrderDialogOpen(false)}
          onSuccess={() => {
            console.log("Order sent successfully");
          }}
        />
      )}
    </section>
  );
};



