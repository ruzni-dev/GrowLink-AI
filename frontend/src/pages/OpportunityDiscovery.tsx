import { useEffect, useState, type FormEvent } from 'react';
import { AppHeader } from '../components/AppHeader';
import { DirectoryCardsSkeleton } from '../components/LuxurySkeletons';
import { OpportunityCard } from '../components/OpportunityCard';
import { OpportunityFilters } from '../components/OpportunityFilters';
import { useAuth } from '../context/useAuth';
import {
  opportunityService,
  type Opportunity,
  type OpportunityCategoryOption,
  type OpportunityFilters as Filters,
  type Paged,
} from '../services/opportunityService';
import './opportunity.css';

type OpportunityDiscoveryProps = { onNavigate: (path: string) => void; onNotify: (message: string) => void };
const empty: Filters = { page: 0, size: 9, sortBy: 'recent' };

function initialFilters(): Filters {
  const search = new URLSearchParams(window.location.search);
  return { ...empty, q: search.get('q') || '', category: search.get('category') || '' };
}

export function OpportunityDiscovery({ onNavigate, onNotify }: OpportunityDiscoveryProps) {
  const { token, user } = useAuth();
  const [form, setForm] = useState<Filters>(initialFilters);
  const [query, setQuery] = useState<Filters>(initialFilters);
  const [categories, setCategories] = useState<OpportunityCategoryOption[]>([]);
  const [results, setResults] = useState<Paged<Opportunity>>();
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [savingId, setSavingId] = useState<number>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      opportunityService.search(query),
      opportunityService.categories(),
      token ? opportunityService.saved(token, 0, 50).catch(() => undefined) : Promise.resolve(undefined),
    ])
      .then(([page, categoryOptions, savedPage]) => {
        if (!active) return;
        setResults(page);
        setCategories(categoryOptions);
        if (savedPage) setSavedIds(new Set(savedPage.content.map((item) => item.opportunity.id)));
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Unable to load opportunities.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, token]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setQuery({ ...form, page: 0, size: 9 });
  }

  function clear() {
    setForm(empty);
    setQuery(empty);
  }

  async function toggleSave(id: number) {
    if (savingId === id) return;
    if (!token || !user) {
      onNavigate('/login');
      return;
    }
    if (user.status !== 'ACTIVE') {
      onNotify('An active account is required to save opportunities.');
      return;
    }
    setSavingId(id);
    try {
      if (savedIds.has(id)) {
        await opportunityService.unsave(token, id);
        setSavedIds((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
      } else {
        await opportunityService.save(token, id);
        setSavedIds((current) => new Set(current).add(id));
      }
    } catch (saveError) {
      onNotify(saveError instanceof Error ? saveError.message : 'Unable to update saved opportunities.');
    } finally {
      setSavingId(undefined);
    }
  }

  return (
    <main className="opportunity-page">
      <AppHeader currentPath="/opportunities" onNavigate={onNavigate} />

      <section className="opportunity-hero">
        <div className="shell">
          <p className="eyebrow">Learning, Work &amp; Community</p>
          <h1>
            Find your next
            <br />
            <span>meaningful opportunity.</span>
          </h1>
          <p>Explore internships, jobs, scholarships, civic volunteering, and training programs.</p>
        </div>
      </section>

      <div className="shell opportunity-layout">
        <OpportunityFilters value={form} categories={categories} onChange={setForm} onSearch={search} onClear={clear} />

        <section className="opportunity-results" aria-live="polite">
          <div className="opportunity-results__heading">
            <div>
              <p className="eyebrow">Open Opportunities</p>
              <h2>{loading ? 'Searching...' : `${results?.totalElements ?? 0} opportunities`}</h2>
            </div>
            <div className="opportunity-results__links">
              <button className="button button--outline" type="button" onClick={() => onNavigate('/saved-opportunities')}>
                Saved
              </button>
              <button className="button button--outline" type="button" onClick={() => onNavigate('/application-tracker')}>
                Tracker
              </button>
              <button className="button button--outline" type="button" onClick={() => onNavigate('/my-opportunities')}>
                My listings
              </button>
              <button className="button button--primary" type="button" onClick={() => onNavigate('/opportunities/create')}>
                Post opportunity
              </button>
            </div>
          </div>

          {loading && (
            <DirectoryCardsSkeleton
              count={4}
              columns={2}
              variant="opportunity"
              label="Loading opportunities"
            />
          )}

          {!loading && error && (
            <div className="opportunity-state opportunity-state--error" role="alert">
              <h3>Opportunities could not be loaded</h3>
              <p>{error}</p>
              <button className="button button--outline" type="button" onClick={() => setQuery({ ...query })}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && !results?.content.length && (
            <div className="opportunity-state">
              <span className="opportunity-state__symbol">↗</span>
              <h3>No matching opportunities</h3>
              <p>Try broadening your search or clearing the filters.</p>
              <button className="button button--outline" type="button" onClick={clear}>
                Clear filters
              </button>
            </div>
          )}

          {!loading && !error && Boolean(results?.content.length) && (
            <div className="opportunity-record-grid">
              {results?.content.map((opportunity) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  saved={savedIds.has(opportunity.id)}
                  onSave={(oppId) => void toggleSave(oppId)}
                  onView={(oppId) => onNavigate(`/opportunities/${oppId}`)}
                />
              ))}
            </div>
          )}

          {!loading && !error && results && results.totalPages > 1 && (
            <nav className="opportunity-pagination" aria-label="Opportunity pages">
              <button
                className="button button--outline"
                type="button"
                disabled={results.first}
                onClick={() => setQuery((current) => ({ ...current, page: (current.page || 0) - 1 }))}
              >
                Previous
              </button>
              <span>
                Page {results.number + 1} of {results.totalPages}
              </span>
              <button
                className="button button--outline"
                type="button"
                disabled={results.last}
                onClick={() => setQuery((current) => ({ ...current, page: (current.page || 0) + 1 }))}
              >
                Next
              </button>
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
