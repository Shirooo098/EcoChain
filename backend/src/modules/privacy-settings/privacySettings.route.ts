import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import {
  getPrivacySettings,
  updatePrivacySettings,
} from "./privacySettings.controller";

export const privacySettingsRouter = Router();

privacySettingsRouter.get("/", requireCompletedMobileUser, getPrivacySettings);

privacySettingsRouter.patch(
  "/",
  requireCompletedMobileUser,
  updatePrivacySettings,
);
