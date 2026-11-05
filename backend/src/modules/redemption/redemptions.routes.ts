import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { createRedemption, listRedemptions } from "./redemptions.controller";

export const redemptionsRouter = Router();

redemptionsRouter.post("/", requireCompletedMobileUser, createRedemption);

redemptionsRouter.get("/", requireCompletedMobileUser, listRedemptions);
