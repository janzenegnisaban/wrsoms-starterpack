import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useShift } from '../context/ShiftContext';
import { useLogoutFlow } from '../context/LogoutFlowContext';
import { isAdminRole, roleLabel } from '../config/roles';
import ModuleHeader from '../components/ModuleHeader';

const ACTIVITY_DISPLAY_LIMIT = 50;

const ACTIVITY_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'login', label: 'Login' },
  { id: 'orders', label: 'Orders' },
  { id: 'payments', label: 'Payments' },
  { id: 'shifts', label: 'Shifts' },
  { id: 'security', label: 'Security' },
  { id: 'pricing', label: 'Pricing' }
];

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

function matchesActivityFilter(entry, filter) {
  const action = (entry.action ?? '').toLowerCase();
  if (filter === 'all') return true;
  if (filter === 'login') {
    return action.includes('logged in') || action.includes('logged out') || action.includes('failed login');
  }
  if (filter === 'orders') {
    return action.includes('order') || action.includes('customer');
  }
  if (filter === 'payments') {
    return action.includes('payment');
  }
  if (filter === 'shifts') {
    return action.includes('shift') || action.includes('drawer') || action.includes('report');
  }
  if (filter === 'security') {
    return action.includes('credential') || action.includes('failed login');
  }
  if (filter === 'pricing') {
    return action.includes('price') || action.includes('pricing');
  }
  return true;
}

export default function SettingsPage() {
  const { user, users, activityLog, updateAccountCredentials } = useAuth();
  const { isShiftOpen, currentShift } = useShift();
  const { requestLogout } = useLogoutFlow();
  const isAdmin = isAdminRole(user?.role);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ username: '', password: '', confirmPassword: '' });
  const [editMessage, setEditMessage] = useState(null);
  const [editError, setEditError] = useState(null);
  const [activityFilter, setActivityFilter] = useState('all');
  const [saving, setSaving] = useState(false);

  function openEdit(account) {
    setEditingId(account.id);
    setEditForm({ username: account.username, password: '', confirmPassword: '' });
    setEditMessage(null);
    setEditError(null);
  }

  function closeEdit() {
    setEditingId(null);
    setEditForm({ username: '', password: '', confirmPassword: '' });
    setEditMessage(null);
    setEditError(null);
  }

  async function handleCredentialSubmit(e) {
    e.preventDefault();
    setEditMessage(null);
    setEditError(null);

    if (editForm.password && editForm.password !== editForm.confirmPassword) {
      setEditError('Password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const result = await updateAccountCredentials(editingId, {
        username: editForm.username,
        password: editForm.password || undefined
      });

      if (result.ok) {
        setEditMessage('Credentials updated successfully.');
        setEditForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
        setTimeout(closeEdit, 1200);
      } else {
        setEditError(result.error);
      }
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    requestLogout();
  }

  const editingAccount = users.find((u) => u.id === editingId);
  const filteredActivity = activityLog
    .filter((entry) => matchesActivityFilter(entry, activityFilter))
    .slice(0, ACTIVITY_DISPLAY_LIMIT);

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Security"
        title="Settings & Access"
        description="Secure access — admin and staff accounts with persistent activity tracking"
      />

      <section className="mod-section">
        <h2 className="mod-section-title">Current Session</h2>
        <div className="mod-session-card">
          <div className="mod-session-avatar">{user?.name?.charAt(0) ?? '?'}</div>
          <div>
            <strong>{user?.name}</strong>
            <span className="mod-tag mod-tag--role mod-tag--admin">{roleLabel(user?.role)}</span>
            <p className="mod-table-sub">@{user?.username}</p>
          </div>
          <button type="button" className="mod-btn mod-btn-danger" onClick={handleLogout}>
            Log out
          </button>
        </div>
        {isShiftOpen && (
          <p className="mod-section-desc" style={{ marginTop: 12 }}>
            Logging out ends shift {currentShift?.id} and downloads the PDF report.
          </p>
        )}
      </section>

      <section className="mod-section">
        <h2 className="mod-section-title">User Accounts</h2>
        <p className="mod-section-desc">
          {isAdmin
            ? 'Admin can update usernames and reset passwords for every account.'
            : 'Contact the admin to change your login credentials.'}
        </p>
        <div className="mod-table-wrap">
          <table className="mod-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Role</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    @{u.username}
                    {u.id === user?.id && (
                      <span className="mod-table-sub" style={{ display: 'block' }}>You</span>
                    )}
                  </td>
                  <td>{u.name}</td>
                  <td>
                    <span className={`mod-tag mod-tag--${u.role === 'admin' ? 'admin' : u.role}`}>
                      {roleLabel(u.role)}
                    </span>
                  </td>
                  {isAdmin && (
                    <td>
                      <button
                        type="button"
                        className="mod-btn mod-btn-sm"
                        onClick={() => openEdit(u)}
                      >
                        Edit credentials
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {isAdmin && editingAccount && (
        <section className="mod-section">
          <h2 className="mod-section-title">Edit Account — {editingAccount.name}</h2>
          <p className="mod-section-desc">
            Update login username and/or set a new password. Leave password blank to keep the current one.
          </p>
          <form className="mod-form-card mod-form-narrow" onSubmit={handleCredentialSubmit}>
            <div className="mod-form-grid mod-form-grid-single">
              <label className="mod-field mod-field-wide">
                <span>Username</span>
                <input
                  className="aura-input"
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  autoComplete="username"
                  minLength={3}
                  required
                  disabled={saving}
                />
              </label>
              <label className="mod-field mod-field-wide">
                <span>New Password</span>
                <input
                  type="password"
                  className="aura-input"
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  autoComplete="new-password"
                  minLength={6}
                  placeholder="Leave blank to keep current password"
                  disabled={saving}
                />
              </label>
              <label className="mod-field mod-field-wide">
                <span>Confirm New Password</span>
                <input
                  type="password"
                  className="aura-input"
                  value={editForm.confirmPassword}
                  onChange={(e) => setEditForm({ ...editForm, confirmPassword: e.target.value })}
                  autoComplete="new-password"
                  minLength={6}
                  placeholder="Required if setting a new password"
                  disabled={saving}
                />
              </label>
            </div>
            {editError && <p className="mod-form-error">{editError}</p>}
            {editMessage && <p className="mod-form-success">{editMessage}</p>}
            <div className="mod-form-actions">
              <button type="button" className="mod-btn" onClick={closeEdit} disabled={saving}>Cancel</button>
              <button type="submit" className="mod-btn mod-btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save Credentials'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="mod-section">
        <h2 className="mod-section-title">User Activity Tracking</h2>
        <p className="mod-section-desc">
          Showing latest {ACTIVITY_DISPLAY_LIMIT} entries · stored locally and kept across sessions.
        </p>
        <div className="mod-filters">
          <div className="mod-chips">
            {ACTIVITY_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`mod-chip${activityFilter === f.id ? ' active' : ''}`}
                onClick={() => setActivityFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mod-table-wrap">
          <table className="mod-table mod-table--activity">
            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivity.map((a) => (
                <tr key={a.id}>
                  <td>{formatDate(a.timestamp)}</td>
                  <td>{a.userName}</td>
                  <td>{a.userRole ? roleLabel(a.userRole) : '—'}</td>
                  <td>{a.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredActivity.length === 0 && (
            <p className="mod-empty">No activity entries match this filter.</p>
          )}
        </div>
      </section>
    </main>
  );
}
