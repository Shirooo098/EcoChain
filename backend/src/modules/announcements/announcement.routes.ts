import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getAnnouncements } from "./announcement.controller";

export const announcementRouter = Router();

announcementRouter.use(requireAuth);

announcementRouter.get("/announcements", getAnnouncements);
// TODO: Implement other CRUD routes (POST, PATCH, DELETE)
