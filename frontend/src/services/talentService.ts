import { API_BASE_URL } from './api';

export type TalentCategory = { value: string; label: string };
export type PublicSkill = { name: string; category?: string; proficiencyLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'; yearsOfExperience: number; description?: string };
export type PublicEducation = { id: number; institutionName: string; qualification: string; fieldOfStudy?: string; startYear?: number; endYear?: number; currentlyStudying: boolean; description?: string };
export type PublicExperience = { id: number; jobTitle: string; organization: string; employmentType?: string; startDate?: string; endDate?: string; currentlyWorking: boolean; description?: string };
export type PublicInterest = { id: number; name: string };
export type PublicTalent = {
  id: number;
  fullName: string;
  profileImage?: string;
  bio?: string;
  location?: string;
  country?: string;
  education: PublicEducation[];
  skills: PublicSkill[];
  workExperience: PublicExperience[];
  interests: PublicInterest[];
  verifiedClaims?: string[];
};
export type TalentPage = { content: PublicTalent[]; totalElements: number; totalPages: number; number: number; size: number; first: boolean; last: boolean };
export type TalentSearchParams = { name?: string; skill?: string; category?: string; location?: string; proficiencyLevel?: string; minimumExperience?: number | string; education?: string; page?: number; size?: number; sortBy?: string };
export type PublicPlatformStats = {
  publicProfiles: number;
  activeMentorshipOffers: number;
  publishedOpportunities: number;
  verifiedClaims: number;
  skillsCatalogCount: number;
  primaryHub: string;
};

export const TALENT_CATEGORY_OPTIONS: TalentCategory[] = [
  { value: 'EDUCATION_LEARNING', label: 'Education & Learning' },
  { value: 'TECHNOLOGY_DIGITAL_SKILLS', label: 'Technology & Digital Skills' },
  { value: 'CAREER_PROFESSIONAL_DEVELOPMENT', label: 'Career & Professional Development' },
  { value: 'MENTORSHIP_GUIDANCE', label: 'Mentorship & Guidance' },
  { value: 'SPORTS_COACHING', label: 'Sports & Coaching' },
  { value: 'VOLUNTEERING_SOCIAL_SERVICES', label: 'Volunteering & Social Services' },
  { value: 'ENTREPRENEURSHIP', label: 'Entrepreneurship' },
  { value: 'ARTS_CULTURE', label: 'Arts & Culture' },
];

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/talents${path}`);
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message || 'Unable to load public talent profiles.');
  return body as T;
}

function searchPath(params: TalentSearchParams): string {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') query.set(key, String(value));
  });
  return `/search${query.size ? `?${query.toString()}` : ''}`;
}

let cachedStats: { value: PublicPlatformStats; expiresAt: number } | null = null;
let statsInFlight: Promise<PublicPlatformStats> | null = null;
let cachedCategories: { value: TalentCategory[]; expiresAt: number } | null = null;
const READ_CACHE_TTL_MS = 30_000;

export const talentService = {
  search: (params: TalentSearchParams = {}) => request<TalentPage>(searchPath(params)),
  getProfile: (id: number) => request<PublicTalent>(`/${id}`),
  getCategories: async (): Promise<TalentCategory[]> => {
    const now = Date.now();
    if (cachedCategories && now < cachedCategories.expiresAt) return cachedCategories.value;
    const data = await request<TalentCategory[]>('/categories');
    cachedCategories = { value: data, expiresAt: Date.now() + READ_CACHE_TTL_MS };
    return data;
  },
  getPublicStats: async (): Promise<PublicPlatformStats> => {
    const now = Date.now();
    if (cachedStats && now < cachedStats.expiresAt) return cachedStats.value;
    if (statsInFlight) return statsInFlight;

    statsInFlight = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/public/stats`);
        const body = await response.json().catch(() => null);
        if (!response.ok) throw new Error(body?.message || 'Unable to load platform stats.');
        const result = body as PublicPlatformStats;
        cachedStats = { value: result, expiresAt: Date.now() + READ_CACHE_TTL_MS };
        return result;
      } finally {
        statsInFlight = null;
      }
    })();

    return statsInFlight;
  },
};
