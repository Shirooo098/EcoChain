import AsyncStorage from "@react-native-async-storage/async-storage";

export type OfflineEnvelope<T> = { data: T; updatedAt: string };

export type OfflineResult<T> = { data: T; stale: boolean; updatedAt: string };

const ALLOWED = new Set(["reward-catalog", "kiosk-locations", "announcements"]);

const key = (name: string) => {
  if (!ALLOWED.has(name)) throw new Error("Offline cache key is not allowed.");

  return `ecochain:offline:${name}`;
};

export async function readOffline<T>(
  name: string,
): Promise<OfflineEnvelope<T> | null> {
  const value = await AsyncStorage.getItem(key(name));

  return value ? (JSON.parse(value) as OfflineEnvelope<T>) : null;
}

export async function replaceOffline<T>(name: string, data: T): Promise<void> {
  await AsyncStorage.setItem(
    key(name),
    JSON.stringify({ data, updatedAt: new Date().toISOString() }),
  );
}

export async function removeOffline(name: string): Promise<void> {
  await AsyncStorage.removeItem(key(name));
}

export async function clearUserOffline(): Promise<void> {
  await removeOffline("announcements");
}

export async function fetchWithOfflineFallback<T>(
  name: string,
  fetcher: () => Promise<T>,
): Promise<OfflineResult<T>> {
  try {
    const data = await fetcher();

    try {
      await replaceOffline(name, data);
    } catch {
      /* Cache writes are best effort. */
    }

    return { data, stale: false, updatedAt: new Date().toISOString() };
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    const cached = await readOffline<T>(name);

    if (cached)
      return { data: cached.data, stale: true, updatedAt: cached.updatedAt };
    throw error;
  }
}
