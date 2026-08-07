import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";

export const announcementRouter = Router();

// Apply requireAuth requirement to all routes in this router
announcementRouter.use(requireAuth);

// TODO: Implement announcement CRUD routes here
