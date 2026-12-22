import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ADMIN_ROLES } from '../constants/roles';

const hasRoleAccess = (allowedRoles, currentRole) => {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  return allowedRoles.includes(currentRole);
};

const filterMenuItems = (items, currentRole) =>
  items.reduce((acc, item) => {
    if (item.children) {
      const children = filterMenuItems(item.children, currentRole);
      if (children.length > 0) {
        acc.push({ ...item, children });
      }
      return acc;
    }

    if (hasRoleAccess(item.roles, currentRole)) {
      acc.push(item);
    }
    return acc;
  }, []);

export default function useSidebarNavigation({ onClose } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { role: authRole, logout: authLogout } = useAuth();

  const activePath = location.pathname;

  const role = (authRole || 'user').toLowerCase();

  const menuItems = useMemo(() => {
    const items = [
      { label: 'Home', path: '/', iconKey: 'home' },
      { label: 'Dashboard', path: '/dashboard', iconKey: 'dashboard' },
      { label: 'Profile', path: '/profile', iconKey: 'profile' },
      {
        label: 'Member Management',
        iconKey: 'members',
        roles: ADMIN_ROLES,
        children: [
          { label: 'Kick Request', path: '/member-management/kick-request', iconKey: 'kickRequest', roles: ADMIN_ROLES },
          { label: 'Create Kick Request', path: '/member-management/kick-request/create', iconKey: 'createKickRequest', roles: ADMIN_ROLES },
          { label: 'Confirm Pelamar', path: '/member-management/confirm-pelamar', iconKey: 'confirmPelamar', roles: ADMIN_ROLES },
          { label: 'Member Settings', path: '/member-management/member-settings', iconKey: 'memberSettings', roles: ADMIN_ROLES },
        ],
      },
      { label: 'My Project', path: '/create-project', iconKey: 'project' },
      { label: 'Settings', path: '/settings', iconKey: 'settings', roles: ADMIN_ROLES },
    ];

    return filterMenuItems(items, role);
  }, [role]);

  const goTo = useCallback(
    (path) => {
      onClose?.();
      navigate(path);
    },
    [navigate, onClose]
  );

  const logout = useCallback(() => {
    authLogout();
    onClose?.();
    navigate('/login', { replace: true });
  }, [authLogout, navigate, onClose]);

  return {
    activePath,
    menuItems,
    goTo,
    logout,
  };
}
