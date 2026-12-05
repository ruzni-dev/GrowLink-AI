import { API_BASE_URL } from './api';

export type VerificationType =
  | 'EDUCATION'
  | 'PROFESSIONAL_EXPERIENCE'
  | 'TECHNICAL_SKILL'
  | 'TRAINING_CERTIFICATE'
  | 'ACHIEVEMENT'
  | 'OTHER';

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'MORE_INFORMATION_REQUIRED';

export type VerificationRecord = {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  verificationType: VerificationType;
  claimTitle: string;
  description: string;
  evidenceReference?: string;
  status: VerificationStatus;
  reviewNotes?: string;
  submittedAt: string;
  reviewedAt?: string;
};

export type ReportTargetType = 'USER_PROFILE' | 'OPPORTUNITY' | 'MENTORSHIP_OFFER' | 'OTHER';
export type ReportStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'DISMISSED';

export type ContentReportRecord = {
  id: number;
  reporterId: number;
  reporterName: string;
  reporterEmail: string;
  targetType: ReportTargetType;
  targetId: number;
  reason: string;
  description?: string;
  status: ReportStatus;
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
};

async function request<T>(token: string, url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || 'Request failed');
  return body as T;
}

export const verificationService = {
  myVerifications: (token: string) => request<VerificationRecord[]>(token, '/verifications/me'),
  submitVerification: (
    token: string,
    payload: { verificationType: VerificationType; claimTitle: string; description: string; evidenceReference?: string },
  ) => request<VerificationRecord>(token, '/verifications', { method: 'POST', body: JSON.stringify(payload) }),
  submitReport: (
    token: string,
    payload: { targetType: ReportTargetType; targetId: number; reason: string; description?: string },
  ) => request<ContentReportRecord>(token, '/reports', { method: 'POST', body: JSON.stringify(payload) }),
  myReports: (token: string) => request<ContentReportRecord[]>(token, '/reports/me'),
};
