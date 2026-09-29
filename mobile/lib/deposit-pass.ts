import * as SecureStore from "expo-secure-store";
import { apiRequest } from "./client";

export interface DepositPass {
  depositPass: string;
  expiresAt: string;
}

export const createDepositPass = (): Promise<DepositPass> =>
  apiRequest<DepositPass>("/api/v1/user/deposit-pass", { method: "POST" });

export interface ReusableDepositPass {
  depositPass: string;
}

export const getOrCreateReusableDepositPass = (): Promise<ReusableDepositPass> =>
  apiRequest<ReusableDepositPass>("/api/v1/user/deposit-pass/reusable", {
    method: "POST",
  });

export const resetReusableDepositPass = (): Promise<ReusableDepositPass> =>
  apiRequest<ReusableDepositPass>("/api/v1/user/deposit-pass/reusable/reset", {
    method: "POST",
  });

const CACHE_KEY = "ecochain_deposit_pass_record";
let cacheMutation = Promise.resolve();

async function runCacheMutation(operation: () => Promise<void>): Promise<boolean> {
  let succeeded = false;
  cacheMutation = cacheMutation.then(async () => {
    try {
      await operation();
      succeeded = true;
    } catch (error) {
      console.warn(
        "Deposit pass cache mutation failed:",
        (error as Error)?.message,
      );
    }
  });
  await cacheMutation;
  return succeeded;
}

export async function getCachedDepositPass(
  userId: string,
): Promise<string | null> {
  if (!userId) return null;
  try {
    await cacheMutation;
    const raw = await SecureStore.getItemAsync(CACHE_KEY);
    if (!raw) return null;

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      console.warn(
        "Deposit pass cache corrupted: invalid JSON. Evicting record.",
      );
      await runCacheMutation(() => SecureStore.deleteItemAsync(CACHE_KEY));
      return null;
    }

    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("ownerId" in parsed) ||
      !("depositPass" in parsed) ||
      typeof (parsed as { ownerId?: unknown }).ownerId !== "string" ||
      typeof (parsed as { depositPass?: unknown }).depositPass !== "string" ||
      !(parsed as { depositPass: string }).depositPass.trim()
    ) {
      console.warn(
        "Deposit pass cache corrupted: malformed schema. Evicting record.",
      );
      await runCacheMutation(() => SecureStore.deleteItemAsync(CACHE_KEY));
      return null;
    }

    const record = parsed as { ownerId: string; depositPass: string };
    if (record.ownerId !== userId) {
      return null;
    }

    return record.depositPass.trim();
  } catch (readErr) {
    console.warn(
      "Failed to read deposit pass cache from SecureStore:",
      (readErr as Error)?.message,
    );
    return null;
  }
}

export async function setCachedDepositPass(
  userId: string,
  depositPass: string,
): Promise<boolean> {
  if (!userId || !depositPass) return false;
  return runCacheMutation(() =>
    SecureStore.setItemAsync(
      CACHE_KEY,
      JSON.stringify({ ownerId: userId, depositPass }),
    ),
  );
}

export const clearCachedDepositPass = (): Promise<boolean> =>
  runCacheMutation(() => SecureStore.deleteItemAsync(CACHE_KEY));
