import { createContext, useContext, useState, useCallback } from 'react';
import { getInitialUsers } from '../data/mockUsers';

const AuthContext = createContext(null);

function persistUsers(users) {
  localStorage.setItem('wrsoms_users', JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(getInitialUsers);
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('wrsoms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activityLog, setActivityLog] = useState(() => {
    const saved = sessionStorage.getItem('wrsoms_activity');
    return saved ? JSON.parse(saved) : [
      { id: 'ACT-1', userName: 'System', action: 'System started', timestamp: new Date().toISOString() }
    ];
  });

  const logActivity = useCallback((action, actor) => {
    const name = actor?.name ?? user?.name ?? 'Unknown';
    setActivityLog((prev) => {
      const entry = {
        id: `ACT-${Date.now()}`,
        userName: name,
        userRole: actor?.role ?? user?.role ?? '',
        action,
        timestamp: new Date().toISOString()
      };
      const next = [entry, ...prev].slice(0, 100);
      sessionStorage.setItem('wrsoms_activity', JSON.stringify(next));
      return next;
    });
  }, [user]);

  const login = useCallback((username, password) => {
    const found = users.find(
      (u) => u.username === username && u.password === password
    );
    if (!found) return false;

    const session = { id: found.id, username: found.username, role: found.role, name: found.name };
    setUser(session);
    sessionStorage.setItem('wrsoms_user', JSON.stringify(session));

    setActivityLog((prev) => {
      const entry = {
        id: `ACT-${Date.now()}`,
        userName: found.name,
        userRole: found.role,
        action: `Logged in as ${found.role}`,
        timestamp: new Date().toISOString()
      };
      const next = [entry, ...prev].slice(0, 100);
      sessionStorage.setItem('wrsoms_activity', JSON.stringify(next));
      return next;
    });

    return true;
  }, [users]);

  const logout = useCallback(() => {
    if (user) {
      logActivity('Logged out');
    }
    setUser(null);
    sessionStorage.removeItem('wrsoms_user');
  }, [user, logActivity]);

  const updateAccountCredentials = useCallback(
    (targetUserId, { username, password }) => {
      if (user?.role !== 'owner') {
        return { ok: false, error: 'Only the owner can update account credentials.' };
      }

      const target = users.find((u) => u.id === targetUserId);
      if (!target) {
        return { ok: false, error: 'Account not found.' };
      }

      const nextUsername = username?.trim();
      if (!nextUsername) {
        return { ok: false, error: 'Username is required.' };
      }

      if (nextUsername.length < 3) {
        return { ok: false, error: 'Username must be at least 3 characters.' };
      }

      const usernameTaken = users.some(
        (u) => u.id !== targetUserId && u.username.toLowerCase() === nextUsername.toLowerCase()
      );
      if (usernameTaken) {
        return { ok: false, error: 'That username is already in use.' };
      }

      if (password != null && password !== '') {
        if (password.length < 6) {
          return { ok: false, error: 'Password must be at least 6 characters.' };
        }
      }

      const usernameChanged = nextUsername !== target.username;
      const passwordChanged = password != null && password !== '';

      if (!usernameChanged && !passwordChanged) {
        return { ok: false, error: 'No changes to save.' };
      }

      setUsers((prev) => {
        const next = prev.map((u) => {
          if (u.id !== targetUserId) return u;
          return {
            ...u,
            username: nextUsername,
            ...(passwordChanged ? { password } : {})
          };
        });
        persistUsers(next);
        return next;
      });

      if (targetUserId === user.id) {
        const session = {
          id: user.id,
          username: nextUsername,
          role: user.role,
          name: user.name
        };
        setUser(session);
        sessionStorage.setItem('wrsoms_user', JSON.stringify(session));
      }

      const changes = [
        usernameChanged ? `username → ${nextUsername}` : null,
        passwordChanged ? 'password reset' : null
      ]
        .filter(Boolean)
        .join(', ');

      logActivity(`Updated credentials for ${target.name} (${changes})`);
      return { ok: true };
    },
    [user, users, logActivity]
  );

  const publicUsers = users.map(({ password, ...rest }) => rest);

  return (
    <AuthContext.Provider
      value={{ user, users: publicUsers, login, logout, activityLog, logActivity, updateAccountCredentials }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
