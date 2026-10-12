import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import type { RedemptionResult } from "../types/rewards";
import { fetchRedemptionHistory } from "../lib/redemptions";

export function useRewardsHistory() {
  const [history, setHistory] = useState<RedemptionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setHistory(await fetchRedemptionHistory());
      setError(null);
    } catch (err) {
      console.error("Failed to load redemption history:", err);
      setError("Couldn't load redemption history.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Tabs stay mounted, so refetch every time Home comes into focus
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  return { history, loading, error, refresh };
}