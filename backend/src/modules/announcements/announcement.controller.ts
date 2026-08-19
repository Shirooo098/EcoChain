import type { Request, Response } from "express";

import { createAnnouncement, getAnnouncementHistory } from "./announcements.service";
import type { AnnouncementDraft } from "./announcements.types";
import { getPushTokensForTarget } from "./push-tokens.service";
import { sendExpoPushNotifications } from "./expo-push.service";



export async function listAnnouncements(req: Request, res: Response) {
  const search =
    typeof req.query.search === "string" ? req.query.search.trim() || undefined : undefined;

  try {
    const announcements = await getAnnouncementHistory({ search });
    res.json({ announcements });
  } catch (error) {
    console.error("Failed to load announcement history", error);
    res.status(500).json({ error: "Failed to load announcement history." });
  }
}

export async function sendAnnouncement(req: Request, res: Response) {
  const body = req.body as AnnouncementDraft;
 
  if (!body?.title?.trim()) {
    return res.status(400).json({ error: "Title is required." });
  }
  if (!body?.body?.trim()) {
    return res.status(400).json({ error: "Message body is required." });
  }
  if (body.target === "barangay" && !body.barangay) {
    return res.status(400).json({ error: "Select a barangay to target." });
  }
 
  try {
    const sentBy = { id: req.user.id, name: req.user.name };
 
    const announcement = await createAnnouncement(
      {
        target: body.target,
        barangay: body.target === "barangay" ? body.barangay : null,
        title: body.title.trim(),
        body: body.body.trim(),
      },
      sentBy
    );

    try {
      const tokens = await getPushTokensForTarget(body.target, body.barangay ?? null);
      await sendExpoPushNotifications(tokens, {
        title: body.title.trim(),
        body: body.body.trim(),
        data: { announcementId: announcement.id },
      });
    } catch (pushError) {
      console.error("Announcement saved, but push notification failed", pushError);
    }
    // <<< END NEW
 
    res.status(201).json({ announcement });
  } catch (error) {
    console.error("Failed to send announcement", error);
    res.status(500).json({ error: "Failed to send announcement." });
  }
}

