import { Router } from "express";
import {
  requireAuth,
  requireCompletedMobileUser,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import { listTickets, submitTicket } from "./support.controller";

export const userSupportRouter = Router();

userSupportRouter.post("/", ...requireCompletedMobileUser, submitTicket);

export const adminSupportRouter = Router();

adminSupportRouter.get("/tickets", requireAuth, requireWebGovernance, requireModeratorOrAdmin, listTickets);
