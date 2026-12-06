import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AppHeader } from '../components/AppHeader';
import { Icon } from '../components/Icon';
import { DirectoryCardsSkeleton } from '../components/LuxurySkeletons';
import { useAuth } from '../context/useAuth';
import {
  communityService,
  type CommunityServiceItem,
  type CommunityVolunteerRecord,
} from '../services/communityService';

type CommunityHubProps = {
  onNavigate: (path: string) => void;
  onNotify: (message: string) => void;
};

const serviceCategories = ['EDUCATION', 'TECHNOLOGY', 'ENVIRONMENT', 'YOUTH_SPORTS', 'SOCIAL_SUPPORT'];

export function CommunityHub({ onNavigate, onNotify }: CommunityHubProps) {
  const { token, user } = useAuth();
  const [services, setServices] = useState<CommunityServiceItem[]>([]);
  const [myVolunteering, setMyVolunteering] = useState<{ items: CommunityVolunteerRecord[]; totalHours: number }>({
    items: [],
    totalHours: 0,
  });
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [newForm, setNewForm] = useState({
    title: '',
    description: '',
    organizationName: '',
    category: 'EDUCATION',
    location: 'Vavuniya',
    serviceDate: '',
    volunteersNeeded: 10,
    estimatedHours: 4,
    skillsText: 'English Communication, Mentoring',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, mine] = await Promise.all([
        communityService.listServices({ q, category, location, size: 12 }, token),
        token ? communityService.myVolunteering(token).catch(() => ({ items: [], totalHours: 0 })) : Promise.resolve({ items: [], totalHours: 0 }),
      ]);
      setServices(list.content);
      setMyVolunteering(mine);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load community services.');
    } finally {
      setLoading(false);
    }
  }, [q, category, location, token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function join(id: number) {
    if (!token || !user) {
      onNavigate('/login');
      return;
    }
    setBusyId(id);
    try {
      await communityService.volunteer(token, id, 'Excited to contribute to this local community initiative.');
      onNotify('You have registered as a volunteer.');
      await load();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : 'Could not join initiative.');
    } finally {
      setBusyId(null);
    }
  }

  async function leave(id: number) {
    if (!token) return;
    setBusyId(id);
    try {
      await communityService.leaveService(token, id);
      onNotify('Volunteer registration cancelled.');
      await load();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : 'Could not update registration.');
    } finally {
      setBusyId(null);
    }
  }

  async function complete(id: number) {
    if (!token) return;
    setBusyId(id);
    try {
      await communityService.completeService(token, id);
      onNotify('Community service marked completed and volunteer hours logged.');
      await load();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : 'Could not complete service.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (!token || !user) {
      onNavigate('/login');
      return;
    }
    try {
      await communityService.createService(token, {
        title: newForm.title,
        description: newForm.description,
        organizationName: newForm.organizationName || user.fullName,
        category: newForm.category,
        location: newForm.location,
        serviceDate: newForm.serviceDate || undefined,
        volunteersNeeded: Number(newForm.volunteersNeeded),
        estimatedHours: Number(newForm.estimatedHours),
        requiredSkills: newForm.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setShowCreate(false);
      setNewForm({ ...newForm, title: '', description: '' });
      onNotify('Community service request published.');
      await load();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : 'Unable to create service request.');
    }
  }

  return (
    <main className="community-page">
      <AppHeader currentPath="/community" onNavigate={onNavigate} />

      <section className="discovery-intro">
        <div className="shell community-hero__row">
          <div>
            <p className="eyebrow">Module 09 · Community Impact</p>
            <h1>
              Volunteering &amp;
              <br />
              <span>local civic action.</span>
            </h1>
            <p>
              Turn individual skills into measurable progress across Vavuniya and Sri Lanka—join local drives, teach,
              or launch a community service request.
            </p>
          </div>
          <div className="community-hero__cta">
            <button
              className="button button--light button--large"
              type="button"
              onClick={() => (token ? setShowCreate(!showCreate) : onNavigate('/login'))}
            >
              <Icon name="plus" size={17} />
              <span>{showCreate ? 'Close form' : 'Launch Initiative'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="shell community-content">
        {user && myVolunteering.items.length > 0 && (
          <section className="community-impact-strip">
            <div>
              <p className="eyebrow">YOUR VOLUNTEER RECORD</p>
              <h2>
                {myVolunteering.items.length} active or completed{' '}
                {myVolunteering.items.length === 1 ? 'initiative' : 'initiatives'} · {myVolunteering.totalHours}{' '}
                verified service hours
              </h2>
            </div>
            <div className="community-impact-strip__tags">
              {myVolunteering.items.slice(0, 3).map((item) => (
                <span key={item.id}>
                  {item.serviceTitle} ({item.status.toLowerCase()})
                </span>
              ))}
            </div>
          </section>
        )}

        {showCreate && (
          <form className="community-create-card" onSubmit={(e) => void handleCreate(e)}>
            <h2>Launch a Community Service Request</h2>
            <div className="profile-form__row">
              <label className="profile-field">
                <span>Initiative title</span>
                <input
                  required
                  value={newForm.title}
                  onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                  placeholder="e.g. Weekend Science Lab Cleanup & Mentoring"
                />
              </label>
              <label className="profile-field">
                <span>Organization / Group</span>
                <input
                  required
                  value={newForm.organizationName}
                  onChange={(e) => setNewForm({ ...newForm, organizationName: e.target.value })}
                  placeholder="e.g. Vavuniya Youth Civic Hub"
                />
              </label>
              <label className="profile-field">
                <span>Category</span>
                <select value={newForm.category} onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}>
                  {serviceCategories.map((c) => (
                    <option key={c} value={c}>
                      {c.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label className="profile-field">
                <span>Location</span>
                <input
                  required
                  value={newForm.location}
                  onChange={(e) => setNewForm({ ...newForm, location: e.target.value })}
                />
              </label>
              <label className="profile-field">
                <span>Service date</span>
                <input
                  type="date"
                  value={newForm.serviceDate}
                  onChange={(e) => setNewForm({ ...newForm, serviceDate: e.target.value })}
                />
              </label>
              <label className="profile-field">
                <span>Volunteers needed / Hours</span>
                <div className="community-form__pair">
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={newForm.volunteersNeeded}
                    onChange={(e) => setNewForm({ ...newForm, volunteersNeeded: Number(e.target.value) })}
                  />
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={newForm.estimatedHours}
                    onChange={(e) => setNewForm({ ...newForm, estimatedHours: Number(e.target.value) })}
                  />
                </div>
              </label>
            </div>
            <label className="profile-field">
              <span>Skills helpful (comma-separated)</span>
              <input
                value={newForm.skillsText}
                onChange={(e) => setNewForm({ ...newForm, skillsText: e.target.value })}
              />
            </label>
            <label className="profile-field">
              <span>Description</span>
              <textarea
                className="profile-textarea"
                rows={3}
                required
                value={newForm.description}
                onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                placeholder="Describe what volunteers will do and the community outcome."
              />
            </label>
            <div>
              <button className="button button--primary" type="submit">
                Publish Community Initiative
              </button>
            </div>
          </form>
        )}

        <div className="community-filter-bar">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search civic initiatives..."
            aria-label="Search community initiatives"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {serviceCategories.map((c) => (
              <option key={c} value={c}>
                {c.replace('_', ' ')}
              </option>
            ))}
          </select>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Vavuniya)"
            aria-label="Filter by location"
          />
        </div>

        {loading && (
          <DirectoryCardsSkeleton
            count={3}
            columns={3}
            variant="community"
            label="Loading community service initiatives"
          />
        )}
        {!loading && error && (
          <div className="discovery-state discovery-state--error" role="alert">
            <h3>Unable to load initiatives</h3>
            <p>{error}</p>
          </div>
        )}
        {!loading && !error && services.length === 0 && (
          <div className="discovery-state">
            <h3>No community initiatives match these filters</h3>
            <p>Try clearing filters or launching a new local initiative.</p>
          </div>
        )}

        {!loading && !error && services.length > 0 && (
          <div className="community-grid">
            {services.map((item) => (
              <article className="community-card" key={item.id}>
                <div className="community-card__top">
                  <span className="dashboard-rec-pill">{item.category.replace('_', ' ')}</span>
                  <span className={`mentorship-status mentorship-status--${item.status.toLowerCase()}`}>
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p className="community-card__org">{item.organizationName}</p>
                <p className="community-card__desc">{item.description}</p>

                {item.requiredSkills.length > 0 && (
                  <div className="talent-card__skills" style={{ marginTop: 0, marginBottom: 12 }}>
                    {item.requiredSkills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                )}

                <div className="community-card__meta">
                  <span>
                    <Icon name="map" size={14} /> {item.location}
                  </span>
                  <span>
                    <Icon name="users" size={14} /> {item.volunteersJoined}/{item.volunteersNeeded} volunteers ·{' '}
                    {item.estimatedHours} hrs
                  </span>
                  {item.serviceDate && (
                    <span>
                      <Icon name="clock" size={14} /> {new Date(`${item.serviceDate}T00:00:00`).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="community-card__actions">
                  {item.joinedByCurrentUser ? (
                    <button
                      className="button button--outline"
                      type="button"
                      disabled={busyId === item.id || item.status === 'COMPLETED'}
                      onClick={() => void leave(item.id)}
                    >
                      {item.status === 'COMPLETED' ? 'Completed' : 'Leave initiative'}
                    </button>
                  ) : (
                    <button
                      className="button button--primary"
                      type="button"
                      disabled={busyId === item.id || item.status === 'COMPLETED' || item.status === 'CANCELLED'}
                      onClick={() => void join(item.id)}
                    >
                      <Icon name="heart" size={15} />
                      <span>{busyId === item.id ? 'Joining...' : 'Join as Volunteer'}</span>
                    </button>
                  )}

                  {(item.createdByCurrentUser || user?.role === 'ADMIN') && item.status !== 'COMPLETED' && (
                    <button
                      className="button button--outline"
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void complete(item.id)}
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
