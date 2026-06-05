import type { User } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/utils";

export interface ApiNotification {
  _id: string;
  userId?: string;
  role: User["role"];
  title: string;
  message: string;
  type: "ai" | "complaint" | "feedback" | "system";
  isRead: boolean;
  redirectUrl?: string;
  meta?: string;
  createdAt: string;
}

export const getNotifications = async (user: User): Promise<ApiNotification[]> => {
  const params = new URLSearchParams({ role: user.role, userId: user.id });
  return apiFetch<ApiNotification[]>(`/api/notifications?${params.toString()}`, {}, user);
};

export const markAsRead = async (user: User, id: string, read = true): Promise<ApiNotification> => {
  return apiFetch<ApiNotification>(`/api/notifications/${id}/read`, {
    method: "PUT",
    body: JSON.stringify({ read }),
  }, user);
};

export const markAllAsRead = async (user: User): Promise<void> => {
  await apiFetch("/api/notifications/read-all", {
    method: "PUT",
  }, user);
};

export const clearNotifications = async (user: User): Promise<void> => {
  await apiFetch("/api/notifications/clear", {
    method: "DELETE",
  }, user);
};
