import { Router } from "express";
import { requireAuth, requireAdmin } from "../../middleware/auth.middleware";
import { submitFeedback, listFeedback, updateFeedbackStatus } from "./feedback.controller";

export const feedbackRouter = Router();

feedbackRouter.use(requireAuth);

feedbackRouter.post("/", submitFeedback);
feedbackRouter.get("/", requireAdmin, listFeedback);
feedbackRouter.patch("/:id", requireAdmin, updateFeedbackStatus);