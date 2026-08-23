import { ROLES } from './roles';

/** Role-based navigation — matches WRSOMS menu spec */
export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', roles: [ROLES.ADMIN, ROLES.STAFF] },
  { id: 'customers', label: 'Customers', icon: 'users', roles: [ROLES.ADMIN, ROLES.STAFF] },
  { id: 'orders', label: 'Orders', icon: 'cart', roles: [ROLES.STAFF] },
  { id: 'pos', label: 'Sales', icon: 'pos', roles: [ROLES.ADMIN, ROLES.STAFF] },
  { id: 'payments', label: 'Payments', icon: 'pay', roles: [ROLES.ADMIN] },
  { id: 'reports', label: 'Reports', icon: 'chart', roles: [ROLES.ADMIN] },
  { id: 'pricing', label: 'Pricing', icon: 'tag', roles: [ROLES.ADMIN] },
  { id: 'settings', label: 'Settings', icon: 'settings', roles: [ROLES.ADMIN] }
];

export function getNavItemsForRole(role) {
  const normalized = role === 'owner' ? ROLES.ADMIN : role;
  return NAV_ITEMS.filter((item) => item.roles.includes(normalized));
}

export function isPageAllowed(role, pageId) {
  return getNavItemsForRole(role).some((item) => item.id === pageId);
}

export function getDefaultPageForRole(role) {
  return getNavItemsForRole(role)[0]?.id ?? 'dashboard';
}
