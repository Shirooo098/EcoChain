
import { apiRequest } from "./client";

export interface UserNotification {
  id: string;
  userId: string;
  redemptionId: string | null;
  supportTicketId: string | null;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// Retrieve saved personal notifications.
export async function fetchMyNotifications(): Promise<
  UserNotification[]
> {
  return apiRequest<UserNotification[]>(
    "/api/v1/notifications",
  );
}

// Mark a notification as read.
export async function markNotificationAsRead(
  id: string,
): Promise<void> {
  await apiRequest(
    `/api/v1/notifications/${encodeURIComponent(id)}/read`,
    {
      method: "PATCH",
    },
  );
}
