import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { createRedemption, listRedemptions } from "./redemptions.controller";

export const redemptionsRouter = Router();

redemptionsRouter.post("/", requireAuth, createRedemption);
redemptionsRouter.get("/", requireAuth, listRedemptions);