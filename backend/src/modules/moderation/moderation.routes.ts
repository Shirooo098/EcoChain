import { Router } from "express";
import { requireAuth, requireModeratorOrAdmin } from "../../middleware/auth.middleware";
import { getModerationQueue } from "./moderation.controller";

export const moderationRouter = Router();

moderationRouter.use(requireAuth);
moderationRouter.get("/moderation/queue", requireModeratorOrAdmin, getModerationQueue);
