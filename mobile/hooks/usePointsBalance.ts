import { useCallback, useState } from "react";

/**
 * TEMPORARY shared source of truth for the user's points balance.
 *
 * Every screen/component that needs the balance (PointsCard, RewardList,
 * RedeemModal, etc.) should call this hook instead of keeping its own
 * local `useState`. That way they always agree on the same number.
 *
 * WHEN THE BACKEND IS READY:
 * Replace the body of this hook with a real fetch/query (e.g. React Query,
 * SWR, or a Supabase/Firebase listener) that reads the balance for the
 * logged-in user, and a `spend` function that calls your redeem API
 * endpoint. The function signatures below (`balance`, `spend`, `setBalance`)
 * are written so the rest of the app won't need to change when you do that.
 */

const PLACEHOLDER_BALANCE = 1500.67;

export function usePointsBalance() {
  const [balance, setBalance] = useState(PLACEHOLDER_BALANCE);

  // Call this after a successful redemption to deduct points.
  // Later, swap this for an API call that deducts server-side and
  // returns the authoritative new balance.
  const spend = useCallback((amount: number) => {
    setBalance((prev) => prev - amount);
  }, []);

  return { balance, setBalance, spend };
}