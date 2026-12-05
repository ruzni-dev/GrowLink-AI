import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import * as admin from '../services/admin';
import type { UserStatus } from '../services/auth';
import './admin.css';

type Props = { path: string; onNavigate: (path: string) => void };
export function AdminPage({ path, onNavigate }: Props) {
  const { user, token, signOut } = useAuth();
  const [stats, setStats] = useState<admin.AdminStats | null>(null);
  const [rows, setRows] = useState<admin.AdminPage<admin.AdminUser> | null>(null);
  const [search, setSearch] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [busyId, setBusyId] = useState<number | null>(null);
  const usersView = path === '/admin/users';
  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true); setError('');
    try {
      if (usersView) setRows(await admin.getUsers(token, page, search, status));
      else setStats(await admin.getStats(token));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load data'); }
    finally { setLoading(false); }
  }, [token, usersView, page, search, status]);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 250); return () => window.clearTimeout(timer); }, [load]);
  if (!user || !token) return <main className="admin-denied"><h1>Administrator sign in required</h1><p>Sign in with an authorized administrator account to continue.</p><button className="button button--primary" onClick={() => onNavigate('/login')}>Go to sign in</button></main>;
  if (user.role !== 'ADMIN') return <main className="admin-denied"><h1>Access restricted</h1><p>Your account does not have administrator access.</p><button className="button button--outline" onClick={() => onNavigate('/dashboard')}>Return to GrowLink</button></main>;
  const cards = stats ? [['Registered users', stats.totalUsers], ['Active users', stats.activeUsers], ['Suspended users', stats.suspendedUsers], ['Public profiles', stats.publicProfiles], ['Pending verification', stats.pendingVerifications], ['Mentorship offers', stats.mentorshipOffers], ['Opportunities', stats.opportunities], ['Open reports', stats.pendingReports]] as const : [];
  async function changeStatus(row: admin.AdminUser) {
    const next: UserStatus = row.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    if (!window.confirm(`${next === 'SUSPENDED' ? 'Suspend' : 'Reactivate'} ${row.fullName}'s account?`)) return;
    setBusyId(row.id);
    try { await admin.setUserStatus(token!, row.id, next); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not update account'); }
    finally { setBusyId(null); }
  }
  return <div className="admin-shell">
    <aside className="admin-sidebar"><a className="brand" href="/admin" onClick={e => {e.preventDefault(); onNavigate('/admin');}}><span className="brand__mark"><span>G</span></span><span className="brand__name">GrowLink <em>AI</em></span></a><p className="admin-side-label">ADMINISTRATION</p><button className={!usersView ? 'active' : ''} onClick={() => onNavigate('/admin')}>▦ &nbsp; Overview</button><button className={usersView ? 'active' : ''} onClick={() => onNavigate('/admin/users')}>♙ &nbsp; Users</button><div className="admin-sidebar__bottom"><small>Signed in as</small><b>{user.fullName}</b><span>{user.email}</span><button onClick={() => void signOut().then(() => onNavigate('/login'))}>Sign out</button></div></aside>
    <main className="admin-main"><header className="admin-top"><span>GrowLink AI / Administration</span><span className="admin-pill">Administrator</span></header><section className="admin-content"><p className="eyebrow">PLATFORM MANAGEMENT</p><h1>{usersView ? 'User management' : 'Platform overview'}</h1><p className="admin-intro">{usersView ? 'Review member accounts and manage account access.' : 'A live view of activity across your GrowLink community.'}</p>
    {error && <div className="admin-error" role="alert">{error} <button onClick={() => void load()}>Retry</button></div>}
    {loading && <div className="admin-state" role="status">Loading administration data…</div>}
    {!loading && !error && !usersView && stats && <><div className="admin-stat-grid">{cards.map(([label, value]) => <article className="admin-stat" key={label}><span>{label}</span><strong>{value.toLocaleString()}</strong></article>)}</div><section className="admin-panel"><div><h2>Administration workspace</h2><p>Manage member accounts and review platform activity.</p></div><button className="button button--primary" onClick={() => onNavigate('/admin/users')}>Manage users</button></section></>}
    {!loading && !error && usersView && rows && <section className="admin-panel admin-user-panel"><div className="admin-filters"><input aria-label="Search users" placeholder="Search name or email" value={search} onChange={e => {setSearch(e.target.value);setPage(0);}}/><select aria-label="Filter by status" value={status} onChange={e => {setStatus(e.target.value);setPage(0);}}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option><option value="PENDING_APPROVAL">Pending approval</option></select></div>{rows.content.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Member</th><th>Role</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead><tbody>{rows.content.map(row => <tr key={row.id}><td><b>{row.fullName}</b><small>{row.email}</small></td><td>{row.role}</td><td>{new Date(row.createdAt).toLocaleDateString()}</td><td><span className={`admin-status admin-status--${row.status.toLowerCase()}`}>{row.status.replace('_',' ')}</span></td><td>{row.role === 'ADMIN' ? <span className="admin-protected">Protected</span> : <button className="admin-action" disabled={busyId === row.id} onClick={() => void changeStatus(row)}>{busyId === row.id ? 'Saving…' : row.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}</button>}</td></tr>)}</tbody></table></div> : <div className="admin-state">No users match these filters.</div>}<footer className="admin-pagination"><span>{rows.totalElements} members</span><div><button className="button button--outline" disabled={rows.first} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {rows.number + 1} of {Math.max(rows.totalPages, 1)}</span><button className="button button--outline" disabled={rows.last || rows.totalPages === 0} onClick={() => setPage(p => p + 1)}>Next</button></div></footer></section>}
    </section></main></div>;
}
