import { Router } from "express";
import {
  requireAuth,
  requireAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  getSystemGovernance,
  executeGovernanceAction,
  getUsers,
  updateBanStatus,
  removeUser,
} from "./admin.controller";

// admin.routes.ts
export const adminRouter = Router();

adminRouter.use(requireAuth, requireWebGovernance);

adminRouter.get("/system-governance", requireAdmin, getSystemGovernance);

adminRouter.post("/users/:userId/governance-action", requireAdmin, executeGovernanceAction);

adminRouter.get("/users", getUsers);

adminRouter.patch("/users/:userId/ban", updateBanStatus);

adminRouter.delete("/users/:userId", requireAdmin, removeUser);
