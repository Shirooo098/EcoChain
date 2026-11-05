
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
  listAllRedemptions,
} from "./admin-redemptions.controller";

export const adminRedemptionsRouter = Router();

// ==========================================
// GET ALL REDEMPTIONS
// Used by Inventory > Redemptions
// ==========================================

adminRedemptionsRouter.get(
  "/",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  listAllRedemptions,
);

// ==========================================
// GET PROCESSED REDEMPTIONS
// Preserve existing functionality
// ==========================================

adminRedemptionsRouter.get(
  "/processed",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  listProcessedRedemptions,
);

// ==========================================
// SCAN REDEMPTION CLAIM CODE
// ==========================================

adminRedemptionsRouter.get(
  "/scan/:claimCode",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  scanRedemption,
);

// ==========================================
// CONFIRM REDEMPTION
// ==========================================

adminRedemptionsRouter.post(
  "/:id/confirm",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  confirmRedemption,
);

// ==========================================
// REJECT / CANCEL REDEMPTION
// ==========================================

adminRedemptionsRouter.post(
  "/:id/reject",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  rejectRedemption,
);
