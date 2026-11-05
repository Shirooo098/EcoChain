import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { getPointsBalance } from "./points.controller";

export const pointsRouter = Router();

pointsRouter.get("/balance", requireCompletedMobileUser, getPointsBalance);
