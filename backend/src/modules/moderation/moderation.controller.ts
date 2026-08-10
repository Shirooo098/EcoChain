import { Request, Response } from "express";

export const getModerationQueue = (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Moderation queue loaded successfully.",
    role: req.user.role,
    items: [
      { id: "mod-1", type: "Eco-Activity Report", status: "pending_review" },
      { id: "mod-2", type: "Carbon Record Verification", status: "flagged" },
    ],
  });
};
