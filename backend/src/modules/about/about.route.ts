import { Router } from "express";
import { requireCompletedMobileUser } from "../../middleware/auth.middleware";
import { getAboutStats } from "./about.controller";

export const aboutRouter = Router();

aboutRouter.get("/stats", requireCompletedMobileUser, getAboutStats);
