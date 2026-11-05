import type { Reward, RewardInput } from "@/types/reward";
import { z } from "zod";

export const rewardImageSchema = z.custom<File>(
  (file) =>
    file instanceof File &&
    ["image/jpeg", "image/png", "image/webp"].includes(file.type) &&
    file.size <= 5 * 1024 * 1024,
  "Image must be JPEG, PNG, or WebP and no larger than 5MB.",
);

export const rewardSchema = z.object({
  title: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(50),
  points: z.number().int().positive(),
  quantity: z.number().int().nonnegative(),
  status: z.enum(["Active", "Draft"]),
  description: z.string().trim().max(500),
});

const rewardUpdateSchema = rewardSchema.partial();
const rewardIdSchema = z.string().uuid();
const orderedRewardIdsSchema = z.array(rewardIdSchema).min(1).refine((ids) => new Set(ids).size === ids.length, "Reward IDs must be unique.");

function validateImage(imageFile?: File | null) {
  if (imageFile) rewardImageSchema.parse(imageFile);
}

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
  const validated = rewardSchema.parse(data);
  validateImage(imageFile);
  const fd = new FormData();
  fd.append("title", validated.title);
  fd.append("category", validated.category);
  fd.append("points", String(validated.points));
  fd.append("quantity", String(validated.quantity));
  fd.append("status", validated.status);
  fd.append("description", validated.description);

  if (imageFile) fd.append("image", imageFile);

  return request<Reward>("", { method: "POST", body: fd });
}

export function updateReward(
  id: string,
  updates: Partial<RewardInput>,
  imageFile?: File | null,
  removeImage?: boolean
) {
  const validatedId = rewardIdSchema.parse(id);
  const validated = rewardUpdateSchema.parse(updates);
  validateImage(imageFile);
  const fd = new FormData();
  Object.entries(validated).forEach(([k, v]) => fd.append(k, String(v)));

  if (imageFile) fd.append("image", imageFile);

  if (removeImage) fd.append("removeImage", "true");

  return request<Reward>(`/${encodeURIComponent(validatedId)}`, { method: "PATCH", body: fd });
}

export const deleteReward = (id: string) => {
  const validatedId = rewardIdSchema.parse(id);

  return request<{ success: boolean }>(`/${encodeURIComponent(validatedId)}`, { method: "DELETE" });
};

export const reorderRewards = (orderedIds: string[]) => {
  const validatedIds = orderedRewardIdsSchema.parse(orderedIds);

  return request<{ success: boolean }>("/reorder/bulk", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderedIds: validatedIds }),
  });
};
