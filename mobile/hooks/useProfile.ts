import { useCallback, useEffect, useState } from "react";
import type { Profile } from "../types/profile";

type UseProfileResult = {
  profile: Profile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

// TODO: replace this mock with a real fetch once the backend/DB is ready.
// e.g. const { data, error } = await supabase
//   .from("profiles")
//   .select("*")
//   .eq("id", userId)
//   .single();
async function fetchProfile(): Promise<Profile> {
  await new Promise((resolve) => setTimeout(resolve, 400)); // simulate network

  return {
    id: "mock-user-1",
    name: "Guest",
    barangay: "Brgy. Unknown",
    isVerified: true,
    totalKg: 666,
    points: 666,
  };
}

export function useProfile(): UseProfileResult {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchProfile();
      setProfile(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load profile."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { profile, isLoading, error, refetch: load };
}