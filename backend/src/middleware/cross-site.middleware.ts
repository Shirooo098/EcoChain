import { NextFunction, Request, Response } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * SameSite=None session cookies are attached to cross-site form posts, and CORS only
 * hides the response: the handler would still run. Browsers send Origin on those posts,
 * while mobile and kiosk clients send no cookie or no Origin and pass through.
 */
export const rejectCrossSiteCookieWrites =
  (allowedOrigins: string[]) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const { origin, cookie } = req.headers;

    if (cookie && origin && !SAFE_METHODS.has(req.method) && !allowedOrigins.includes(origin)) {
      res.status(403).json({ error: "Forbidden", message: "Cross-site request rejected." });

      return;
    }

    next();
  };
