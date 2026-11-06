import { Request, Response, NextFunction } from "express";
import { createHash, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { kiosk } from "../lib/schema";

declare global {
  namespace Express {
    interface Request {
      kioskId?: string;
      kioskRetired?: boolean;
    }
  }
}

const unauthorized = (res: Response): void => {
  res.status(401).json({ error: "Unauthorized" });
};

export const hashKioskApiKey = (apiKey: string): string =>
  createHash("sha256").update(apiKey).digest("hex");

/**
 * Guards routes that start a new session. Finalizing and quarantining stay open
 * to a Retired Kiosk so items it already sorted still reach the backend.
 */
export function requireActiveKiosk(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.kioskRetired) {
    res.status(403).json({ error: "This kiosk has been retired." });

    return;
  }

  next();
}

export async function requireKiosk(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const kioskId = String(req.headers["x-kiosk-id"] ?? "").trim();
  const authorization = String(req.headers.authorization ?? "");
  const match = /^Kiosk\s+(.+)$/i.exec(authorization);

  if (!kioskId || !match?.[1]) return unauthorized(res);

  try {
    const [row] = await db
      .select({
        id: kiosk.id,
        apiKeyHash: kiosk.apiKeyHash,
        retiredAt: kiosk.retiredAt,
      })
      .from(kiosk)
      .where(eq(kiosk.id, kioskId))
      .limit(1);

    if (!row?.apiKeyHash) return unauthorized(res);
    const supplied = Buffer.from(hashKioskApiKey(match[1]), "hex");
    const expected = Buffer.from(row.apiKeyHash, "hex");

    if (
      expected.length !== supplied.length ||
      !timingSafeEqual(expected, supplied)
    )
      return unauthorized(res);
    req.kioskId = row.id;
    req.kioskRetired = row.retiredAt !== null;
    next();
  } catch (err) {
    console.error("Kiosk authentication failed:", err);
    unauthorized(res);
  }
}
