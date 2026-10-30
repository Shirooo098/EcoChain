import { Request, Response, NextFunction } from "express";
import { createHash, timingSafeEqual } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { kiosk } from "../lib/schema";

declare global {
  namespace Express {
    interface Request {
      kioskId?: string;
    }
  }
}

const unauthorized = (res: Response): void => {
  res.status(401).json({ error: "Unauthorized" });
};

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
      .select({ id: kiosk.id, apiKeyHash: kiosk.apiKeyHash })
      .from(kiosk)
      .where(eq(kiosk.id, kioskId))
      .limit(1);

    if (!row?.apiKeyHash) return unauthorized(res);
    const supplied = createHash("sha256").update(match[1]).digest();
    const expected = Buffer.from(row.apiKeyHash, "hex");

    if (
      expected.length !== supplied.length ||
      !timingSafeEqual(expected, supplied)
    )
      return unauthorized(res);
    req.kioskId = row.id;
    next();
  } catch {
    unauthorized(res);
  }
}
