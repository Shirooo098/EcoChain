import { SUCCESS, DANGER } from "./rewardStyles";

export interface StockMeta {
  label: string;
  color: string;
  bg: string;
  isOutOfStock: boolean;
}

const LOW_STOCK_THRESHOLD = 5; // fewer than this = "low stock"

/**
 * Single source of truth for how stock numbers are labeled/colored across
 * RedeemModal and Cart. Mirrors the backend's computeStockStatus tiers
 * (rewards.controller.ts) so the UI and the server never disagree.
 */
export function getStockMeta(stock?: number, stockStatus?: string): StockMeta {
  const qty = stock ?? 0;
  const isOutOfStock = stockStatus === "Out of Stock" || qty <= 0;
  const isLow = stockStatus === "Limited Stock" || (qty > 0 && qty < LOW_STOCK_THRESHOLD);

  if (isOutOfStock) {
    return { label: "Out of stock", color: DANGER, bg: "#FDEDEC", isOutOfStock: true };
  }

  if (isLow) {
    return { label: `Only ${qty} left`, color: "#B8860B", bg: "#FFF3D6", isOutOfStock: false };
  }

  return { label: `${qty} available`, color: SUCCESS, bg: "#EAF7EE", isOutOfStock: false };
}