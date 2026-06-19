import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useShift } from '../context/ShiftContext';
import { useLogoutFlow } from '../context/LogoutFlowContext';
import ModuleHeader from '../components/ModuleHeader';

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-PH', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

export default function SettingsPage() {
  const { user, users, activityLog, updateAccountCredentials } = useAuth();
  const { isShiftOpen, currentShift } = useShift();
  const { requestLogout } = useLogoutFlow();
  const isOwner = user?.role === 'owner';

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ username: '', password: '', confirmPassword: '' });
  const [editMessage, setEditMessage] = useState(null);
  const [editError, setEditError] = useState(null);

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

  function handleCredentialSubmit(e) {
    e.preventDefault();
    setEditMessage(null);
    setEditError(null);

    if (editForm.password && editForm.password !== editForm.confirmPassword) {
      setEditError('Password and confirmation do not match.');
      return;
    }

    const result = updateAccountCredentials(editingId, {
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
  }

  function handleLogout() {
    requestLogout();
  }

  const editingAccount = users.find((u) => u.id === editingId);

  return (
    <main className="main aura-page mod-page">
      <ModuleHeader
        badge="Security"
        title="Settings & Access"
        description="Secure access — owner and staff accounts with activity tracking"
      />

      <section className="mod-section">
        <h2 className="mod-section-title">Current Session</h2>
        <div className="mod-session-card">
          <div className="mod-session-avatar">{user?.name?.charAt(0) ?? '?'}</div>
          <div>
            <strong>{user?.name}</strong>
            <span className="mod-tag mod-tag--role">{user?.role}</span>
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
          {isOwner
            ? 'Owner can update usernames and reset passwords for every account.'
            : 'Contact the owner to change your login credentials.'}
        </p>
        <div className="mod-table-wrap">
          <table className="mod-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Role</th>
                {isOwner && <th>Actions</th>}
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
                  <td><span className={`mod-tag mod-tag--${u.role}`}>{u.role}</span></td>
                  {isOwner && (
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

      {isOwner && editingAccount && (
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
                />
              </label>
            </div>
            {editError && <p className="mod-form-error">{editError}</p>}
            {editMessage && <p className="mod-form-success">{editMessage}</p>}
            <div className="mod-form-actions">
              <button type="button" className="mod-btn" onClick={closeEdit}>Cancel</button>
              <button type="submit" className="mod-btn mod-btn-primary">Save Credentials</button>
            </div>
          </form>
        </section>
      )}

      <section className="mod-section">
        <h2 className="mod-section-title">User Activity Tracking</h2>
        <div className="mod-activity-list">
          {activityLog.slice(0, 20).map((a) => (
            <div key={a.id} className="mod-activity-item">
              <span className="mod-activity-time">{formatDate(a.timestamp)}</span>
              <strong>{a.userName}</strong>
              <span>{a.action}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
