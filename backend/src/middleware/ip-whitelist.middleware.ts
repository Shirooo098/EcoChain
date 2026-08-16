import { Request, Response, NextFunction } from "express";
import { db } from "../lib/db";
import { systemSettings } from "../lib/schema";
import { eq } from "drizzle-orm";

export const requireWhitelistedIp = async (req: Request, res: Response, next: NextFunction) => {
  const [settings] = await db
    .select({ adminIpWhitelist: systemSettings.adminIpWhitelist })
    .from(systemSettings)
    .where(eq(systemSettings.id, 1))
    .limit(1);

  const whitelist = settings?.adminIpWhitelist ?? [];
  if (whitelist.length === 0) return next();

  const clientIp = req.ip ?? req.socket.remoteAddress ?? "";
  if (!whitelist.includes(clientIp)) {
    return res.status(403).json({ error: "Forbidden", message: "Your IP is not whitelisted for admin access." });
  }

  next();
};