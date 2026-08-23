import type { Request, Response } from "express";

import { registerPushToken } from "./push-tokens.service";

// Wire this up in your routes file, same way announcements.controller is wired:
//   router.post("/push-tokens", requireAuth, registerToken);
// (use whatever your actual auth middleware is called)

export async function registerToken(req: Request, res: Response) {
  const { token, barangay, platform } = req.body as {
    token?: string;
    barangay?: string;
    platform?: string;
  };

  if (!token) {
    return res.status(400).json({ error: "Push token is required." });
  }

  try {
    await registerPushToken({
      userId: req.user.id,
      token,
      barangay: barangay ?? null,
      platform,
    });
    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("Failed to register push token", error);
    res.status(500).json({ error: "Failed to register push token." });
  }
}
