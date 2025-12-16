import React from "react";
import type { EntryOrderFormData } from "./orderTypes";

type EntryOrderTabProps = {
  formData: EntryOrderFormData;
  onFormDataChange: (data: Partial<EntryOrderFormData>) => void;
  hasUserEdited: boolean;
  onUserEdit: () => void;
};

export const EntryOrderTab: React.FC<EntryOrderTabProps> = ({
  formData,
  onFormDataChange,
  hasUserEdited,
  onUserEdit
}) => {
  return (
    <>
      <div className="form-grid">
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
          <label>Price:</label>
          <input
            type="number"
            step="any"
            value={formData.price || ""}
            onChange={(e) => {
              onUserEdit();
              onFormDataChange({ price: parseFloat(e.target.value) || 0 });
            }}
            disabled={formData.moc}
            className="form-input"
            required={!formData.moc}
          />
        </div>

        <div className="form-group">
          <label>Qty:</label>
          <input
            type="number"
            min="1"
            value={formData.quantity || ""}
            onChange={(e) => {
              onUserEdit();
              onFormDataChange({ quantity: parseInt(e.target.value, 10) || 0 });
            }}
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
                name="direction"
                checked={formData.direction === "Buy"}
                onChange={() => onFormDataChange({ direction: "Buy" })}
              />
              Buy
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="direction"
                checked={formData.direction === "Sell"}
                onChange={() => onFormDataChange({ direction: "Sell" })}
              />
              Sell
            </label>
          </div>
        </div>

        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={formData.moc}
              onChange={(e) => onFormDataChange({ moc: e.target.checked })}
            />
            MoC
          </label>
        </div>
      </div>
    </>
  );
};

