/**
 * Default accounts — passwords hashed on load; credentials updated by admin in Settings
 */
import { hashUserPasswordFields } from '../utils/passwordHash';
import { ROLES } from '../config/roles';

export const MOCK_USERS = [
  {
    id: 'USR-001',
    username: 'admin1',
    password: 'admin123',
    role: ROLES.ADMIN,
    name: 'Station Admin'
  },
  {
    id: 'USR-002',
    username: 'staff1',
    password: 'staff123',
    role: ROLES.STAFF,
    name: 'Maria Reyes'
  },
  {
    id: 'USR-003',
    username: 'staff2',
    password: 'staff123',
    role: ROLES.STAFF,
    name: 'Juan Dela Cruz'
  },
  {
    id: 'USR-004',
    username: 'staff3',
    password: 'staff123',
    role: ROLES.STAFF,
    name: 'Ana Santos'
  }
];

export function migrateUserRecord(user) {
  if (!user) return user;
  const next = { ...user };
  if (next.role === 'owner') {
    next.role = ROLES.ADMIN;
  }
  if (next.username === 'owner1') {
    next.username = 'admin1';
  }
  if (next.name === 'Station Owner') {
    next.name = 'Station Admin';
  }
  return next;
}

export function migrateUsers(users) {
  return users.map(migrateUserRecord);
}

export function migrateSession(session) {
  if (!session) return null;
  const next = { ...session };
  if (next.role === 'owner') {
    next.role = ROLES.ADMIN;
  }
  if (next.username === 'owner1') {
    next.username = 'admin1';
  }
  return next;
}

let usersBootstrapPromise = null;

async function bootstrapUsers(rawUsers) {
  const migrated = migrateUsers(rawUsers);
  const hashed = await Promise.all(
    migrated.map(async (user) => {
      if (user.passwordHash && user.passwordSalt) {
        const { password, ...rest } = user;
        return rest;
      }
      if (user.password) {
        return hashUserPasswordFields(user);
      }
      return user;
    })
  );
  localStorage.setItem('wrsoms_users', JSON.stringify(hashed));
  return hashed;
}

export function getInitialUsersSync() {
  const saved = localStorage.getItem('wrsoms_users');
  if (saved) {
    try {
      return migrateUsers(JSON.parse(saved));
    } catch {
      /* fall through */
    }
  }
  return migrateUsers(structuredClone(MOCK_USERS));
}

export async function ensureUsersReady() {
  if (!usersBootstrapPromise) {
    usersBootstrapPromise = (async () => {
      const saved = localStorage.getItem('wrsoms_users');
      let raw;
      if (saved) {
        try {
          raw = JSON.parse(saved);
        } catch {
          raw = structuredClone(MOCK_USERS);
        }
      } else {
        raw = structuredClone(MOCK_USERS);
      }

      const needsRoleMigration = raw.some((u) => u.role === 'owner' || u.username === 'owner1');
      const migrated = migrateUsers(raw);
      const needsHash = migrated.some((u) => u.password && !u.passwordHash);

      if (needsHash || needsRoleMigration) {
        return bootstrapUsers(migrated);
      }
      return migrated;
    })();
  }
  return usersBootstrapPromise;
}
