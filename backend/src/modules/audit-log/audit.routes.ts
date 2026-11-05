import { Router } from "express";
import {
  requireAuth,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import { getAuditLog } from "./audit.controller";

export const auditLogRouter = Router();

auditLogRouter.get(
  "/",
  requireAuth,
  requireWebGovernance,
  requireModeratorOrAdmin,
  getAuditLog,
);
