import * as SecureStore from "expo-secure-store";

export const TOKEN_KEY = "ecochain_mobile_auth_token";
const LEGACY_TOKEN_KEY = "ecochain_auth_token";

export async function getStoredToken(): Promise<string | null> {
  try {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);

    if (token) {
      await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);

      return token;
    }

    const legacy = await SecureStore.getItemAsync(LEGACY_TOKEN_KEY);

    if (!legacy) return null;
    await SecureStore.setItemAsync(TOKEN_KEY, legacy);
    await SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY);

    return legacy;
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): Promise<void> {
  return SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function removeStoredToken(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(LEGACY_TOKEN_KEY),
  ]);
}
