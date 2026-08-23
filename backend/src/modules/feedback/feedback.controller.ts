import { Request, Response } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "../../lib/db";
import { feedback, user } from "../../lib/schema";

/**
 * POST /feedback
 * Any authenticated user (mobile app) can submit feedback.
 */
export const submitFeedback = async (req: Request, res: Response) => {
  const { message } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  try {
    await db.insert(feedback).values({
      id: crypto.randomUUID(),
      userId: req.user.id,
      message: message.trim(),
      status: "new",
      createdAt: new Date(),
    });

    res.json({ success: true, message: "Feedback submitted." });
  } catch (error: any) {
    console.error("Failed to submit feedback:", error);
    res.status(500).json({ error: "Failed to submit feedback", details: error.message });
  }
};

/**
 * GET /feedback
 * Admin-only. Lists all feedback, most recent first, joined with submitter info.
 */
export const listFeedback = async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select({
        id: feedback.id,
        message: feedback.message,
        status: feedback.status,
        createdAt: feedback.createdAt,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
      })
      .from(feedback)
      .innerJoin(user, eq(feedback.userId, user.id))
      .orderBy(desc(feedback.createdAt));

    res.json({
      success: true,
      entries: rows.map((r) => ({
        id: r.id,
        message: r.message,
        status: r.status,
        createdAt: r.createdAt.toISOString(),
        submitter: { id: r.userId, name: r.userName, email: r.userEmail },
      })),
    });
  } catch (error: any) {
    console.error("Failed to fetch feedback:", error);
    res.status(500).json({ error: "Failed to fetch feedback", details: error.message });
  }
};

/**
 * PATCH /feedback/:id
 * Admin-only. Updates status: "new" | "reviewed" | "resolved".
 */
export const updateFeedbackStatus = async (req: Request, res: Response) => {
  const feedbackId = String(req.params.id);
  const { status } = req.body;

  const validStatuses = ["new", "reviewed", "resolved"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(", ")}` });
  }

  try {
    await db.update(feedback).set({ status }).where(eq(feedback.id, feedbackId));
    res.json({ success: true, message: "Feedback status updated.", feedbackId, status });
  } catch (error: any) {
    console.error("Failed to update feedback status:", error);
    res.status(500).json({ error: "Failed to update feedback status", details: error.message });
  }
};