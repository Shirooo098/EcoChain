import { Router } from "express";
import { adminRouter } from "./admin/admin.routes";
import { userRouter } from "./users/user.routes";
import { moderationRouter } from "./moderation/moderation.routes";
import { announcementsRouter } from "./announcements/announcement.routes"; // fixed: added "s"

export const protectedRouter = Router();

protectedRouter.use(adminRouter);
protectedRouter.use(userRouter);
protectedRouter.use(moderationRouter);
protectedRouter.use(announcementsRouter); // fixed: matches import name