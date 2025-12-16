import type { TickerSymbol } from "../../core/types";
import type { Quotes } from "./quotesTypes";
import { API_BASE_URL } from "../../core/config";

/**
 * Сервис для получения котировок (стакан заявок).
 * 
 * Поддерживает два режима:
 * 1. HTTP polling - периодический запрос котировок
 * 2. WebSocket - подписка на поток котировок (рекомендуется)
 */

let ws: WebSocket | null = null;
let subscribers: Map<string, Set<(quotes: Quotes) => void>> = new Map();
let quotesCache: Map<string, Quotes> = new Map();

/**
 * Подписаться на обновления котировок для указанного тикера.
 * @param ticker Тикер для подписки
 * @param callback Функция обратного вызова при обновлении котировок
 * @returns Функция для отписки
 */
export function subscribeQuotes(
  ticker: TickerSymbol,
  callback: (quotes: Quotes) => void
): () => void {
  const key = getTickerKey(ticker);
  
  if (!subscribers.has(key)) {
    subscribers.set(key, new Set());
  }
  subscribers.get(key)!.add(callback);
  
  // Если есть кэшированные котировки, сразу вызвать callback
  const cached = quotesCache.get(key);
  if (cached) {
    callback(cached);
  }
  
  // Запустить WebSocket если ещё не запущен
  ensureWebSocketConnection();
  
  // Также запросить текущие котировки через HTTP
  fetchQuotes(ticker).catch(console.error);
  
  // Функция отписки
  return () => {
    const callbacks = subscribers.get(key);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        subscribers.delete(key);
      }
    }
  };
}

/**
 * Получить текущие котировки для тикера через HTTP.
 */
export async function fetchQuotes(ticker: TickerSymbol): Promise<Quotes | null> {
  try {
    const key = getTickerKey(ticker);
    const response = await fetch(
      `${API_BASE_URL}/api/quotes?gate=${encodeURIComponent(ticker.info.gateName)}&exchange=${encodeURIComponent(ticker.info.exchangeName)}&symbol=${encodeURIComponent(ticker.symbol)}`
    );
    
    if (!response.ok) {
      console.warn(`Failed to fetch quotes for ${key}: HTTP ${response.status}`);
      return null;
    }
    
    const quotes: Quotes = await response.json();
    quotesCache.set(key, quotes);
    
    // Уведомить подписчиков
    notifySubscribers(key, quotes);
    
    return quotes;
  } catch (error) {
    console.error(`Error fetching quotes for ${getTickerKey(ticker)}:`, error);
    return null;
  }
}

/**
 * Установить WebSocket соединение для получения потока котировок.
 */
function ensureWebSocketConnection(): void {
  if (ws && ws.readyState === WebSocket.OPEN) {
    return;
  }
  
  if (ws) {
    ws.close();
  }
  
  const wsUrl = API_BASE_URL.replace(/^http/, "ws") + "/ws/quotes";
  
  try {
    ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log("Quotes WebSocket connected");
      // Подписаться на все активные тикеры
      const tickers = Array.from(subscribers.keys());
      if (tickers.length > 0) {
        ws?.send(JSON.stringify({ type: "subscribe", tickers }));
      }
    };
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "quotes" && data.quotes) {
          const quotes: Quotes = data.quotes;
          const key = getTickerKey(quotes.ticker);
          quotesCache.set(key, quotes);
          notifySubscribers(key, quotes);
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };
    
    ws.onerror = (error) => {
      console.error("Quotes WebSocket error:", error);
    };
    
    ws.onclose = () => {
      console.log("Quotes WebSocket closed");
      ws = null;
      // Попытаться переподключиться через 3 секунды
      setTimeout(() => {
        if (subscribers.size > 0) {
          ensureWebSocketConnection();
        }
      }, 3000);
    };
  } catch (error) {
    console.error("Failed to create WebSocket connection:", error);
    // Fallback на HTTP polling
    startPolling();
  }
}

/**
 * Запустить периодический опрос котировок через HTTP (fallback).
 */
let pollingInterval: number | null = null;

function startPolling(): void {
  if (pollingInterval !== null) return;
  
  pollingInterval = window.setInterval(() => {
    const tickers = Array.from(subscribers.keys());
    tickers.forEach((key) => {
      // Парсим ключ обратно в тикер (упрощённо)
      // В реальности лучше хранить маппинг key -> ticker
      const parts = key.split("|");
      if (parts.length === 3) {
        const ticker: TickerSymbol = {
          symbol: parts[2],
          type: "Stock", // TODO: определить тип
          info: {
            gateName: parts[0],
            exchangeName: parts[1]
          }
        };
        fetchQuotes(ticker).catch(console.error);
      }
    });
  }, 1000); // Опрос каждую секунду
}

function getTickerKey(ticker: TickerSymbol): string {
  return `${ticker.info.gateName}|${ticker.info.exchangeName}|${ticker.symbol}`;
}

function notifySubscribers(key: string, quotes: Quotes): void {
  const callbacks = subscribers.get(key);
  if (callbacks) {
    callbacks.forEach((callback) => {
      try {
        callback(quotes);
      } catch (error) {
        console.error("Error in quotes callback:", error);
      }
    });
  }
}

/**
 * Получить кэшированные котировки для тикера.
 */
export function getCachedQuotes(ticker: TickerSymbol): Quotes | null {
  return quotesCache.get(getTickerKey(ticker)) ?? null;
}

