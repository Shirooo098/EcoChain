import { Router } from "express";
import { requireAuth, requireModeratorOrAdmin } from "../../middleware/auth.middleware";
import { scanRedemption, confirmRedemption, rejectRedemption, listProcessedRedemptions } from "./admin-redemptions.controller";


export const adminRedemptionsRouter = Router();

adminRedemptionsRouter.get("/", requireAuth, requireModeratorOrAdmin, listProcessedRedemptions);
adminRedemptionsRouter.get("/scan/:claimCode", requireAuth, requireModeratorOrAdmin, scanRedemption);
adminRedemptionsRouter.post("/:id/confirm", requireAuth, requireModeratorOrAdmin, confirmRedemption);
adminRedemptionsRouter.post("/:id/reject", requireAuth, requireModeratorOrAdmin, rejectRedemption);