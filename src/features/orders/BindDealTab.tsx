import React, { useState, useEffect } from "react";
import type { BindDealFormData, OrderItem } from "./orderTypes";
import { fetchOrdersForBinding } from "./entryOrderService";

type BindDealTabProps = {
  formData: BindDealFormData;
  onFormDataChange: (data: Partial<BindDealFormData>) => void;
  isLoading: boolean;
};

export const BindDealTab: React.FC<BindDealTabProps> = ({
  formData,
  onFormDataChange,
  isLoading
}) => {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const handleGetDeals = async () => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const fetchedOrders = await fetchOrdersForBinding(formData.mocDealsOnly);
      setOrders(fetchedOrders);
      onFormDataChange({ selectedOrders: [] });
    } catch (err) {
      setOrdersError(
        err instanceof Error ? err.message : "Ошибка загрузки ордеров"
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleOrderSelect = (order: OrderItem, selected: boolean) => {
    if (selected) {
      onFormDataChange({
        selectedOrders: [...formData.selectedOrders, order]
      });
    } else {
      onFormDataChange({
        selectedOrders: formData.selectedOrders.filter((o) => o !== order)
      });
    }
  };

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleGetDeals}
            disabled={loadingOrders || isLoading}
          >
            {loadingOrders ? "Loading..." : "Get deals ..."}
          </button>
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="checkbox"
              checked={formData.mocDealsOnly}
              onChange={(e) =>
                onFormDataChange({ mocDealsOnly: e.target.checked })
              }
            />
            MoC deals only
          </label>
        </div>

        {ordersError && (
          <div className="form-error" style={{ marginBottom: 12 }}>
            {ordersError}
          </div>
        )}

        {orders.length > 0 && (
          <div className="watch-table-wrapper" style={{ maxHeight: 300, overflowY: "auto" }}>
            <table className="watch-table">
              <thead>
                <tr>
                  <th style={{ width: 30 }}>
                    <input
                      type="checkbox"
                      checked={
                        orders.length > 0 &&
                        formData.selectedOrders.length === orders.length
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          onFormDataChange({ selectedOrders: orders });
                        } else {
                          onFormDataChange({ selectedOrders: [] });
                        }
                      }}
                    />
                  </th>
                  <th>Gate</th>
                  <th>Market</th>
                  <th>Board:Symbol</th>
                  <th>Time</th>
                  <th>InternalOrderID</th>
                  <th>Account</th>
                  <th>Qty</th>
                  <th>Side</th>
                  <th>Price</th>
                  <th>ExternalOrderID</th>
                  <th>ExternalDealID</th>
                  <th>MoC</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, idx) => {
                  const isSelected = formData.selectedOrders.includes(order);
                  return (
                    <tr
                      key={idx}
                      className={isSelected ? "row-active" : undefined}
                      onClick={() => handleOrderSelect(order, !isSelected)}
                      style={{ cursor: "pointer" }}
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleOrderSelect(order, e.target.checked);
                          }}
                        />
                      </td>
                      <td>{order.ticker.info.gateName}</td>
                      <td>{order.ticker.info.exchangeName}</td>
                      <td>{order.ticker.symbol}</td>
                      <td>{new Date(order.orderTime).toLocaleString()}</td>
                      <td>{order.internalOrderId}</td>
                      <td>{order.account}</td>
                      <td>{order.quantity}</td>
                      <td>{order.direction}</td>
                      <td>{order.price}</td>
                      <td>{order.externalOrderId}</td>
                      <td>{order.externalDealId}</td>
                      <td>{order.isMarketOnClose ? "MoC" : ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>StrategyId:</label>
          <input
            type="number"
            value={formData.strategyId ?? ""}
            onChange={(e) =>
              onFormDataChange({
                strategyId: e.target.value ? parseInt(e.target.value, 10) : null
              })
            }
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>LinkStrategyId:</label>
          <input
            type="number"
            value={formData.linkStrategyId ?? ""}
            onChange={(e) =>
              onFormDataChange({
                linkStrategyId: e.target.value
                  ? parseInt(e.target.value, 10)
                  : null
              })
            }
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label>LinkPositionId:</label>
          <input
            type="number"
            value={formData.linkPositionId ?? ""}
            onChange={(e) =>
              onFormDataChange({
                linkPositionId: e.target.value
                  ? parseInt(e.target.value, 10)
                  : null
              })
            }
            className="form-input"
          />
        </div>
      </div>
    </>
  );
};

