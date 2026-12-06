import { lazy, Suspense, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthProvider';
import {
  AuthLoadingSkeleton,
  DetailPageSkeleton,
  DirectoryCardsSkeleton,
  ProfilePageSkeleton,
  RecommendationPageSkeleton,
} from './components/LuxurySkeletons';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ScrollExperience } from './components/ScrollExperience';
import { Home } from './pages/Home';
import { prefetchRoute, routeLoaders } from './utils/routePrefetch';

const Login = lazy(() => routeLoaders.login().then((m) => ({ default: m.Login })));
const Register = lazy(() => routeLoaders.register().then((m) => ({ default: m.Register })));
const Dashboard = lazy(() => routeLoaders.dashboard().then((m) => ({ default: m.Dashboard })));
const ProfilePage = lazy(() => routeLoaders.profile().then((m) => ({ default: m.ProfilePage })));
const ProfileVisibilitySettings = lazy(() =>
  routeLoaders.profileVisibility().then((m) => ({ default: m.ProfileVisibilitySettings })),
);
const TalentDiscovery = lazy(() => routeLoaders.talents().then((m) => ({ default: m.TalentDiscovery })));
const TalentProfile = lazy(() => routeLoaders.talentProfile().then((m) => ({ default: m.TalentProfile })));
const MentorDiscovery = lazy(() => routeLoaders.mentors().then((m) => ({ default: m.MentorDiscovery })));
const MentorDetails = lazy(() => routeLoaders.mentorDetails().then((m) => ({ default: m.MentorDetails })));
const CreateMentorshipOffer = lazy(() =>
  routeLoaders.mentorshipCreate().then((m) => ({ default: m.CreateMentorshipOffer })),
);
const MyMentorship = lazy(() => routeLoaders.myMentorship().then((m) => ({ default: m.MyMentorship })));
const EditMentorshipOffer = lazy(() =>
  routeLoaders.mentorshipEdit().then((m) => ({ default: m.EditMentorshipOffer })),
);
const OpportunityDiscovery = lazy(() =>
  routeLoaders.opportunities().then((m) => ({ default: m.OpportunityDiscovery })),
);
const OpportunityDetails = lazy(() =>
  routeLoaders.opportunityDetails().then((m) => ({ default: m.OpportunityDetails })),
);
const CreateOpportunity = lazy(() =>
  routeLoaders.opportunityCreate().then((m) => ({ default: m.CreateOpportunity })),
);
const EditOpportunity = lazy(() =>
  routeLoaders.opportunityEdit().then((m) => ({ default: m.EditOpportunity })),
);
const MyOpportunities = lazy(() => routeLoaders.myOpportunities().then((m) => ({ default: m.MyOpportunities })));
const SavedOpportunities = lazy(() =>
  routeLoaders.savedOpportunities().then((m) => ({ default: m.SavedOpportunities })),
);
const ApplicationTracker = lazy(() =>
  routeLoaders.applicationTracker().then((m) => ({ default: m.ApplicationTracker })),
);
const RecommendationDashboard = lazy(() =>
  routeLoaders.recommendations().then((m) => ({ default: m.RecommendationDashboard })),
);
const AdminPage = lazy(() => routeLoaders.admin().then((m) => ({ default: m.AdminPage })));
const CommunityHub = lazy(() => routeLoaders.community().then((m) => ({ default: m.CommunityHub })));
const LearningHub = lazy(() => routeLoaders.learning().then((m) => ({ default: m.LearningHub })));

function RouteFallback({ path }: { path: string }) {
  if (path === '/profile') return <ProfilePageSkeleton />;
  if (path === '/recommendations') return <RecommendationPageSkeleton />;
  if (/^\/talents\/\d+$/.test(path)) {
    return (
      <DetailPageSkeleton
        shellClass="talent-profile"
        layoutClass="talent-profile__content"
        label="Opening talent profile"
      />
    );
  }
  if (/^\/mentors\/\d+$/.test(path) || path === '/mentorship/create' || /^\/mentorship\/edit\/\d+$/.test(path)) {
    return (
      <DetailPageSkeleton
        shellClass="mentorship-page"
        layoutClass="mentor-details-layout"
        label="Opening mentorship workspace"
      />
    );
  }
  if (/^\/opportunities\/\d+$/.test(path) || path === '/opportunities/create' || /^\/opportunities\/edit\/\d+$/.test(path)) {
    return (
      <DetailPageSkeleton
        shellClass="opportunity-page"
        layoutClass="opportunity-detail-layout"
        label="Opening opportunity workspace"
      />
    );
  }
  if (path === '/talents' || path === '/mentors' || path === '/opportunities' || path === '/community' || path === '/learning') {
    return (
      <main className="shell" style={{ padding: '48px 0 88px' }}>
        <DirectoryCardsSkeleton
          count={path === '/community' || path === '/learning' ? 3 : 4}
          columns={path === '/community' || path === '/learning' ? 3 : 2}
          label="Loading page"
        />
      </main>
    );
  }
  return <AuthLoadingSkeleton label="Preparing your GrowLink workspace..." />;
}

