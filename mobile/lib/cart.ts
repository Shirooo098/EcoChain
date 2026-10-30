import { apiRequest } from "./client";
import { CATEGORY_ICONS } from "./rewards";
import type { CartItem } from "../types/rewards";

interface BackendCartItem {
  id: string; // reward id
  title: string;
  points: number;
  description?: string;
  image?: string;
  category?: string;
  stock?: number;
  stockStatus?: string;
  quantity: number;
}

function toCartItem(r: BackendCartItem): CartItem {
  return {
    id: r.id,
    title: r.title,
    points: r.points,
    icon: CATEGORY_ICONS[r.category ?? ""] ?? "🎁",
    description: r.description,
    image: r.image,
    category: r.category,
    stock: r.stock,
    stockStatus: r.stockStatus as CartItem["stockStatus"],
    quantity: r.quantity,
  };
}

export async function fetchCart(): Promise<CartItem[]> {
  const rows = await apiRequest<BackendCartItem[]>("/api/v1/cart");

  return rows.map(toCartItem);
}

export async function addToCart(rewardId: string, quantity = 1): Promise<CartItem[]> {
  const rows = await apiRequest<BackendCartItem[]>("/api/v1/cart/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rewardId, quantity }),
  });

  return rows.map(toCartItem);
}

export async function updateCartItemQuantity(rewardId: string, quantity: number): Promise<CartItem[]> {
  const rows = await apiRequest<BackendCartItem[]>(`/api/v1/cart/items/${rewardId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
  });

  return rows.map(toCartItem);
}

export async function removeCartItem(rewardId: string): Promise<CartItem[]> {
  const rows = await apiRequest<BackendCartItem[]>(`/api/v1/cart/items/${rewardId}`, { method: "DELETE" });

  return rows.map(toCartItem);
}