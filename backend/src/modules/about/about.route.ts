import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { getAboutStats } from "./about.controller";

export const aboutRouter = Router();

aboutRouter.get("/stats", requireAuth, getAboutStats);