import { Router } from "express";
import {
  requireAuth,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import { getModerationQueue } from "./moderation.controller";

export const moderationRouter = Router();

moderationRouter.use(requireAuth, requireWebGovernance);
moderationRouter.get(
  "/moderation/queue",
  requireModeratorOrAdmin,
  getModerationQueue,
);
