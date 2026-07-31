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
    onSuccess: async (ctx: any) => {
      const authHeader =
        ctx?.response?.headers?.get?.("authorization") ||
        ctx?.response?.headers?.get?.("Authorization") ||
        (ctx?.response?.headers ? (ctx.response.headers as Record<string, string>)["authorization"] : undefined);
      if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
        const token = authHeader.replace("Bearer ", "").trim();
        if (token) {
          await setStoredToken(token);
        }
      } else if (ctx?.data && typeof ctx.data === "object") {
        if ("token" in ctx.data && typeof ctx.data.token === "string") {
          await setStoredToken(ctx.data.token);
        } else if (
          "session" in ctx.data &&
          ctx.data.session &&
          typeof (ctx.data.session as any).token === "string"
        ) {
          await setStoredToken((ctx.data.session as any).token);
        }
      }
    },
  },
});
