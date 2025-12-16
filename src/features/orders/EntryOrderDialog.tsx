import React, { useState, useEffect } from "react";
import type { TickerSymbol, Direction, PriceWithPrecision } from "../../core/types";
import type {
  EntryOrderFormData,
  VirtualDealFormData,
  BindDealFormData
} from "./orderTypes";
import { sendOrder, sendVirtualDeal, bindOrders } from "./entryOrderService";
import { useQuotes } from "../quotes/useQuotes";
import { getBestBid, getBestOffer } from "../quotes/quotesTypes";
import { EntryOrderTab } from "./EntryOrderTab";
import { VirtualDealTab } from "./VirtualDealTab";
import { BindDealTab } from "./BindDealTab";

type EntryOrderDialogProps = {
  isOpen: boolean;
  ticker: TickerSymbol | null;
  direction: Direction;
  initialPrice?: PriceWithPrecision;
  initialQuantity?: number;
  onClose: () => void;
  onSuccess?: () => void;
};

type TabType = "entry" | "virtual" | "bind";

const initialEntryFormData: EntryOrderFormData = {
  ticker: null,
  gate: "",
  exchange: "",
  price: 0,
  quantity: 0,
  direction: "Buy",
  moc: false,
  externalOrderId: "",
  internalOrderId: null
};

const initialVirtualFormData: VirtualDealFormData = {
  ticker: null,
  gate: "",
  exchange: "",
  price: 0,
  quantity: 0,
  direction: "Buy",
  strategyId: null,
  linkStrategyId: null,
  linkPositionId: null,
  dealTime: null
};

const initialBindFormData: BindDealFormData = {
  strategyId: null,
  linkStrategyId: null,
  linkPositionId: null,
  selectedOrders: [],
  mocDealsOnly: false
};

