import type { PriceWithPrecision } from "../../core/types";

export function formatPrice(value: PriceWithPrecision): string {
  if (!value || value.value == null) {
    return "";
  }

  const precision = value.precision ?? 0;
  const digits = Math.max(0, Math.min(10, Number(precision)));

  return value.value.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
}


