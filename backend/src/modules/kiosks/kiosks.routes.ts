import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { listKiosks } from "./kiosks.controller";

export const kiosksRouter = Router();

kiosksRouter.get("/", requireAuth, listKiosks);