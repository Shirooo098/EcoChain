import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getSecurityActivity } from "./security.controller";

export const securityRouter = Router();

securityRouter.get("/activity", requireAuth, getSecurityActivity);