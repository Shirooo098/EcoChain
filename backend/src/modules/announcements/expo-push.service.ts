// No new npm package required — this talks to Expo's push API directly
// over plain fetch. (If you'd rather use expo-server-sdk, that's a fine
// swap later; this keeps things dependency-free for now.)

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export async function sendExpoPushNotifications(tokens: string[], message: PushMessage) {
  const validTokens = tokens.filter((t) => t.startsWith("ExponentPushToken"));
  if (validTokens.length === 0) return;

  // Expo caps batches at 100 messages per request.
  const chunks: string[][] = [];
  for (let i = 0; i < validTokens.length; i += 100) {
    chunks.push(validTokens.slice(i, i + 100));
  }

  for (const chunk of chunks) {
    const payload = chunk.map((to) => ({
      to,
      sound: "default",
      title: message.title,
      body: message.body,
      data: message.data ?? {},
    }));

    const res = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      console.error("Expo push send failed", await res.text());
    }
  }
}
