/**
 * Default accounts — passwords can be updated by owner in Settings (stored in localStorage)
 */
export const MOCK_USERS = [
  {
    id: 'USR-001',
    username: 'owner1',
    password: 'owner123',
    role: 'owner',
    name: 'Station Owner'
  },
  {
    id: 'USR-002',
    username: 'staff1',
    password: 'staff123',
    role: 'staff',
    name: 'Maria Reyes'
  },
  {
    id: 'USR-003',
    username: 'staff2',
    password: 'staff123',
    role: 'staff',
    name: 'Juan Dela Cruz'
  },
  {
    id: 'USR-004',
    username: 'staff3',
    password: 'staff123',
    role: 'staff',
    name: 'Ana Santos'
  }
];

export function getInitialUsers() {
  const saved = localStorage.getItem('wrsoms_users');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      /* fall through */
    }
  }
  return structuredClone(MOCK_USERS);
}
