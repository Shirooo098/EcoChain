// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";
import { phoneNumberClient } from "better-auth/client/plugins";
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
  // The client needs its own matching plugin for every server-side plugin
  // that exposes extra endpoints — phoneNumberClient() is what actually
  // puts .phoneNumber.sendOtp / .phoneNumber.verify on authClient's type
  // and wires them to the right routes. Without this, TypeScript correctly
  // has no idea those methods exist, even though the server-side
  // phoneNumber() plugin in auth.ts is already configured.
  plugins: [phoneNumberClient()],
  fetchOptions: {
    // Attaches "Authorization: Bearer <token>" to every outgoing request
    auth: {
      type: "Bearer",
      token: async () => (await getStoredToken()) ?? "",
    },
    // Captures the token whenever the server issues/rotates one
    // (sign-in, sign-up, and any other successful auth response)
    onSuccess: async (ctx) => {
      console.log(
        "Headers on this response:",
        [...ctx.response.headers.entries()]
      );

      const authToken = ctx.response.headers.get("set-auth-token");

      console.log("Captured token:", authToken);

      if (authToken) {
        await setStoredToken(authToken);
        console.log("Token saved to SecureStore");
      } else {
        console.warn("No set-auth-token header found.");
      }
    },
    onError: (ctx) => {
      console.error("[authClient] request failed:", ctx.error);
    },
  },
});