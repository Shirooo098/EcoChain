import { Router, Request, Response } from "express";
import { requireAuth, requireModeratorOrAdmin } from "../middleware/auth.middleware";

export const moderationRouter = Router();

// Apply requireAuth requirement to all routes in this router
moderationRouter.use(requireAuth);

/**
 * Moderator Endpoint
 * Accessible only by users with 'moderator' or 'admin' roles.
 */
moderationRouter.get("/moderation/queue", requireModeratorOrAdmin, (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Moderation queue loaded successfully.",
    role: req.user.role,
    items: [
      { id: "mod-1", type: "Eco-Activity Report", status: "pending_review" },
      { id: "mod-2", type: "Carbon Record Verification", status: "flagged" },
    ],
  });
});
