import { useEffect, useState } from "react";
import type { TickerSymbol } from "../../core/types";
import type { Quotes } from "./quotesTypes";
import { subscribeQuotes, getCachedQuotes } from "./quotesService";

/**
 * React hook для подписки на котировки тикера.
 * 
 * @param ticker Тикер для подписки (null для отписки)
 * @returns Текущие котировки или null
 */
export function useQuotes(ticker: TickerSymbol | null): Quotes | null {
  const [quotes, setQuotes] = useState<Quotes | null>(null);
  
  useEffect(() => {
    if (!ticker) {
      setQuotes(null);
      return;
    }
    
    // Проверить кэш
    const cached = getCachedQuotes(ticker);
    if (cached) {
      setQuotes(cached);
    }
    
    // Подписаться на обновления
    const unsubscribe = subscribeQuotes(ticker, (newQuotes) => {
      setQuotes(newQuotes);
    });
    
    return () => {
      unsubscribe();
    };
  }, [ticker]);
  
  return quotes;
}

