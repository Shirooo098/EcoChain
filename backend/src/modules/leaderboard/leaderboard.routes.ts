import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getLeaderboard, getMyRank } from "./leaderboard.controller";

export const leaderboardRouter = Router();

leaderboardRouter.use(requireAuth);

leaderboardRouter.get("/leaderboard", getLeaderboard);
leaderboardRouter.get("/leaderboard/me", getMyRank);