export type AdminTab =
  | 'admin-dashboard'
  | 'admin-users'
  | 'admin-accounts'
  | 'admin-transactions'
  | 'admin-cards'
  | 'admin-analytics'
  | 'admin-security'
  | 'admin-settings'
  | 'admin-support'
  | 'admin-roles'
  | 'admin-audit';

export type AdminUserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER' | 'AUDITOR';
export type AdminUserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export interface AdminUserRecord {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  verified: boolean;
  isBackendSeeded?: boolean;
  lastLoginAt: string;
  createdAt: string;
}

export type AccountCategory = 'CHECKING' | 'SAVINGS' | 'TREASURY';
export type AccountStatus = 'ACTIVE' | 'FROZEN' | 'PENDING_KYC';

export interface AdminAccountRecord {
  accountId: string;
  iban: string;
  ownerUsername: string;
  ownerName: string;
  type: AccountCategory;
  balanceMinor: number;
  currency: string;
  status: AccountStatus;
  verified: boolean;
  lastActivityAt: string;
  isBackendSeeded?: boolean;
}

export interface MicroserviceHealthItem {
  id: 'auth-service' | 'transaction-service' | 'notification-service' | 'gateway';
  labelFr: string;
  labelEn: string;
  endpoint: string;
  status: 'UP' | 'DEGRADED' | 'OFFLINE';
  latencyMs: number | null;
  detail: string;
  checkedAt: string;
}

export type RbacModuleKey =
  | 'dashboard'
  | 'users'
  | 'accounts'
  | 'transactions'
  | 'cards'
  | 'analytics'
  | 'security'
  | 'roles'
  | 'settings'
  | 'audit'
  | 'support';

export interface PermissionSet {
  read: boolean;
  write: boolean;
  approve: boolean;
  export: boolean;
}

export type RoleMatrix = Record<AdminUserRole, Record<RbacModuleKey, PermissionSet>>;

export interface AdminModificationEntry {
  id: string;
  actor: string;
  summaryFr: string;
  summaryEn: string;
  timestamp: string;
  status: 'APPLIED' | 'LOCAL_ONLY';
}

export interface AdminPlatformSettings {
  platformName: string;
  version: string;
  environment: string;
  lastUpdatedAt: string;
  maintenanceMode: boolean;
  detailedLogging: boolean;
  sessionTimeoutMinutes: number;
  defaultTheme: 'light' | 'dark' | 'auto';
  defaultLang: 'fr' | 'en';
  timezone: string;
  apiEnabled: boolean;
  maskedApiKey: string;
  backupFrequency: 'HOURLY' | 'DAILY' | 'WEEKLY';
  webhookAlertsEnabled: boolean;
}

export interface SecurityPolicyRule {
  id: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  enabled: boolean;
  enforcedBy: string;
}
