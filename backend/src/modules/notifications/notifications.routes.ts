
import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";

import {
  listMyNotifications,
  markNotificationRead,
} from "./notifications.controller";

export const notificationsRouter = Router();

// All notification routes require authentication.
notificationsRouter.use(requireCompletedMobileUser);

// Get logged-in user's notifications
notificationsRouter.get("/", listMyNotifications);

// Mark a notification as read
notificationsRouter.patch("/:id/read", markNotificationRead);
