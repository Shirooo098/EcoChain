import type { Reward, RewardInput } from "@/types/reward";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}/api/v1/rewards${path}`, {
    credentials: "include", // sends the better-auth session cookie (web)
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const fetchRewards = () => request<Reward[]>("");

export function createReward(data: RewardInput, imageFile?: File | null) {
  const fd = new FormData();
  fd.append("title", data.title);
  fd.append("category", data.category);
  fd.append("points", String(data.points));
  fd.append("quantity", String(data.quantity));
  fd.append("status", data.status);
  fd.append("description", data.description);
  if (imageFile) fd.append("image", imageFile);
  return request<Reward>("", { method: "POST", body: fd });
}

export function updateReward(
  id: string,
  updates: Partial<RewardInput>,
  imageFile?: File | null,
  removeImage?: boolean
) {
  const fd = new FormData();
  Object.entries(updates).forEach(([k, v]) => v !== undefined && fd.append(k, String(v)));
  if (imageFile) fd.append("image", imageFile);
  if (removeImage) fd.append("removeImage", "true");
  return request<Reward>(`/${id}`, { method: "PATCH", body: fd });
}

export const deleteReward = (id: string) =>
  request<{ success: boolean }>(`/${id}`, { method: "DELETE" });

export const reorderRewards = (orderedIds: string[]) =>
  request<{ success: boolean }>("/reorder/bulk", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderedIds }),
  });