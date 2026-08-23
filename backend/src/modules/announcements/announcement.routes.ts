import { Router } from "express";

import { listAnnouncements, sendAnnouncement, getMyAnnouncements } from "./announcement.controller";
import { requireModeratorOrAdmin, requireAuth } from "../../middleware/auth.middleware";


export const announcementsRouter = Router();

announcementsRouter.get("/", requireModeratorOrAdmin, listAnnouncements);
announcementsRouter.post("/", requireModeratorOrAdmin, sendAnnouncement);


announcementsRouter.get("/mine", requireAuth, getMyAnnouncements);