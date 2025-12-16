import type { TickerSymbol, Direction } from "../../core/types";

export type EntryOrderFormData = {
  ticker: TickerSymbol | null;
  gate: string;
  exchange: string;
  price: number;
  quantity: number;
  direction: Direction;
  moc: boolean;
  externalOrderId: string;
  internalOrderId: string | null;
};

export type VirtualDealFormData = {
  ticker: TickerSymbol | null;
  gate: string;
  exchange: string;
  price: number;
  quantity: number;
  direction: Direction;
  strategyId: number | null;
  linkStrategyId: number | null;
  linkPositionId: number | null;
  dealTime: Date | null;
};

export type OrderItem = {
  internalOrderId: number;
  externalOrderId: string;
  externalDealId: string;
  ticker: TickerSymbol;
  orderTime: string; // ISO date string
  direction: Direction;
  price: number;
  quantity: number;
  account: string;
  isMarketOnClose: boolean;
  strategyId?: number;
  linkStrategyId?: number;
  linkPositionId?: number;
};

export type BindDealFormData = {
  strategyId: number | null;
  linkStrategyId: number | null;
  linkPositionId: number | null;
  selectedOrders: OrderItem[];
  mocDealsOnly: boolean;
};

export type SentOrder = {
  ticker: TickerSymbol;
  direction: Direction;
  price: number;
  quantity: number;
  moc: boolean;
  externalOrderId?: string;
  internalOrderId?: number | null;
  strategyId?: number;
  linkStrategyId?: number;
  linkPositionId?: number;
};

export type VirtualDeal = {
  ticker: TickerSymbol;
  direction: Direction;
  price: number;
  quantity: number;
  strategyId: number;
  linkStrategyId: number;
  linkPositionId: number;
  dealTime: Date;
};

export type BindOrderRequest = {
  strategyId: number;
  linkStrategyId: number;
  linkPositionId: number;
  orders: OrderItem[];
};

export type EntryOrderDialogState = {
  isOpen: boolean;
  formData: EntryOrderFormData;
  isLoading: boolean;
  error: string | null;
};

