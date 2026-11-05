import { apiRequest } from "./client";
import { CATEGORY_ICONS } from "./rewards";
import type { RedemptionResult, RedemptionLineItem } from "../types/rewards";

interface BackendRedemptionItem {
  id: string;
  title: string;
  points: number;
  category?: string;
  image?: string;    // NEW
  quantity: number;
}

interface BackendRedemption {
  id: string;
  claimCode: string;
  qrValue: string;
  status: RedemptionResult["status"];
  redeemedAt: string;
  expiresAt?: string;
  pickupLocation?: string;
  totalPoints: number;
  remainingPoints?: number;
  items: BackendRedemptionItem[];
}

function toLineItem(item: BackendRedemptionItem): RedemptionLineItem {
  return {
    id: item.id,
    title: item.title,
    points: item.points,
    icon: CATEGORY_ICONS[item.category ?? ""] ?? "🎁",
    image: item.image || undefined,   // NEW
    quantity: item.quantity,
  };
}

function toRedemptionResult(r: BackendRedemption): RedemptionResult {
  const items = r.items.map(toLineItem);

  return {
    id: r.id,
    claimCode: r.claimCode,
    qrValue: r.qrValue,
    status: r.status,
    redeemedAt: r.redeemedAt,
    expiresAt: r.expiresAt,
    pickupLocation: r.pickupLocation,
    reward:
      items.length === 1
        ? items[0]
        : { id: "bundle", title: `${items.length} Rewards`, points: r.totalPoints, icon: "🎁" },
    items,
  };
}

export async function redeemItems(
  items: { rewardId: string; quantity: number }[]
): Promise<RedemptionResult> {
  const raw = await apiRequest<BackendRedemption>("/api/v1/redemptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items }),
  });

  return toRedemptionResult(raw);
}

export async function fetchRedemptionHistory(): Promise<RedemptionResult[]> {
  const raw = await apiRequest<BackendRedemption[]>("/api/v1/redemptions");

  return raw.map(toRedemptionResult);
}