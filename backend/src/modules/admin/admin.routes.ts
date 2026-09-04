import { Router } from "express";
import {
  requireAuth,
  requireAdmin,
  requireWebGovernance,
  requireModeratorOrAdmin,
} from "../../middleware/auth.middleware";
import {
  logAudit,
  getSystemGovernance,
  getAuditLog,
  executeGovernanceAction,
  getUsers,
  updateBanStatus,
  removeUser,
} from "./admin.controller";

// admin.routes.ts
export const adminRouter = Router();

adminRouter.use(requireAuth, requireWebGovernance);

adminRouter.get("/system-governance", requireAdmin, getSystemGovernance);
adminRouter.get("/audit-log", requireModeratorOrAdmin, getAuditLog, logAudit);
adminRouter.post("/users/:userId/governance-action", requireAdmin, executeGovernanceAction);
adminRouter.get("/users", getUsers);
adminRouter.patch("/users/:userId/ban", updateBanStatus);
adminRouter.delete("/users/:userId", requireAdmin, removeUser);
