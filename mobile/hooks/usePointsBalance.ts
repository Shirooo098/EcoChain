import { useCallback, useSyncExternalStore } from "react";
import { useFocusEffect } from "expo-router";
import { apiRequest } from "../lib/client";

const FETCH_TIMEOUT_MS = 15000;

/**
 * Module-level store shared by every component that calls usePointsBalance().
 * This is what makes the balance update everywhere at once — PointsCard on
 * the home screen, the reward screen, the cart, etc. all read from this same
 * value, so a redemption anywhere in the app re-renders all of them without
 * anyone needing to manually refresh.
 */
let balance = 0;
let loading = true;
let pending = false;
let currentUserId: string | null = null;
// Only the latest request may touch the store, so a late response can't
// overwrite newer data or a balance cleared by sign-out.
let requestId = 0;
const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

export function getBalanceSnapshot() {
  return balance;
}

function getLoadingSnapshot() {
  return loading;
}

function getUserSnapshot() {
  return currentUserId;
}

export async function fetchBalance() {
  // A stored token can outlive the session state, so the signed-in user decides.
  if (!currentUserId) return;

  const id = ++requestId;
  pending = true;
  loading = true;
  emitChange();

  // A stalled request would otherwise block every later focus fetch.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const { balance: fresh } = await apiRequest<{ balance: number }>(
      "/api/v1/points/balance",
      { signal: controller.signal },
    );

    if (id === requestId) balance = fresh;
  } catch (err) {
    if (id === requestId) console.error("Failed to fetch points balance:", err);
  } finally {
    clearTimeout(timeout);

    if (id === requestId) {
      pending = false;
      loading = false;
      emitChange();
    }
  }
}

/** Focus fetches share any request already running. */
export function fetchBalanceIfIdle() {
  if (!pending) void fetchBalance();
}

/** Clears the balance whenever the signed-in user changes, so no account sees another's. */
export function setPointsBalanceUser(userId: string | null) {
  if (userId === currentUserId) return;

  currentUserId = userId;
  requestId++;
  pending = false;
  balance = 0;
  loading = true;
  emitChange();
}

export function usePointsBalance() {
  const currentBalance = useSyncExternalStore(subscribe, getBalanceSnapshot);
  const isLoading = useSyncExternalStore(subscribe, getLoadingSnapshot);

  const userId = useSyncExternalStore(subscribe, getUserSnapshot);

  // Tabs stay mounted, so refetch on every focus and when the user changes.
  // A failed fetch is retried on the next focus.
  useFocusEffect(
    useCallback(() => {
      if (userId) fetchBalanceIfIdle();
    }, [userId]),
  );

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