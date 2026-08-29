import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { getSecurityActivity } from "./security.controller";

export const securityRouter = Router();

securityRouter.get(
  "/activity",
  requireCompletedMobileUser,
  getSecurityActivity,
);
