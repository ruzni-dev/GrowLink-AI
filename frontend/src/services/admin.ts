import type { AuthUser, UserStatus } from './auth';
import { API_BASE_URL } from './api';

export type AdminStats = { totalUsers: number; activeUsers: number; suspendedUsers: number; publicProfiles: number; pendingVerifications: number; mentorshipOffers: number; opportunities: number; pendingReports: number };
export type AdminPage<T> = { content: T[]; number: number; totalPages: number; totalElements: number; first: boolean; last: boolean };
export type AdminUser = Pick<AuthUser, 'id' | 'fullName' | 'email' | 'role' | 'status' | 'createdAt' | 'location'>;
async function request<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/admin${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || 'Unable to load administration data');
  return body as T;
}
export const getStats = (token: string) => request<AdminStats>('/dashboard/stats', token);
export const getUsers = (token: string, page: number, q: string, status: string) => request<AdminPage<AdminUser>>(`/users?page=${page}&size=15&q=${encodeURIComponent(q)}${status ? `&status=${status}` : ''}`, token);
export const setUserStatus = (token: string, id: number, status: UserStatus) => request<AdminUser>(`/users/${id}/status`, token, { method: 'PATCH', body: JSON.stringify({ status }) });
