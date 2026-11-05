import { Router } from "express";
import {
  requireAuth,
  requireAdmin,
  requireWebGovernance,
} from "../../middleware/auth.middleware";
import {
  getRegistrationSetting,
  updateRegistrationSetting,
} from "./system-settings.controller";

export const systemSettingsRouter = Router();

systemSettingsRouter.use(requireAuth, requireWebGovernance, requireAdmin);

systemSettingsRouter.get("/registration", getRegistrationSetting);

systemSettingsRouter.patch("/registration", updateRegistrationSetting);
