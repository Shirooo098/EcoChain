import { Router } from "express";
import {
  requireCompletedMobileUser,
  requireAuth,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  getAdminLeaderboard,
  getLeaderboard,
  getMyRank,
} from "./leaderboard.controller";

export const leaderboardRouter = Router();

// /me must be registered before the base "/" catch-all-style route isn't an
// issue here since paths don't collide, but keeping this order for clarity.
leaderboardRouter.get("/me", requireCompletedMobileUser, getMyRank);

leaderboardRouter.get("/", requireCompletedMobileUser, getLeaderboard);

export const adminLeaderboardRouter = Router();

adminLeaderboardRouter.get(
  "/",
  requireAuth,
  requireWebGovernance,
  getAdminLeaderboard,
);
