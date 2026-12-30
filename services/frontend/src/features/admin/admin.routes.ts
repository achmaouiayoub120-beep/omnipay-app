import { AdminTab } from './admin.types';

export const ADMIN_ROUTE_BY_TAB: Record<AdminTab, string> = {
  'admin-dashboard': '/admin/dashboard',
  'admin-users': '/admin/users',
  'admin-accounts': '/admin/accounts',
  'admin-transactions': '/admin/transactions',
  'admin-cards': '/admin/cards',
  'admin-analytics': '/admin/analytics',
  'admin-security': '/admin/security',
  'admin-settings': '/admin/settings',
  'admin-support': '/admin/support',
  'admin-roles': '/admin/roles',
  'admin-audit': '/admin/audit',
};

const TAB_BY_PATH = Object.entries(ADMIN_ROUTE_BY_TAB).reduce<Record<string, AdminTab>>(
  (acc, [tab, path]) => {
    acc[path] = tab as AdminTab;
    return acc;
  },
  {}
);

export function resolveAdminTabFromPath(pathname?: string): AdminTab {
  if (typeof window === 'undefined' && !pathname) return 'admin-dashboard';
  const raw = (pathname ?? window.location.pathname).replace(/\/+$/, '');
  return TAB_BY_PATH[raw] ?? 'admin-dashboard';
}

export function syncAdminBrowserPath(tab: AdminTab): void {
  if (typeof window === 'undefined' || !window.history?.pushState) return;
  const targetPath = ADMIN_ROUTE_BY_TAB[tab];
  if (window.location.pathname !== targetPath) {
    try {
      window.history.pushState({ adminTab: tab }, '', targetPath);
    } catch {
      // Safe fallback under restricted sandbox origins
    }
  }
}
