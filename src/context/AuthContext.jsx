import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  ensureUsersReady,
  getInitialUsersSync,
  migrateSession,
  migrateUserRecord
} from '../data/mockUsers';
import { hashPassword, verifyPassword } from '../utils/passwordHash';
import { isAdminRole, normalizeRole, ROLES } from '../config/roles';

const AuthContext = createContext(null);

const ACTIVITY_KEY = 'wrsoms_activity';
const ACTIVITY_CAP = 500;
const LOGIN_ATTEMPTS_KEY = 'wrsoms_login_attempts';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function loadActivityLog() {
  try {
    const saved = localStorage.getItem(ACTIVITY_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    /* fall through */
  }
  try {
    const legacy = sessionStorage.getItem('wrsoms_activity');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(parsed));
      sessionStorage.removeItem('wrsoms_activity');
      return parsed;
    }
  } catch {
    /* fall through */
  }
  return [
    { id: 'ACT-1', userName: 'System', userRole: '', action: 'System started', timestamp: new Date().toISOString() }
  ];
}

function persistActivity(log) {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(log));
}

function persistUsers(users) {
  localStorage.setItem('wrsoms_users', JSON.stringify(users));
}

function loadLoginAttempts() {
  try {
    const raw = sessionStorage.getItem(LOGIN_ATTEMPTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLoginAttempts(attempts) {
  sessionStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(attempts));
}

function getLockoutRemaining(username, attempts) {
  const key = username.toLowerCase();
  const record = attempts[key];
  if (!record || record.count < MAX_LOGIN_ATTEMPTS) return 0;
  const elapsed = Date.now() - record.lastAt;
  if (elapsed >= LOCKOUT_MS) return 0;
  return LOCKOUT_MS - elapsed;
}

function recordFailedAttempt(username, attempts) {
  const key = username.toLowerCase();
  const now = Date.now();
  const prev = attempts[key];
  const count =
    prev && now - prev.lastAt < LOCKOUT_MS ? (prev.count ?? 0) + 1 : 1;
  const next = { ...attempts, [key]: { count, lastAt: now } };
  saveLoginAttempts(next);
  return next;
}

function clearLoginAttempts(username, attempts) {
  const key = username.toLowerCase();
  if (!attempts[key]) return attempts;
  const next = { ...attempts };
  delete next[key];
  saveLoginAttempts(next);
  return next;
}

function appendActivity(prev, entry) {
  return [entry, ...prev].slice(0, ACTIVITY_CAP);
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(getInitialUsersSync);
  const [usersReady, setUsersReady] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('wrsoms_user');
    if (!saved) return null;
    try {
      return migrateSession(JSON.parse(saved));
    } catch {
      return null;
    }
  });
  const [activityLog, setActivityLog] = useState(loadActivityLog);
  const [loginAttempts, setLoginAttempts] = useState(loadLoginAttempts);

  useEffect(() => {
    let active = true;
    ensureUsersReady().then((ready) => {
      if (!active) return;
      setUsers(ready);
      setUsersReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const logActivity = useCallback((action, actor) => {
    const name = actor?.name ?? user?.name ?? 'Unknown';
    const role = normalizeRole(actor?.role ?? user?.role ?? '');
    const username = actor?.username ?? user?.username ?? '';
    setActivityLog((prev) => {
      const entry = {
        id: `ACT-${Date.now()}`,
        userName: name,
        userRole: role,
        username,
        action,
        timestamp: new Date().toISOString()
      };
      const next = appendActivity(prev, entry);
      persistActivity(next);
      return next;
    });
  }, [user]);

  const logActivityDirect = useCallback((entry) => {
    setActivityLog((prev) => {
      const next = appendActivity(prev, entry);
      persistActivity(next);
      return next;
    });
  }, []);

  const login = useCallback(
    async (username, password) => {
      const trimmedUsername = username.trim();
      if (!trimmedUsername || !password) {
        return { ok: false, error: 'Invalid username or password' };
      }

      const remaining = getLockoutRemaining(trimmedUsername, loginAttempts);
      if (remaining > 0) {
        const minutes = Math.ceil(remaining / 60_000);
        return {
          ok: false,
          error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`
        };
      }

      const readyUsers = usersReady ? users : await ensureUsersReady();
      if (!usersReady) setUsers(readyUsers);

      const found = readyUsers.find(
        (u) => u.username.toLowerCase() === trimmedUsername.toLowerCase()
      );

      let valid = false;
      if (found) {
        if (found.passwordHash && found.passwordSalt) {
          valid = await verifyPassword(password, found.passwordHash, found.passwordSalt);
        } else if (found.password) {
          valid = found.password === password;
        }
      }

      if (!valid) {
        const nextAttempts = recordFailedAttempt(trimmedUsername, loginAttempts);
        setLoginAttempts(nextAttempts);
        logActivityDirect({
          id: `ACT-${Date.now()}`,
          userName: trimmedUsername,
          userRole: '',
          username: trimmedUsername,
          action: `Failed login attempt for @${trimmedUsername}`,
          timestamp: new Date().toISOString()
        });
        return { ok: false, error: 'Invalid username or password' };
      }

      const nextAttempts = clearLoginAttempts(trimmedUsername, loginAttempts);
      setLoginAttempts(nextAttempts);

      const session = {
        id: found.id,
        username: found.username,
        role: normalizeRole(found.role),
        name: found.name
      };
      setUser(session);
      sessionStorage.setItem('wrsoms_user', JSON.stringify(session));

      logActivityDirect({
        id: `ACT-${Date.now()}`,
        userName: found.name,
        userRole: session.role,
        username: found.username,
        action: `Logged in as ${session.role}`,
        timestamp: new Date().toISOString()
      });

      return { ok: true };
    },
    [users, usersReady, loginAttempts, logActivityDirect]
  );

  const logout = useCallback(() => {
    if (user) {
      logActivity('Logged out');
    }
    setUser(null);
    sessionStorage.removeItem('wrsoms_user');
  }, [user, logActivity]);

  const updateAccountCredentials = useCallback(
    async (targetUserId, { username, password }) => {
      if (!isAdminRole(user?.role)) {
        return { ok: false, error: 'Only the admin can update account credentials.' };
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

      let passwordFields = {};
      if (passwordChanged) {
        passwordFields = await hashPassword(password);
      }

      const nextUsers = users.map((u) => {
        if (u.id !== targetUserId) return u;
        const updated = {
          ...u,
          username: nextUsername,
          ...(passwordChanged ? passwordFields : {})
        };
        delete updated.password;
        return updated;
      });

      setUsers(nextUsers);
      persistUsers(nextUsers);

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

  const publicUsers = users.map(({ password, passwordHash, passwordSalt, ...rest }) =>
    migrateUserRecord(rest)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        users: publicUsers,
        usersReady,
        login,
        logout,
        activityLog,
        logActivity,
        updateAccountCredentials
      }}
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

export { ROLES };
