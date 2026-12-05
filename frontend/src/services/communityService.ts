import { API_BASE_URL } from './api';

export type CommunityServiceStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type VolunteerParticipationStatus = 'REGISTERED' | 'COMPLETED' | 'CANCELLED';

export type CommunityServiceItem = {
  id: number;
  title: string;
  description: string;
  organizationName: string;
  category: string;
  location: string;
  serviceDate?: string;
  volunteersNeeded: number;
  volunteersJoined: number;
  estimatedHours: number;
  requiredSkills: string[];
  status: CommunityServiceStatus;
  creatorName: string;
  joinedByCurrentUser: boolean;
  createdByCurrentUser: boolean;
  createdAt: string;
};

export type CommunityVolunteerRecord = {
  id: number;
  serviceId: number;
  serviceTitle: string;
  organizationName: string;
  location: string;
  serviceDate?: string;
  status: VolunteerParticipationStatus;
  hoursContributed: number;
  note?: string;
  joinedAt: string;
};

export type LearningPathway = {
  id: string;
  title: string;
  domain: string;
  level: string;
  estimatedHours: number;
  summary: string;
  coreSkills: string[];
  milestones: string[];
  availableMentors: number;
  relatedOpportunities: number;
};

async function request<T>(path: string, token?: string | null, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || 'Unable to complete request.');
  return body as T;
}

export const communityService = {
  listServices: (
    params: { q?: string; category?: string; location?: string; page?: number; size?: number } = {},
    token?: string | null,
  ) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && String(v).trim() !== '') query.set(k, String(v));
    });
    return request<{ content: CommunityServiceItem[]; totalElements: number; totalPages: number; number: number; first: boolean; last: boolean }>(
      `/community/services${query.size ? `?${query}` : ''}`,
      token,
    );
  },
  createService: (
    token: string,
    payload: {
      title: string;
      description: string;
      organizationName: string;
      category: string;
      location: string;
      serviceDate?: string;
      volunteersNeeded: number;
      estimatedHours: number;
      requiredSkills: string[];
    },
  ) => request<CommunityServiceItem>('/community/services', token, { method: 'POST', body: JSON.stringify(payload) }),
  volunteer: (token: string, id: number, note?: string) =>
    request<CommunityServiceItem>(`/community/services/${id}/volunteer`, token, {
      method: 'POST',
      body: JSON.stringify({ note }),
    }),
  leaveService: (token: string, id: number) =>
    request<CommunityServiceItem>(`/community/services/${id}/volunteer`, token, { method: 'DELETE' }),
  completeService: (token: string, id: number) =>
    request<CommunityServiceItem>(`/community/services/${id}/complete`, token, { method: 'PATCH' }),
  myVolunteering: (token: string) =>
    request<{ items: CommunityVolunteerRecord[]; totalHours: number }>('/community/my-volunteering', token),
  learningPathways: () => request<LearningPathway[]>('/learning/pathways'),
};
