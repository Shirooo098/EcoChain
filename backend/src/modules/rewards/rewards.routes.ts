import { Router } from "express";
import multer from "multer";
import {
  requireAuth,
  requireCompletedMobileUser,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  listRewards,
  listAvailableRewards,
  createReward,
  updateReward,
  reorderRewards,
  deleteReward,
  rewardsErrorHandler,
} from "./rewards.controller";

export const rewardsRouter = Router();
export const userRewardsRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!("image/jpeg" === file.mimetype || "image/png" === file.mimetype || "image/webp" === file.mimetype)) {
      return cb(new Error("Only image files are allowed"));
    }

    cb(null, true);
  },
});

// GET /api/v1/rewards — governance inventory for Admins and Moderators.
rewardsRouter.get(
  "/",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  listRewards,
);

// GET /api/v1/user/rewards — live catalog for completed mobile Users.
userRewardsRouter.get("/", ...requireCompletedMobileUser, listAvailableRewards);

// POST /api/v1/rewards — create (moderator or admin only)
rewardsRouter.post(
  "/",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  upload.single("image"),
  createReward,
);

// PATCH /api/v1/rewards/reorder/bulk — drag-reorder (moderator or admin only)
// NOTE: must be registered before /:id to avoid "reorder" being caught as an id
rewardsRouter.patch(
  "/reorder/bulk",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  reorderRewards,
);

// PATCH /api/v1/rewards/:id — update (moderator or admin only)
rewardsRouter.patch(
  "/:id",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  upload.single("image"),
  updateReward,
);

// DELETE /api/v1/rewards/:id — delete (moderator or admin only)
rewardsRouter.delete(
  "/:id",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  deleteReward,
);

rewardsRouter.use(rewardsErrorHandler);