function AppContent() {
  const [fullUrl, setFullUrl] = useState(() => window.location.pathname + window.location.search);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const handlePopState = () => setFullUrl(window.location.pathname + window.location.search);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3400);
  };

  const navigate = (nextPath: string) => {
    prefetchRoute(nextPath);
    window.history.pushState({}, '', nextPath);
    setFullUrl(nextPath);
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  };

  const path = fullUrl.split('?')[0];

  let page = <Home onNavigate={navigate} onNotify={notify} />;
  if (path === '/login') page = <Login onNavigate={navigate} onNotify={notify} />;
  if (path === '/register') page = <Register onNavigate={navigate} onNotify={notify} />;
  if (path === '/dashboard') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <Dashboard onNavigate={navigate} />
      </ProtectedRoute>
    );
  }
  if (path === '/profile') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <>
          <ProfilePage onNavigate={navigate} onNotify={notify} />
          <ProfileVisibilitySettings onNotify={notify} />
        </>
      </ProtectedRoute>
    );
  }
  if (path === '/talents') page = <TalentDiscovery onNavigate={navigate} />;
  const talentProfileMatch = path.match(/^\/talents\/(\d+)$/);
  if (talentProfileMatch) {
    page = <TalentProfile id={Number(talentProfileMatch[1])} onNavigate={navigate} onNotify={notify} />;
  }
  if (path === '/mentors') page = <MentorDiscovery onNavigate={navigate} />;
  const mentorDetailsMatch = path.match(/^\/mentors\/(\d+)$/);
  if (mentorDetailsMatch) {
    page = <MentorDetails id={Number(mentorDetailsMatch[1])} onNavigate={navigate} onNotify={notify} />;
  }
  if (path === '/mentorship/create') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <CreateMentorshipOffer onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  const editOfferMatch = path.match(/^\/mentorship\/edit\/(\d+)$/);
  if (editOfferMatch) {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <EditMentorshipOffer offerId={Number(editOfferMatch[1])} onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  if (path === '/my-mentorship') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <MyMentorship onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  if (path === '/opportunities') page = <OpportunityDiscovery onNavigate={navigate} onNotify={notify} />;
  const opportunityDetailsMatch = path.match(/^\/opportunities\/(\d+)$/);
  if (opportunityDetailsMatch) {
    page = <OpportunityDetails id={Number(opportunityDetailsMatch[1])} onNavigate={navigate} onNotify={notify} />;
  }
  if (path === '/opportunities/create') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <CreateOpportunity onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  const editOpportunityMatch = path.match(/^\/opportunities\/edit\/(\d+)$/);
  if (editOpportunityMatch) {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <EditOpportunity id={Number(editOpportunityMatch[1])} onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  if (path === '/my-opportunities') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <MyOpportunities onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  if (path === '/saved-opportunities') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <SavedOpportunities onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  if (path === '/application-tracker') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <ApplicationTracker onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }
  if (path === '/admin' || path.startsWith('/admin/')) page = <AdminPage path={path} onNavigate={navigate} />;
  if (path === '/community') page = <CommunityHub onNavigate={navigate} onNotify={notify} />;
  if (path === '/learning') page = <LearningHub onNavigate={navigate} />;
  if (path === '/recommendations') {
    page = (
      <ProtectedRoute onNavigate={navigate}>
        <RecommendationDashboard onNavigate={navigate} onNotify={notify} />
      </ProtectedRoute>
    );
  }

  return (
    <div className="app-shell">
      <ScrollExperience routeKey={path} />
      <Suspense fallback={<RouteFallback path={path} />}>{page}</Suspense>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
