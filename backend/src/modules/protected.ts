import { Router } from "express";
import { adminRouter } from "./admin/admin.routes";
import { userRouter } from "./users/user.routes";
import { moderationRouter } from "./moderation/moderation.routes";
import { submissionsRouter } from "./submissions/submissions.routes";
import { auditLogRouter } from "./audit-log/audit.routes";

export const protectedRouter = Router();

protectedRouter.use("/admin", adminRouter);

protectedRouter.use("/admin/audit-log", auditLogRouter);

protectedRouter.use(userRouter);

protectedRouter.use(moderationRouter);

protectedRouter.use(submissionsRouter);
