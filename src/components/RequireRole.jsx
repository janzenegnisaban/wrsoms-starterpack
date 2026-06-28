import { useAuth } from '../context/AuthContext';
import { isAdminRole } from '../config/roles';

function hasAllowedRole(userRole, allowedRoles) {
  if (!userRole || !allowedRoles?.length) return false;
  if (allowedRoles.includes('admin') && isAdminRole(userRole)) return true;
  return allowedRoles.includes(userRole);
}

export default function RequireRole({ roles, children, fallback = null }) {
  const { user } = useAuth();
  if (!hasAllowedRole(user?.role, roles)) {
    return fallback;
  }
  return children;
}
