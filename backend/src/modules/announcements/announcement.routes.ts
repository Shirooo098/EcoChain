import { Router } from "express";

import { listAnnouncements, sendAnnouncement } from "./announcement.controller";
import { requireModeratorOrAdmin } from "../../middleware/auth.middleware";

export const announcementsRouter = Router();

announcementsRouter.get("/", requireModeratorOrAdmin, listAnnouncements);
announcementsRouter.post("/", requireModeratorOrAdmin, sendAnnouncement);