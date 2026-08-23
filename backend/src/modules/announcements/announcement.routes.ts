import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { listMyAnnouncements } from "./announcement.controller";

export const announcementsRouter = Router();

announcementsRouter.get("/mine", requireAuth, listMyAnnouncements);