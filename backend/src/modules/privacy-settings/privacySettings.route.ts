import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getPrivacySettings, updatePrivacySettings } from "./privacySettings.controller";

export const privacySettingsRouter = Router();

privacySettingsRouter.get("/", requireAuth, getPrivacySettings);
privacySettingsRouter.patch("/", requireAuth, updatePrivacySettings);