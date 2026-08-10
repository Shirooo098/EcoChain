import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { requireAuth, requireModeratorOrAdmin } from "../../middleware/auth.middleware";
import {
  listRewards,
  createReward,
  updateReward,
  reorderRewards,
  deleteReward,
  rewardsErrorHandler,
} from "./rewards.controller";

export const rewardsRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

// GET /api/v1/rewards — catalog, any signed-in user (web admin AND mobile app)
rewardsRouter.get("/", requireAuth, listRewards);

// POST /api/v1/rewards — create (moderator or admin only)
rewardsRouter.post("/", requireAuth, requireModeratorOrAdmin, upload.single("image"), createReward);

// PATCH /api/v1/rewards/reorder/bulk — drag-reorder (moderator or admin only)
// NOTE: must be registered before /:id to avoid "reorder" being caught as an id
rewardsRouter.patch("/reorder/bulk", requireAuth, requireModeratorOrAdmin, reorderRewards);

// PATCH /api/v1/rewards/:id — update (moderator or admin only)
rewardsRouter.patch("/:id", requireAuth, requireModeratorOrAdmin, upload.single("image"), updateReward);

// DELETE /api/v1/rewards/:id — delete (moderator or admin only)
rewardsRouter.delete("/:id", requireAuth, requireModeratorOrAdmin, deleteReward);

rewardsRouter.use(rewardsErrorHandler);
