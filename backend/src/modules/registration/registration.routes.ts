import { Router } from "express";
import { requireMobileRegistration } from "../../middleware/auth.middleware";
import { completeRegistration } from "./registration.controller";

export const registrationRouter = Router();

registrationRouter.post(
  "/complete",
  requireMobileRegistration,
  completeRegistration,
);
