import { Request, Response, NextFunction } from "express";
import { db } from "../lib/db";
import { systemSettings } from "../lib/schema";
import { eq } from "drizzle-orm";

export const checkMaintenanceMode = async (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role === "admin") return next();

  const [settings] = await db
    .select({
      maintenanceMode: systemSettings.maintenanceMode,
      maintenanceMessage: systemSettings.maintenanceMessage,
    })
    .from(systemSettings)
    .where(eq(systemSettings.id, 1))
    .limit(1);

  if (settings?.maintenanceMode) {
    return res.status(503).json({
      error: "Maintenance Mode",
      message: settings.maintenanceMessage,
    });
  }

  next();
};