import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

export const TOKEN_KEY = "ecochain_mobile_auth_token";

export const getStoredToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setStoredToken = async (token: string): Promise<void> => {
  try {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  } catch (e) {
    console.error("Failed to store auth token:", e);
  }
};

export const removeStoredToken = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  } catch (e) {
    console.error("Failed to remove auth token:", e);
  }
};

export const storeTokenFromResult = async (resData: any): Promise<boolean> => {
  if (resData?.token && typeof resData.token === "string") {
    await setStoredToken(resData.token);
    return true;
  }
  if (resData?.session?.token && typeof resData.session?.token === "string") {
    await setStoredToken(resData.session.token);
    return true;
  }
  return false;
};

const baseURL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    onRequest: async (req: any) => {
      const token = await getStoredToken();
      if (token) {
        if (req?.headers && typeof req.headers.set === "function") {
          req.headers.set("Authorization", `Bearer ${token}`);
        } else if (req?.headers && typeof req.headers === "object") {
          req.headers["Authorization"] = `Bearer ${token}`;
        } else if (req) {
          req.headers = { Authorization: `Bearer ${token}` };
        }
      }
    },
  },
});
