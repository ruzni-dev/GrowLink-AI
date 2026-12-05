import { useCallback, useEffect, useState } from 'react';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/useAuth';
import * as admin from '../services/admin';
import type { UserRole, UserStatus } from '../services/auth';
import type { ContentReportRecord, ReportStatus, VerificationRecord, VerificationStatus } from '../services/verificationService';
import './admin.css';

type Props = { path: string; onNavigate: (path: string) => void };
type AdminView = 'overview' | 'users' | 'verifications' | 'reports' | 'audit';

function resolveView(path: string): AdminView {
  if (path === '/admin/users') return 'users';
  if (path === '/admin/verifications') return 'verifications';
  if (path === '/admin/reports') return 'reports';
  if (path === '/admin/audit') return 'audit';
  return 'overview';
}

export function AdminPage({ path, onNavigate }: Props) {
  const { user, token, signOut } = useAuth();
  const view = resolveView(path);

  const [stats, setStats] = useState<admin.AdminStats | null>(null);
  const [activity, setActivity] = useState<admin.AdminActivity | null>(null);
  const [rows, setRows] = useState<admin.AdminPage<admin.AdminUser> | null>(null);
  const [verifications, setVerifications] = useState<admin.AdminPage<VerificationRecord> | null>(null);
  const [reports, setReports] = useState<admin.AdminPage<ContentReportRecord> | null>(null);
  const [auditLogs, setAuditLogs] = useState<admin.AdminPage<admin.AdminAuditLog> | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [verificationFilter, setVerificationFilter] = useState('PENDING');
  const [reportFilter, setReportFilter] = useState('OPEN');
  const [page, setPage] = useState(0);
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      if (view === 'overview') {
        const [s, a] = await Promise.all([admin.getStats(token), admin.getActivity(token)]);
        setStats(s);
        setActivity(a);
      } else if (view === 'users') {
        setRows(await admin.getUsers(token, page, search, statusFilter));
      } else if (view === 'verifications') {
        setVerifications(await admin.getVerifications(token, page, verificationFilter));
      } else if (view === 'reports') {
        setReports(await admin.getReports(token, page, reportFilter));
      } else if (view === 'audit') {
        setAuditLogs(await admin.getAuditLogs(token, page));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load administration data');
    } finally {
      setLoading(false);
    }
  }, [token, view, page, search, statusFilter, verificationFilter, reportFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 200);
    return () => window.clearTimeout(timer);
  }, [load]);

  if (!user || !token) {
    return (
      <main className="admin-denied">
        <h1>Administrator sign in required</h1>
        <p>Sign in with an authorized administrator account to continue.</p>
        <button className="button button--primary" type="button" onClick={() => onNavigate('/login')}>
          Go to sign in
        </button>
      </main>
    );
  }
  if (user.role !== 'ADMIN') {
    return (
      <main className="admin-denied">
        <h1>Access restricted</h1>
        <p>Your account does not have administrator access.</p>
        <button className="button button--outline" type="button" onClick={() => onNavigate('/dashboard')}>
          Return to GrowLink
        </button>
      </main>
    );
  }

  function switchView(nextPath: string) {
    setPage(0);
    onNavigate(nextPath);
  }

  async function changeStatus(row: admin.AdminUser) {
    const next: UserStatus = row.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    if (!window.confirm(`${next === 'SUSPENDED' ? 'Suspend' : 'Reactivate'} ${row.fullName}'s account?`)) return;
    setBusyId(row.id);
    try {
      await admin.setUserStatus(token!, row.id, next);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update account');
    } finally {
      setBusyId(null);
    }
  }

  async function changeRole(row: admin.AdminUser, role: UserRole) {
    if (row.role === role) return;
    if (!window.confirm(`Change ${row.fullName}'s role from ${row.role} to ${role}?`)) return;
    setBusyId(row.id);
    try {
      await admin.setUserRole(token!, row.id, role);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update user role');
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerification(id: number, decision: VerificationStatus) {
    setBusyId(id);
    try {
      await admin.reviewVerification(token!, id, decision, reviewNotes[id] || '');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not review verification request');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReport(id: number, decision: ReportStatus) {
    setBusyId(id);
    try {
      await admin.resolveReport(token!, id, decision, reviewNotes[id] || '');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not resolve report');
    } finally {
      setBusyId(null);
    }
  }

  const cards = stats
    ? ([
        ['Registered users', stats.totalUsers],
        ['Active users', stats.activeUsers],
        ['Suspended users', stats.suspendedUsers],
        ['Public profiles', stats.publicProfiles],
        ['Pending verifications', stats.pendingVerifications],
        ['Mentorship offers', stats.mentorshipOffers],
        ['Opportunities', stats.opportunities],
        ['Open reports', stats.pendingReports],
      ] as const)
    : [];

  const titleMap: Record<AdminView, [string, string]> = {
    overview: ['Platform overview', 'A live command view across GrowLink AI users, verifications, and governance.'],
    users: ['User management', 'Search member accounts, assign roles, and enforce account access policies.'],
    verifications: ['Verification queue', 'Inspect claim-specific education, experience, and skill evidence requests.'],
    reports: ['Content moderation', 'Review community-flagged profiles, mentorship offers, and opportunities.'],
    audit: ['Administrative audit ledger', 'Immutable trail of moderation, verification, and account actions.'],
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a
          className="brand"
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <span className="brand__mark">
            <span>G</span>
          </span>
          <span className="brand__name">
            GrowLink <em>AI</em>
          </span>
        </a>

        <p className="admin-side-label">COMMAND CENTER</p>
        <button className={view === 'overview' ? 'active' : ''} type="button" onClick={() => switchView('/admin')}>
          <Icon name="chart" size={16} /> <span>Overview</span>
        </button>
        <button className={view === 'users' ? 'active' : ''} type="button" onClick={() => switchView('/admin/users')}>
          <Icon name="users" size={16} /> <span>Users</span>
        </button>
        <button
          className={view === 'verifications' ? 'active' : ''}
          type="button"
          onClick={() => switchView('/admin/verifications')}
        >
          <Icon name="shield" size={16} /> <span>Verifications</span>
        </button>
        <button className={view === 'reports' ? 'active' : ''} type="button" onClick={() => switchView('/admin/reports')}>
          <Icon name="flag" size={16} /> <span>Moderation</span>
        </button>
        <button className={view === 'audit' ? 'active' : ''} type="button" onClick={() => switchView('/admin/audit')}>
          <Icon name="lock" size={16} /> <span>Audit Log</span>
        </button>

        <div className="admin-sidebar__bottom">
          <small>Signed in as</small>
          <b>{user.fullName}</b>
          <span>{user.email}</span>
          <button type="button" onClick={() => onNavigate('/dashboard')}>
            Member Workspace
          </button>
          <button type="button" onClick={() => void signOut().then(() => onNavigate('/login'))}>
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-top">
          <span>GrowLink AI / Governance Console</span>
          <span className="admin-pill">Administrator</span>
        </header>

        <section className="admin-content">
          <p className="eyebrow">PLATFORM MANAGEMENT</p>
          <h1>{titleMap[view][0]}</h1>
          <p className="admin-intro">{titleMap[view][1]}</p>

          {error && (
            <div className="admin-error" role="alert">
              {error}{' '}
              <button type="button" onClick={() => void load()}>
                Retry
              </button>
            </div>
          )}

          {loading && (
            <div className="admin-state" role="status">
              Loading administration data…
            </div>
          )}

          {!loading && !error && view === 'overview' && stats && (
            <>
              <div className="admin-stat-grid">
                {cards.map(([label, value]) => (
                  <article className="admin-stat" key={label}>
                    <span>{label}</span>
                    <strong>{value.toLocaleString()}</strong>
                  </article>
                ))}
              </div>

              <div className="admin-overview-grid">
                <section className="admin-panel admin-panel--stack">
                  <div className="admin-panel__head">
                    <h2>Recent registrations</h2>
                    <button className="button button--outline" type="button" onClick={() => switchView('/admin/users')}>
                      Manage users
                    </button>
                  </div>
                  {activity?.recentUsers.length ? (
                    <ul className="admin-feed">
                      {activity.recentUsers.map((u) => (
                        <li key={u.id}>
                          <div>
                            <b>{u.fullName}</b>
                            <small>
                              {u.email} · {u.location}
                            </small>
                          </div>
                          <span className={`admin-status admin-status--${u.status.toLowerCase()}`}>{u.role}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="admin-muted">No recent registrations.</p>
                  )}
                </section>

                <section className="admin-panel admin-panel--stack">
                  <div className="admin-panel__head">
                    <h2>Recent governance actions</h2>
                    <button className="button button--outline" type="button" onClick={() => switchView('/admin/audit')}>
                      Full ledger
                    </button>
                  </div>
                  {activity?.recentAudit.length ? (
                    <ul className="admin-feed">
                      {activity.recentAudit.map((entry) => (
                        <li key={entry.id}>
                          <div>
                            <b>{entry.actionType.replaceAll('_', ' ')}</b>
                            <small>{entry.description}</small>
                          </div>
                          <small>{new Date(entry.createdAt).toLocaleDateString()}</small>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="admin-muted">No administrative actions recorded yet.</p>
                  )}
                </section>
              </div>
            </>
          )}

          {!loading && !error && view === 'users' && rows && (
            <section className="admin-panel admin-user-panel">
              <div className="admin-filters">
                <input
                  aria-label="Search users"
                  placeholder="Search name or email"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(0);
                  }}
                />
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <option value="">All statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="PENDING_APPROVAL">Pending approval</option>
                </select>
              </div>
              {rows.content.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Member</th>
                        <th>Role</th>
                        <th>Joined</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.content.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <b>{row.fullName}</b>
                            <small>{row.email}</small>
                          </td>
                          <td>
                            <select
                              aria-label={`Role for ${row.fullName}`}
                              className="admin-role-select"
                              value={row.role}
                              disabled={busyId === row.id}
                              onChange={(e) => void changeRole(row, e.target.value as UserRole)}
                            >
                              <option value="USER">USER</option>
                              <option value="MENTOR">MENTOR</option>
                              <option value="ORGANIZATION">ORGANIZATION</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td>{new Date(row.createdAt).toLocaleDateString()}</td>
                          <td>
                            <span className={`admin-status admin-status--${row.status.toLowerCase()}`}>
                              {row.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td>
                            {row.role === 'ADMIN' ? (
                              <span className="admin-protected">Protected</span>
                            ) : (
                              <button
                                className="admin-action"
                                type="button"
                                disabled={busyId === row.id}
                                onClick={() => void changeStatus(row)}
                              >
                                {busyId === row.id ? 'Saving…' : row.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-state">No users match these filters.</div>
              )}
              <footer className="admin-pagination">
                <span>{rows.totalElements} members</span>
                <div>
                  <button
                    className="button button--outline"
                    type="button"
                    disabled={rows.first}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <span>
                    Page {rows.number + 1} of {Math.max(rows.totalPages, 1)}
                  </span>
                  <button
                    className="button button--outline"
                    type="button"
                    disabled={rows.last || rows.totalPages === 0}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </footer>
            </section>
          )}

          {!loading && !error && view === 'verifications' && verifications && (
            <section className="admin-panel admin-user-panel">
              <div className="admin-filters">
                <select
                  aria-label="Filter verifications by status"
                  value={verificationFilter}
                  onChange={(e) => {
                    setVerificationFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <option value="">All claims</option>
                  <option value="PENDING">Pending review</option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="MORE_INFORMATION_REQUIRED">More information required</option>
                </select>
              </div>
              {verifications.content.length ? (
                <div className="admin-queue-list">
                  {verifications.content.map((item) => (
                    <article className="admin-queue-card" key={item.id}>
                      <div className="admin-queue-card__top">
                        <div>
                          <span className="admin-tag">{item.verificationType.replaceAll('_', ' ')}</span>
                          <h3>{item.claimTitle}</h3>
                          <small>
                            Submitted by <b>{item.userName}</b> ({item.userEmail}) ·{' '}
                            {new Date(item.submittedAt).toLocaleDateString()}
                          </small>
                        </div>
                        <span className={`admin-status admin-status--${item.status.toLowerCase()}`}>
                          {item.status.replaceAll('_', ' ')}
                        </span>
                      </div>
                      <p>{item.description}</p>
                      {item.evidenceReference && (
                        <p className="admin-evidence">Private evidence ref: {item.evidenceReference}</p>
                      )}
                      {item.status === 'PENDING' || item.status === 'MORE_INFORMATION_REQUIRED' ? (
                        <div className="admin-queue-card__controls">
                          <input
                            placeholder="Optional reviewer note for member"
                            value={reviewNotes[item.id] ?? ''}
                            onChange={(e) => setReviewNotes({ ...reviewNotes, [item.id]: e.target.value })}
                          />
                          <div className="admin-queue-card__buttons">
                            <button
                              className="button button--primary"
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => void handleVerification(item.id, 'APPROVED')}
                            >
                              Approve claim
                            </button>
                            <button
                              className="button button--outline"
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => void handleVerification(item.id, 'MORE_INFORMATION_REQUIRED')}
                            >
                              Request info
                            </button>
                            <button
                              className="button button--ghost"
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => void handleVerification(item.id, 'REJECTED')}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ) : (
                        item.reviewNotes && <p className="admin-evidence">Review note: {item.reviewNotes}</p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="admin-state">No verification claims match this filter.</div>
              )}
            </section>
          )}

          {!loading && !error && view === 'reports' && reports && (
            <section className="admin-panel admin-user-panel">
              <div className="admin-filters">
                <select
                  aria-label="Filter reports by status"
                  value={reportFilter}
                  onChange={(e) => {
                    setReportFilter(e.target.value);
                    setPage(0);
                  }}
                >
                  <option value="">All reports</option>
                  <option value="OPEN">Open</option>
                  <option value="UNDER_REVIEW">Under review</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="DISMISSED">Dismissed</option>
                </select>
              </div>
              {reports.content.length ? (
                <div className="admin-queue-list">
                  {reports.content.map((report) => (
                    <article className="admin-queue-card" key={report.id}>
                      <div className="admin-queue-card__top">
                        <div>
                          <span className="admin-tag">
                            {report.targetType.replaceAll('_', ' ')} #{report.targetId}
                          </span>
                          <h3>{report.reason}</h3>
                          <small>
                            Reported by <b>{report.reporterName}</b> ({report.reporterEmail}) ·{' '}
                            {new Date(report.createdAt).toLocaleDateString()}
                          </small>
                        </div>
                        <span className={`admin-status admin-status--${report.status.toLowerCase()}`}>
                          {report.status.replaceAll('_', ' ')}
                        </span>
                      </div>
                      {report.description && <p>{report.description}</p>}
                      {report.status === 'OPEN' || report.status === 'UNDER_REVIEW' ? (
                        <div className="admin-queue-card__controls">
                          <input
                            placeholder="Resolution notes"
                            value={reviewNotes[report.id] ?? ''}
                            onChange={(e) => setReviewNotes({ ...reviewNotes, [report.id]: e.target.value })}
                          />
                          <div className="admin-queue-card__buttons">
                            <button
                              className="button button--primary"
                              type="button"
                              disabled={busyId === report.id}
                              onClick={() => void handleReport(report.id, 'RESOLVED')}
                            >
                              Mark resolved
                            </button>
                            <button
                              className="button button--outline"
                              type="button"
                              disabled={busyId === report.id}
                              onClick={() => void handleReport(report.id, 'DISMISSED')}
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      ) : (
                        report.resolutionNotes && <p className="admin-evidence">Resolution: {report.resolutionNotes}</p>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="admin-state">No content reports match this filter.</div>
              )}
            </section>
          )}

          {!loading && !error && view === 'audit' && auditLogs && (
            <section className="admin-panel admin-user-panel">
              {auditLogs.content.length ? (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Action</th>
                        <th>Target</th>
                        <th>Description</th>
                        <th>Administrator</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.content.map((entry) => (
                        <tr key={entry.id}>
                          <td>
                            <span className="admin-tag">{entry.actionType}</span>
                          </td>
                          <td>
                            {entry.targetType} #{entry.targetId}
                          </td>
                          <td>{entry.description}</td>
                          <td>{entry.administratorEmail}</td>
                          <td>{new Date(entry.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-state">No audit log records yet.</div>
              )}
            </section>
          )}
        </section>
      </main>
    </div>
  );
}
