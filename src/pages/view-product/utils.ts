import type {
  UnifiedInventoryItemType,
  UnifiedVariantPriceType,
  UnifiedVariantsType,
} from "@use-stall/types";

export const safe_to_string = (value: unknown): string => {
  if (value === null || value === undefined) return "-";
  const output = String(value).trim();
  return output.length > 0 ? output : "-";
};

export const safe_to_number = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return 0;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

export const format_quantity = (value: unknown): string => {
  const count = safe_to_number(value);
  return new Intl.NumberFormat("en-US").format(count);
};

export const format_currency = (
  value: unknown,
  currency = "USD",
  locale = "en-US",
): string => {
  const amount = safe_to_number(value);

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`;
  }
};

export const capitalize_words = (value: string): string => {
  return value
    .split(" ")
    .map((segment) =>
      segment.length > 0
        ? `${segment.charAt(0).toUpperCase()}${segment.slice(1).toLowerCase()}`
        : "",
    )
    .join(" ")
    .trim();
};

export const format_date = (value: string | undefined): string => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

export const pick_price = (prices: UnifiedVariantPriceType[], location: string) => {
  const list = Array.isArray(prices) ? prices : [];
  return list.find((entry) => entry.locations?.includes(location)) ?? list[0];
};

export const main_variant = (variants: UnifiedVariantsType[]) =>
  variants.find((variant) => variant.default) ?? variants[0];

export const sum_stock = (
  levels: UnifiedInventoryItemType[],
  key: "in_stock" | "on_hand" | "committed" | "unavailable" | "low_stock_threshold",
) =>
  key === "low_stock_threshold"
    ? Math.max(0, ...levels.map((level) => safe_to_number(level[key])))
    : levels.reduce((total, level) => total + safe_to_number(level[key]), 0);
