import { useCallback, useEffect, useSyncExternalStore } from "react";
import { apiRequest } from "../lib/client";

/**
 * Module-level store shared by every component that calls usePointsBalance().
 * This is what makes the balance update everywhere at once — PointsCard on
 * the home screen, the reward screen, the cart, etc. all read from this same
 * value, so a redemption anywhere in the app re-renders all of them without
 * anyone needing to manually refresh.
 */
let balance = 0;
let loading = true;
let initialized = false;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

function getBalanceSnapshot() {
  return balance;
}

function getLoadingSnapshot() {
  return loading;
}

async function fetchBalance() {
  loading = true;
  emitChange();

  try {
    const { balance: fresh } = await apiRequest<{ balance: number }>("/api/v1/points/balance");
    balance = fresh;
  } catch (err) {
    console.error("Failed to fetch points balance:", err);
  } finally {
    loading = false;
    initialized = true;
    emitChange();
  }
}

export function usePointsBalance() {
  const currentBalance = useSyncExternalStore(subscribe, getBalanceSnapshot);
  const isLoading = useSyncExternalStore(subscribe, getLoadingSnapshot);

  // Only the very first mounted consumer triggers the initial fetch —
  // every consumer after that just subscribes to the already-loaded value.
  useEffect(() => {
    if (!initialized) {
      fetchBalance();
    }
  }, []);

  // Call this after any points-changing action (redemption, etc.) from
  // anywhere in the app — every screen showing the balance updates at once.
  const refresh = useCallback(() => fetchBalance(), []);

  // Kept for backward compatibility with existing call sites — no longer
  // deducts locally, it re-syncs with the server's authoritative number,
  // same as refresh().
  const spend = useCallback(() => fetchBalance(), []);

  // Escape hatch for optimistic local updates if ever needed — updates the
  // shared store directly so every consumer reflects it immediately.
  const setBalance = useCallback((value: number | ((prev: number) => number)) => {
    balance = typeof value === "function" ? (value as (prev: number) => number)(balance) : value;
    emitChange();
  }, []);

  return { balance: currentBalance, setBalance, spend, refresh, loading: isLoading };
}