import { Router } from "express";
import {
  requireAuth,
  requireCompletedMobileUser,
  requireModeratorOrAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import { getMyTicket, listMyTickets, listTickets, submitTicket, updateTicketStatus } from "./support.controller";

export const userSupportRouter = Router();

userSupportRouter.post("/", ...requireCompletedMobileUser, submitTicket);
userSupportRouter.get("/mine", ...requireCompletedMobileUser, listMyTickets);
userSupportRouter.get("/mine/:id", ...requireCompletedMobileUser, getMyTicket);

export const adminSupportRouter = Router();

adminSupportRouter.get("/tickets", requireAuth, requireWebGovernance, requireModeratorOrAdmin, listTickets);
adminSupportRouter.patch("/tickets/:id", requireAuth, requireWebGovernance, requireModeratorOrAdmin, updateTicketStatus);
