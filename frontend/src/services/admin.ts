import type { AuthUser, UserRole, UserStatus } from './auth';
import type { ContentReportRecord, ReportStatus, VerificationRecord, VerificationStatus } from './verificationService';
import { API_BASE_URL } from './api';

export type AdminStats = {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  publicProfiles: number;
  pendingVerifications: number;
  mentorshipOffers: number;
  opportunities: number;
  pendingReports: number;
};

export type AdminPage<T> = {
  content: T[];
  number: number;
  totalPages: number;
  totalElements: number;
  first: boolean;
  last: boolean;
};

export type AdminUser = Pick<AuthUser, 'id' | 'fullName' | 'email' | 'role' | 'status' | 'createdAt' | 'location'>;

export type AdminAuditLog = {
  id: number;
  administratorEmail: string;
  actionType: string;
  targetType: string;
  targetId: string;
  description: string;
  createdAt: string;
};

export type AdminActivity = {
  recentUsers: AdminUser[];
  recentAudit: AdminAuditLog[];
};

async function request<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/admin${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || 'Unable to load administration data');
  return body as T;
}

export const getStats = (token: string) => request<AdminStats>('/dashboard/stats', token);
export const getActivity = (token: string) => request<AdminActivity>('/dashboard/activity', token);
export const getUsers = (token: string, page: number, q: string, status: string) =>
  request<AdminPage<AdminUser>>(`/users?page=${page}&size=15&q=${encodeURIComponent(q)}${status ? `&status=${status}` : ''}`, token);
export const setUserStatus = (token: string, id: number, status: UserStatus) =>
  request<AdminUser>(`/users/${id}/status`, token, { method: 'PATCH', body: JSON.stringify({ status }) });
export const setUserRole = (token: string, id: number, role: UserRole) =>
  request<AdminUser>(`/users/${id}/role`, token, { method: 'PATCH', body: JSON.stringify({ role }) });
export const getVerifications = (token: string, page: number, status: string) =>
  request<AdminPage<VerificationRecord>>(`/verifications?page=${page}&size=15${status ? `&status=${status}` : ''}`, token);
export const reviewVerification = (token: string, id: number, status: VerificationStatus, reviewNotes: string) =>
  request<VerificationRecord>(`/verifications/${id}/review`, token, { method: 'PATCH', body: JSON.stringify({ status, reviewNotes }) });
export const getReports = (token: string, page: number, status: string) =>
  request<AdminPage<ContentReportRecord>>(`/reports?page=${page}&size=15${status ? `&status=${status}` : ''}`, token);
export const resolveReport = (token: string, id: number, status: ReportStatus, resolutionNotes: string) =>
  request<ContentReportRecord>(`/reports/${id}/resolve`, token, { method: 'PATCH', body: JSON.stringify({ status, resolutionNotes }) });
export const getAuditLogs = (token: string, page: number) =>
  request<AdminPage<AdminAuditLog>>(`/audit-logs?page=${page}&size=25`, token);
