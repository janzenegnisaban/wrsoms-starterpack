/** Role-based navigation — matches WRSOMS menu spec */
export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', roles: ['owner', 'staff'] },
  { id: 'customers', label: 'Customers', icon: 'users', roles: ['owner', 'staff'] },
  { id: 'orders', label: 'Orders', icon: 'cart', roles: ['staff'] },
  { id: 'pos', label: 'Sales', icon: 'pos', roles: ['owner', 'staff'] },
  { id: 'payments', label: 'Payments', icon: 'pay', roles: ['owner'] },
  { id: 'reports', label: 'Reports', icon: 'chart', roles: ['owner'] },
  { id: 'settings', label: 'Settings', icon: 'settings', roles: ['owner'] }
];

export function getNavItemsForRole(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function isPageAllowed(role, pageId) {
  return getNavItemsForRole(role).some((item) => item.id === pageId);
}

export function getDefaultPageForRole(role) {
  return getNavItemsForRole(role)[0]?.id ?? 'dashboard';
}