export const EntryOrderDialog: React.FC<EntryOrderDialogProps> = ({
  isOpen,
  ticker,
  direction,
  initialPrice,
  initialQuantity,
  onClose,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState<TabType>("entry");
  const [entryFormData, setEntryFormData] = useState<EntryOrderFormData>(initialEntryFormData);
  const [virtualFormData, setVirtualFormData] = useState<VirtualDealFormData>(initialVirtualFormData);
  const [bindFormData, setBindFormData] = useState<BindDealFormData>(initialBindFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isMoveExpanded, setIsMoveExpanded] = useState(false);
  const [hasUserEdited, setHasUserEdited] = useState(false);
  
  // Подписаться на котировки для текущего тикера
  const quotes = useQuotes(ticker);

  useEffect(() => {
    if (isOpen && ticker) {
      let priceValue = initialPrice?.value ?? 0;
      let qty = initialQuantity ?? 0;
      
      // Если есть котировки, использовать их для автозаполнения
      if (quotes) {
        if (direction === "Buy") {
          const bestOffer = getBestOffer(quotes);
          if (bestOffer) {
            priceValue = bestOffer.price;
            qty = bestOffer.quantity;
          }
        } else {
          const bestBid = getBestBid(quotes);
          if (bestBid) {
            priceValue = bestBid.price;
            qty = bestBid.quantity;
          }
        }
      }
      
      setEntryFormData({
        ticker,
        gate: ticker.info.gateName,
        exchange: ticker.info.exchangeName,
        price: priceValue,
        quantity: qty,
        direction,
        moc: false,
        externalOrderId: "",
        internalOrderId: null
      });
      
      setVirtualFormData({
        ticker,
        gate: ticker.info.gateName,
        exchange: ticker.info.exchangeName,
        price: priceValue,
        quantity: qty,
        direction,
        strategyId: null,
        linkStrategyId: null,
        linkPositionId: null,
        dealTime: new Date()
      });
      
      setError(null);
      setHasUserEdited(false);
    } else if (!isOpen) {
      setEntryFormData(initialEntryFormData);
      setVirtualFormData(initialVirtualFormData);
      setBindFormData(initialBindFormData);
      setError(null);
      setActiveTab("entry");
    }
  }, [isOpen, ticker, direction, initialPrice, initialQuantity, quotes]);
  
  useEffect(() => {
    if (isOpen && ticker && quotes && !hasUserEdited && activeTab === "entry") {
      setEntryFormData((prev) => {
        let newPrice = prev.price;
        let newQuantity = prev.quantity;
        
        if (prev.direction === "Buy") {
          const bestOffer = getBestOffer(quotes);
          if (bestOffer) {
            newPrice = bestOffer.price;
            newQuantity = bestOffer.quantity;
          }
        } else {
          const bestBid = getBestBid(quotes);
          if (bestBid) {
            newPrice = bestBid.price;
            newQuantity = bestBid.quantity;
          }
        }
        
        return {
          ...prev,
          price: newPrice,
          quantity: newQuantity
        };
      });
    }
  }, [quotes, isOpen, ticker, hasUserEdited, activeTab]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);

    try {
      if (activeTab === "entry") {
        if (!entryFormData.ticker || entryFormData.quantity <= 0) {
          setError("Укажите инструмент и количество > 0");
          setIsLoading(false);
          return;
        }

        await sendOrder({
          ticker: entryFormData.ticker,
          direction: entryFormData.direction,
          price: entryFormData.moc ? 0 : entryFormData.price,
          quantity: entryFormData.quantity,
          moc: entryFormData.moc,
          externalOrderId: entryFormData.externalOrderId || undefined,
          internalOrderId: entryFormData.internalOrderId
            ? parseInt(entryFormData.internalOrderId, 10)
            : undefined
        });
      } else if (activeTab === "virtual") {
        if (
          !virtualFormData.ticker ||
          virtualFormData.quantity <= 0 ||
          !virtualFormData.strategyId ||
          !virtualFormData.linkStrategyId ||
          !virtualFormData.linkPositionId
        ) {
          setError("Заполните все обязательные поля");
          setIsLoading(false);
          return;
        }

        await sendVirtualDeal({
          ticker: virtualFormData.ticker,
          direction: virtualFormData.direction,
          price: virtualFormData.price,
          quantity: virtualFormData.quantity,
          strategyId: virtualFormData.strategyId,
          linkStrategyId: virtualFormData.linkStrategyId,
          linkPositionId: virtualFormData.linkPositionId,
          dealTime: virtualFormData.dealTime ?? new Date()
        });
      } else if (activeTab === "bind") {
        if (
          !bindFormData.strategyId ||
          !bindFormData.linkStrategyId ||
          !bindFormData.linkPositionId ||
          bindFormData.selectedOrders.length === 0
        ) {
          setError("Выберите ордера и укажите стратегии");
          setIsLoading(false);
          return;
        }

        await bindOrders({
          strategyId: bindFormData.strategyId,
          linkStrategyId: bindFormData.linkStrategyId,
          linkPositionId: bindFormData.linkPositionId,
          orders: bindFormData.selectedOrders
        });
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка отправки");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  const canSubmit =
    activeTab === "entry"
      ? entryFormData.ticker && entryFormData.quantity > 0
      : activeTab === "virtual"
      ? virtualFormData.ticker &&
        virtualFormData.quantity > 0 &&
        virtualFormData.strategyId !== null &&
        virtualFormData.linkStrategyId !== null &&
        virtualFormData.linkPositionId !== null
      : bindFormData.strategyId !== null &&
        bindFormData.linkStrategyId !== null &&
        bindFormData.linkPositionId !== null &&
        bindFormData.selectedOrders.length > 0;

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 900 }}>
        <div className="modal-header">
          <h2>Entry orders</h2>
          <button className="modal-close" onClick={handleCancel}>×</button>
        </div>

        <div className="tabs-container">
          <div className="tabs-header">
            <button
              type="button"
              className={`tab-button ${activeTab === "entry" ? "active" : ""}`}
              onClick={() => setActiveTab("entry")}
            >
              Entry order
            </button>
            <button
              type="button"
              className={`tab-button ${activeTab === "virtual" ? "active" : ""}`}
              onClick={() => setActiveTab("virtual")}
            >
              Virtual deal
            </button>
            <button
              type="button"
              className={`tab-button ${activeTab === "bind" ? "active" : ""}`}
              onClick={() => setActiveTab("bind")}
            >
              Bind deal
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="tab-content" style={{ padding: "20px 22px" }}>
              {activeTab === "entry" && (
                <>
                  <EntryOrderTab
                    formData={entryFormData}
                    onFormDataChange={(data) => {
                      setEntryFormData((prev) => ({ ...prev, ...data }));
                    }}
                    hasUserEdited={hasUserEdited}
                    onUserEdit={() => setHasUserEdited(true)}
                  />

                  <details className="form-expander" open={isMoveExpanded}>
                    <summary
                      onClick={(e) => {
                        e.preventDefault();
                        setIsMoveExpanded(!isMoveExpanded);
                      }}
                    >
                      Move
                    </summary>
                    <div className="form-grid" style={{ marginTop: 12 }}>
                      <div className="form-group">
                        <label>External order id:</label>
                        <input
                          type="text"
                          value={entryFormData.externalOrderId}
                          onChange={(e) =>
                            setEntryFormData({
                              ...entryFormData,
                              externalOrderId: e.target.value
                            })
                          }
                          className="form-input"
                        />
                      </div>

                      <div className="form-group">
                        <label>Internal order id:</label>
                        <input
                          type="text"
                          value={entryFormData.internalOrderId ?? ""}
                          onChange={(e) =>
                            setEntryFormData({
                              ...entryFormData,
                              internalOrderId: e.target.value || null
                            })
                          }
                          className="form-input"
                        />
                      </div>
                    </div>
                  </details>
                </>
              )}

              {activeTab === "virtual" && (
                <VirtualDealTab
                  formData={virtualFormData}
                  onFormDataChange={(data) => {
                    setVirtualFormData((prev) => ({ ...prev, ...data }));
                  }}
                />
              )}

              {activeTab === "bind" && (
                <BindDealTab
                  formData={bindFormData}
                  onFormDataChange={(data) => {
                    setBindFormData((prev) => ({ ...prev, ...data }));
                  }}
                  isLoading={isLoading}
                />
              )}
            </div>

            {error && (
              <div className="form-error" style={{ margin: "0 22px 12px" }}>
                {error}
              </div>
            )}

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancel}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn"
                disabled={isLoading || !canSubmit}
              >
                {isLoading
                  ? "Sending..."
                  : activeTab === "bind"
                  ? "Bind"
                  : "Ok"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
