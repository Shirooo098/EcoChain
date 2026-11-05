import { Router } from "express";
import { requireCompletedMobileUser, requireAuth, requireWebGovernance, requireModeratorOrAdmin } from "../../middleware/auth.middleware";
import { listMyAnnouncements, createAnnouncement, listAnnouncementHistory } from "./announcement.controller";

export const announcementsRouter = Router();

announcementsRouter.get(
  "/mine",
  requireCompletedMobileUser,
  listMyAnnouncements,
);

announcementsRouter.get("/", requireAuth, requireWebGovernance, requireModeratorOrAdmin, listAnnouncementHistory);

announcementsRouter.post("/", requireAuth, requireWebGovernance, requireModeratorOrAdmin, createAnnouncement);
