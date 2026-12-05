import { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthProvider';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Dashboard } from './pages/Dashboard';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ProfilePage } from './pages/ProfilePage';
import { TalentDiscovery } from './pages/TalentDiscovery';
import { TalentProfile } from './pages/TalentProfile';
import { ProfileVisibilitySettings } from './pages/ProfileVisibilitySettings';
import { MentorDiscovery } from './pages/MentorDiscovery';
import { MentorDetails } from './pages/MentorDetails';
import { CreateMentorshipOffer } from './pages/CreateMentorshipOffer';
import { MyMentorship } from './pages/MyMentorship';
import { EditMentorshipOffer } from './pages/EditMentorshipOffer';
import { OpportunityDiscovery } from './pages/OpportunityDiscovery';
import { OpportunityDetails } from './pages/OpportunityDetails';
import { CreateOpportunity } from './pages/CreateOpportunity';
import { EditOpportunity } from './pages/EditOpportunity';
import { MyOpportunities } from './pages/MyOpportunities';
import { SavedOpportunities } from './pages/SavedOpportunities';
import { ApplicationTracker } from './pages/ApplicationTracker';
import { RecommendationDashboard } from './pages/RecommendationDashboard';
import { AdminPage } from './pages/AdminPage';
import { CommunityHub } from './pages/CommunityHub';
import { LearningHub } from './pages/LearningHub';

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
    window.history.pushState({}, '', nextPath);
    setFullUrl(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      {page}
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
