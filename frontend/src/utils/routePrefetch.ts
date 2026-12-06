export const routeLoaders = {
  login: () => import('../pages/Login'),
  register: () => import('../pages/Register'),
  dashboard: () => import('../pages/Dashboard'),
  profile: () => import('../pages/ProfilePage'),
  profileVisibility: () => import('../pages/ProfileVisibilitySettings'),
  talents: () => import('../pages/TalentDiscovery'),
  talentProfile: () => import('../pages/TalentProfile'),
  mentors: () => import('../pages/MentorDiscovery'),
  mentorDetails: () => import('../pages/MentorDetails'),
  mentorshipCreate: () => import('../pages/CreateMentorshipOffer'),
  mentorshipEdit: () => import('../pages/EditMentorshipOffer'),
  myMentorship: () => import('../pages/MyMentorship'),
  opportunities: () => import('../pages/OpportunityDiscovery'),
  opportunityDetails: () => import('../pages/OpportunityDetails'),
  opportunityCreate: () => import('../pages/CreateOpportunity'),
  opportunityEdit: () => import('../pages/EditOpportunity'),
  myOpportunities: () => import('../pages/MyOpportunities'),
  savedOpportunities: () => import('../pages/SavedOpportunities'),
  applicationTracker: () => import('../pages/ApplicationTracker'),
  recommendations: () => import('../pages/RecommendationDashboard'),
  admin: () => import('../pages/AdminPage'),
  community: () => import('../pages/CommunityHub'),
  learning: () => import('../pages/LearningHub'),
} as const;

const prefetchedPaths = new Set<string>();

export function prefetchRoute(nextPath: string): void {
  const path = nextPath.split('?')[0];
  if (path === '/' || prefetchedPaths.has(path)) return;
  prefetchedPaths.add(path);

  if (path === '/login') void routeLoaders.login();
  else if (path === '/register') void routeLoaders.register();
  else if (path === '/dashboard') void routeLoaders.dashboard();
  else if (path === '/profile') {
    void routeLoaders.profile();
    void routeLoaders.profileVisibility();
  } else if (path === '/talents') void routeLoaders.talents();
  else if (/^\/talents\/\d+$/.test(path)) void routeLoaders.talentProfile();
  else if (path === '/mentors') void routeLoaders.mentors();
  else if (/^\/mentors\/\d+$/.test(path)) void routeLoaders.mentorDetails();
  else if (path === '/mentorship/create') void routeLoaders.mentorshipCreate();
  else if (/^\/mentorship\/edit\/\d+$/.test(path)) void routeLoaders.mentorshipEdit();
  else if (path === '/my-mentorship') void routeLoaders.myMentorship();
  else if (path === '/opportunities') void routeLoaders.opportunities();
  else if (/^\/opportunities\/\d+$/.test(path)) void routeLoaders.opportunityDetails();
  else if (path === '/opportunities/create') void routeLoaders.opportunityCreate();
  else if (/^\/opportunities\/edit\/\d+$/.test(path)) void routeLoaders.opportunityEdit();
  else if (path === '/my-opportunities') void routeLoaders.myOpportunities();
  else if (path === '/saved-opportunities') void routeLoaders.savedOpportunities();
  else if (path === '/application-tracker') void routeLoaders.applicationTracker();
  else if (path === '/recommendations') void routeLoaders.recommendations();
  else if (path === '/community') void routeLoaders.community();
  else if (path === '/learning') void routeLoaders.learning();
  else if (path === '/admin' || path.startsWith('/admin/')) void routeLoaders.admin();
}
