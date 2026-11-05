import { Router } from "express";
import {
  requireAuth,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import { getModerationQueue } from "./moderation.controller";

export const moderationRouter = Router();

moderationRouter.get(
  "/moderation/queue",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  getModerationQueue,
);
