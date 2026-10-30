import { Request, Response } from "express";
import { auth } from "../../lib/auth";
import { db } from "../../lib/db";
import { account } from "../../lib/schema";
import { and, eq } from "drizzle-orm";
import { evaluateMobileAccess } from "../../lib/mobile-access";

export const getStatus = async (req: Request, res: Response): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !/^Bearer\s+\S+$/i.test(authHeader) || req.headers.cookie) {
    res.status(403).json({ error: "Forbidden", code: "MOBILE_BEARER_REQUIRED" });

    return;
  }

  try {
    const sessionData = await auth.api.getSession({
      headers: req.headers as Headers | unknown as Record<string, string>,
    });

    if (!sessionData?.user) {
      res.status(401).json({ error: "Unauthorized" });

      return;
    }

    const [credential] = await db
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, sessionData.user.id), eq(account.providerId, "credential")))
      .limit(1);

    const access = evaluateMobileAccess(sessionData.user, Boolean(credential));
    res.json(access);
  } catch {
    res.status(500).json({ error: "Unable to determine access state." });
  }
};
