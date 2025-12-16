import React from "react";
import type { VirtualDealFormData } from "./orderTypes";

type VirtualDealTabProps = {
  formData: VirtualDealFormData;
  onFormDataChange: (data: Partial<VirtualDealFormData>) => void;
};

export const VirtualDealTab: React.FC<VirtualDealTabProps> = ({
  formData,
  onFormDataChange
}) => {
  return (
    <>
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

        <div className="form-group">
          <label>Price:</label>
          <input
            type="number"
            step="any"
            value={formData.price || ""}
            onChange={(e) =>
              onFormDataChange({ price: parseFloat(e.target.value) || 0 })
            }
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label>Qty:</label>
          <input
            type="number"
            min="1"
            value={formData.quantity || ""}
            onChange={(e) =>
              onFormDataChange({
                quantity: parseInt(e.target.value, 10) || 0
              })
            }
            className="form-input"
            required
          />
        </div>

        <div className="form-group">
          <label>Direction:</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="virtual-direction"
                checked={formData.direction === "Buy"}
                onChange={() => onFormDataChange({ direction: "Buy" })}
              />
              Buy
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="virtual-direction"
                checked={formData.direction === "Sell"}
                onChange={() => onFormDataChange({ direction: "Sell" })}
              />
              Sell
            </label>
          </div>
        </div>
      </div>

      <details className="form-expander" open={true}>
        <summary>Параметры:</summary>
        <div className="form-grid" style={{ marginTop: 12 }}>
          <div className="form-group">
            <label>Gate:</label>
            <input
              type="text"
              value={formData.gate}
              readOnly
              className="form-input readonly"
            />
          </div>

          <div className="form-group">
            <label>Market:</label>
            <input
              type="text"
              value={formData.exchange}
              readOnly
              className="form-input readonly"
            />
          </div>

          <div className="form-group">
            <label>Board/Symbol:</label>
            <input
              type="text"
              value={formData.ticker?.symbol ?? ""}
              readOnly
              className="form-input readonly"
            />
          </div>

          <div className="form-group">
            <label>Deal time:</label>
            <input
              type="datetime-local"
              value={
                formData.dealTime
                  ? new Date(formData.dealTime.getTime() - formData.dealTime.getTimezoneOffset() * 60000)
                      .toISOString()
                      .slice(0, 16)
                  : ""
              }
              onChange={(e) =>
                onFormDataChange({
                  dealTime: e.target.value ? new Date(e.target.value) : null
                })
              }
              className="form-input"
            />
          </div>
        </div>
      </details>
    </>
  );
};

