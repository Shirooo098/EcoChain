import { Router } from "express";
import { requireAuth, requireAdmin } from "../../middleware/auth.middleware";
import {
  logAudit,
  getSystemGovernance,
  getAuditLog,
  executeGovernanceAction,
  getUsers,
  updateBanStatus,
  removeUser,
  getPointsDistributed,
} from "./admin.controller";

export const adminRouter = Router();

adminRouter.use(requireAuth);

adminRouter.post("/audit-log", logAudit);
adminRouter.get("/admin/system-governance", requireAdmin, getSystemGovernance);
adminRouter.get("/audit-log", requireAdmin, getAuditLog);
adminRouter.post("/admin/users/:userId/governance-action", requireAdmin, executeGovernanceAction);
adminRouter.get("/users", requireAdmin, getUsers);
adminRouter.patch("/admin/users/:userId/ban", requireAdmin, updateBanStatus);
adminRouter.delete("/admin/users/:userId", requireAdmin, removeUser);
adminRouter.get("/admin/points-distributed", requireAdmin, getPointsDistributed);
