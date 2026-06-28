export const ROLES = {
  ADMIN: 'admin',
  STAFF: 'staff'
};

export function isAdminRole(role) {
  return role === ROLES.ADMIN || role === 'owner';
}

export function normalizeRole(role) {
  if (role === 'owner') return ROLES.ADMIN;
  return role;
}

export function roleLabel(role) {
  const normalized = normalizeRole(role);
  if (normalized === ROLES.ADMIN) return 'Admin';
  if (normalized === ROLES.STAFF) return 'Staff';
  return normalized ?? '—';
}
