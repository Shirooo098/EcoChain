
import { Request, Response } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { userNotification } from "../../lib/schema";

// GET /api/v1/notifications
// Retrieve notifications belonging to the logged-in user.
export const listMyNotifications = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = (req as any).user.id;

    const notifications = await db
      .select()
      .from(userNotification)
      .where(eq(userNotification.userId, userId))
      .orderBy(desc(userNotification.createdAt))
      .limit(100);

    return res.json(
      notifications.map((notification) => ({
        ...notification,
        createdAt: notification.createdAt.toISOString(),
      })),
    );
  } catch (error) {
    console.error("Failed to load notifications:", error);

    return res.status(500).json({
      error: "Failed to load notifications.",
    });
  }
};

// PATCH /api/v1/notifications/:id/read
// Mark one notification as read.
export const markNotificationRead = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = (req as any).user.id;
    const id = String(req.params.id);

    const [updated] = await db
      .update(userNotification)
      .set({ isRead: true })
      .where(
        and(
          eq(userNotification.id, id),
          eq(userNotification.userId, userId),
        ),
      )
      .returning();

    if (!updated) {
      return res.status(404).json({
        error: "Notification not found.",
      });
    }

    return res.json({
      success: true,
      id: updated.id,
      isRead: updated.isRead,
    });
  } catch (error) {
    console.error("Failed to mark notification as read:", error);

    return res.status(500).json({
      error: "Failed to update notification.",
    });
  }
};
