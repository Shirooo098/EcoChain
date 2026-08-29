import { Router } from "express";
import {
  requireAuth,
  requireAdmin,
  requireWebGovernance,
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

adminRouter.post("/audit-log", logAudit);
adminRouter.get("/system-governance", requireAdmin, getSystemGovernance);
adminRouter.get("/audit-log", requireAdmin, getAuditLog);
adminRouter.post("/users/:userId/governance-action", requireAdmin, executeGovernanceAction);
adminRouter.get("/users", requireAdmin, getUsers);
adminRouter.patch("/users/:userId/ban", requireAdmin, updateBanStatus);
adminRouter.delete("/users/:userId", requireAdmin, removeUser);
