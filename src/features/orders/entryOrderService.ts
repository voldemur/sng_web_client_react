import type { SentOrder, VirtualDeal, BindOrderRequest } from "./orderTypes";
import { API_BASE_URL } from "../../core/config";

/**
 * Сервис для отправки ордеров.
 * Здесь реализована реальная отправка через HTTP API backend-а.
 *
 * Ожидается, что на стороне сервера есть endpoint:
 *   POST {API_BASE_URL}/api/orders
 * который принимает JSON с полями SentOrder и возвращает 200/201 при успехе.
 */
export async function sendOrder(order: SentOrder): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(order)
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const text = await response.text();
      if (text) {
        message += `: ${text}`;
      }
    } catch {
      // ignore
    }
    throw new Error(`Ошибка отправки ордера: ${message}`);
  }
}

/**
 * Отправить виртуальную сделку.
 * Ожидается endpoint: POST {API_BASE_URL}/api/virtual-deals
 */
export async function sendVirtualDeal(deal: VirtualDeal): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/virtual-deals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      ...deal,
      dealTime: deal.dealTime.toISOString()
    })
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const text = await response.text();
      if (text) {
        message += `: ${text}`;
      }
    } catch {
      // ignore
    }
    throw new Error(`Ошибка отправки виртуальной сделки: ${message}`);
  }
}

/**
 * Привязать ордера к стратегии.
 * Ожидается endpoint: POST {API_BASE_URL}/api/bind-orders
 */
export async function bindOrders(request: BindOrderRequest): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/bind-orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(request)
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const text = await response.text();
      if (text) {
        message += `: ${text}`;
      }
    } catch {
      // ignore
    }
    throw new Error(`Ошибка привязки ордеров: ${message}`);
  }
}

/**
 * Получить список ордеров для привязки.
 * Ожидается endpoint: GET {API_BASE_URL}/api/orders?mocOnly={mocOnly}
 */
export async function fetchOrdersForBinding(mocOnly: boolean = false): Promise<any[]> {
  const response = await fetch(
    `${API_BASE_URL}/api/orders?mocOnly=${mocOnly}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Ошибка загрузки ордеров: HTTP ${response.status}`);
  }

  return response.json();
}


