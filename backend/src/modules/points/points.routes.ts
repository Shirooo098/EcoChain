import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getPointsBalance } from "./points.controller";

export const pointsRouter = Router();
pointsRouter.get("/balance", requireAuth, getPointsBalance);