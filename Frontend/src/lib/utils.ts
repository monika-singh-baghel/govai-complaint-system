import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { User } from "@/contexts/AuthContext";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

export interface TimelineEvent {
  _id?: string;
  action: string;
  actor: string;
  note?: string;
  timestamp: string;
}

export interface DepartmentRef {
  _id?: string;
  name: string;
}

export interface ApiUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: User["role"];
  avatar?: string;
  department?: string | DepartmentRef | null;
  status?: "active" | "pending" | "rejected";
  phone?: string;
  address?: string;
  organization?: string;
  token?: string;
}

export interface ComplaintFeedback {
  _id: string;
  rating: number;
  comment: string;
  completionPercentage: number;
  completionStatus: "completed" | "partially" | "not_completed";
  image?: string;
  createdAt: string;
  userName?: string;
}

export interface ComplaintRecord {
  _id: string;
  id: string;
  title: string;
  description: string;
  category: string;
  status: "submitted" | "in_progress" | "resolved";
  priority: "low" | "medium" | "high" | "critical";
  citizenName: string;
  assignedTo?: string;
  assignedDept?: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  assignedAuthorityId?: string;
  aiClassification?: string;
  aiUrgencyScore?: number;
  aiSentiment?: string;
  image?: string;
  proofImage?: string;
  timeline?: TimelineEvent[];
  feedback?: ComplaintFeedback | null;
}

export interface AdminAnalytics {
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  totalUsers: number;
  totalCitizens: number;
  totalAuthorities: number;
  averageRating: number;
  averageUrgency?: number;
  statusBreakdown: Record<string, number>;
  departmentStats: Array<{ department: string; total: number; resolved: number; pending: number }>;
  categoryStats: Array<{ name: string; value: number }>;
  monthlyTrends: Array<{ month: string; submitted: number; resolved: number; escalated?: number }>;
}

export const buildHeaders = (user?: User | null, extra?: HeadersInit): HeadersInit => ({
  "Content-Type": "application/json",
  ...(user ? { Authorization: `Bearer ${user.token || ""}`, "x-user-id": user.id, "x-user-role": user.role } : {}),
  ...extra,
});

export async function apiFetch<T>(path: string, options: RequestInit = {}, user?: User | null): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(user, options.headers),
  });

  if (!response.ok) {
    let message = "Request failed";
    try {
      const raw = await response.text();
      if (raw) {
        try {
          const data = JSON.parse(raw);
          message = data.message || message;
        } catch {
          message = raw;
        }
      }
    } catch {
      message = "Request failed";
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json() as Promise<T>;
}

export const getRoleHomePath = (role: User["role"]) => `/${role}`;

export const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";
