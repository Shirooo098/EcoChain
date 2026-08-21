import { Router } from "express";
import { adminRouter } from "./admin/admin.routes";
import { userRouter } from "./users/user.routes";
import { moderationRouter } from "./moderation/moderation.routes";
import { announcementsRouter } from "./announcements/announcement.routes";
import { systemSettingsRouter } from "./system-settings/system-settings.routes";
import { leaderboardRouter } from "./leaderboard/leaderboard.routes";

export const protectedRouter = Router();

// Mount all domain routers — each is self-contained with its own requireAuth
protectedRouter.use(adminRouter);
protectedRouter.use(userRouter);
protectedRouter.use(moderationRouter);
protectedRouter.use("/announcements", announcementsRouter);
protectedRouter.use("/system-settings", systemSettingsRouter);
protectedRouter.use(leaderboardRouter);