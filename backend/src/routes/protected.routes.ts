import { Router } from "express";
import { adminRouter } from "./admin.routes";
import { userRouter } from "./user.routes";
import { moderationRouter } from "./moderation.routes";
import { announcementRouter } from "./announcement.routes";

export const protectedRouter = Router();

// Mount all domain routers
protectedRouter.use(adminRouter);
protectedRouter.use(userRouter);
protectedRouter.use(moderationRouter);
protectedRouter.use(announcementRouter);
