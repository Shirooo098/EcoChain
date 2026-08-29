import { Router } from "express";
import {
  requireAuth,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  scanRedemption,
  confirmRedemption,
  rejectRedemption,
  listProcessedRedemptions,
} from "./admin-redemptions.controller";

export const adminRedemptionsRouter = Router();

adminRedemptionsRouter.get(
  "/",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  listProcessedRedemptions,
);
adminRedemptionsRouter.get(
  "/scan/:claimCode",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  scanRedemption,
);
adminRedemptionsRouter.post(
  "/:id/confirm",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  confirmRedemption,
);
adminRedemptionsRouter.post(
  "/:id/reject",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  rejectRedemption,
);
