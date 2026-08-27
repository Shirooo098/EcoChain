// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";
import { phoneNumberClient } from "better-auth/client/plugins";
import { getStoredToken, setStoredToken } from "./token-store";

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
    headers: { "X-EcoChain-Client": "mobile" },
    // Attaches "Authorization: Bearer <token>" to every outgoing request
    auth: {
      type: "Bearer",
      token: async () => (await getStoredToken()) ?? "",
    },
    // Captures the token whenever the server issues/rotates one
    // (sign-in, sign-up, and any other successful auth response)
    onSuccess: async (ctx) => {
      const authToken = ctx.response.headers.get("set-auth-token");

      if (authToken) {
        await setStoredToken(authToken);
      }
    },
    onError: (ctx) => {
      console.error("[authClient] request failed:", ctx.error);
    },
  },
});
