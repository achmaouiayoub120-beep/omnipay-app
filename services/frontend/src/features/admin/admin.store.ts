import { create } from 'zustand';
import {
  AdminAccountRecord,
  AdminModificationEntry,
  AdminPlatformSettings,
  AdminUserRecord,
  AdminUserRole,
  AdminUserStatus,
  MicroserviceHealthItem,
  PermissionSet,
  RbacModuleKey,
  RoleMatrix,
  SecurityPolicyRule,
} from './admin.types';
import { fetchPlatformHealthSnapshots } from './admin.api';
import { INTERNAL_ACCOUNTS } from '@/shared/lib/iban';

const SEED_USERS: AdminUserRecord[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    username: 'admin',
    fullName: 'Administrateur OmniPay',
    email: 'admin@omnipay.ma',
    phone: '+212 6 61 00 00 01',
    role: 'SUPER_ADMIN',
    status: 'ACTIVE',
    verified: true,
    isBackendSeeded: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    createdAt: '2025-09-01T08:00:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    username: 'alice',
    fullName: 'Alice Dupont',
    email: 'alice@omnipay.ma',
    phone: '+212 6 62 11 22 33',
    role: 'USER',
    status: 'ACTIVE',
    verified: true,
    isBackendSeeded: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
    createdAt: '2025-10-12T09:30:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    username: 'bob',
    fullName: 'Bob Martin',
    email: 'bob@omnipay.ma',
    phone: '+212 6 63 44 55 66',
    role: 'ADMIN',
    status: 'ACTIVE',
    verified: true,
    isBackendSeeded: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    createdAt: '2025-10-18T11:15:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    username: 'auditor',
    fullName: 'Youssef Benali',
    email: 'youssef@omnipay.ma',
    phone: '+212 6 64 77 88 99',
    role: 'AUDITOR',
    status: 'ACTIVE',
    verified: true,
    isBackendSeeded: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 60 * 19).toISOString(),
    createdAt: '2025-11-02T14:20:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    username: 'user',
    fullName: 'Sarah El Mansouri',
    email: 'sarah@omnipay.ma',
    phone: '+212 6 65 90 12 34',
    role: 'USER',
    status: 'ACTIVE',
    verified: true,
    isBackendSeeded: true,
    lastLoginAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    createdAt: '2025-11-10T10:05:00Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    username: 'fatima.aitmouden',
    fullName: 'Fatima Zahra Ait Mouden',
    email: 'fatima@omnipay.ma',
    phone: '+212 6 68 31 45 80',
    role: 'USER',
    status: 'PENDING',
    verified: false,
    isBackendSeeded: false,
    lastLoginAt: '2025-11-24T09:12:00Z',
    createdAt: '2025-11-24T09:10:00Z',
  },
];

const SEED_ACCOUNTS: AdminAccountRecord[] = [
  {
    accountId: 'ACC-ADMIN-004',
    iban: INTERNAL_ACCOUNTS['ACC-ADMIN-004'].iban,
    ownerUsername: 'admin',
    ownerName: 'Administrateur OmniPay',
    type: 'TREASURY',
    balanceMinor: 5000000,
    currency: 'USD',
    status: 'ACTIVE',
    verified: true,
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    isBackendSeeded: true,
  },
  {
    accountId: 'ACC-USER-003',
    iban: INTERNAL_ACCOUNTS['ACC-USER-003'].iban,
    ownerUsername: 'user',
    ownerName: 'Sarah El Mansouri',
    type: 'CHECKING',
    balanceMinor: 1425000,
    currency: 'USD',
    status: 'ACTIVE',
    verified: true,
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isBackendSeeded: true,
  },
  {
    accountId: 'ACC-ALICE-001',
    iban: INTERNAL_ACCOUNTS['ACC-ALICE-001'].iban,
    ownerUsername: 'alice',
    ownerName: 'Alice Dupont',
    type: 'CHECKING',
    balanceMinor: 100000,
    currency: 'USD',
    status: 'ACTIVE',
    verified: true,
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    isBackendSeeded: true,
  },
  {
    accountId: 'ACC-BOB-002',
    iban: INTERNAL_ACCOUNTS['ACC-BOB-002'].iban,
    ownerUsername: 'bob',
    ownerName: 'Bob Martin',
    type: 'SAVINGS',
    balanceMinor: 50000,
    currency: 'USD',
    status: 'ACTIVE',
    verified: true,
    lastActivityAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    isBackendSeeded: true,
  },
  {
    accountId: 'ACC-FATIMA-006',
    iban: 'FR76 1027 8000 0200 0000 0006 88',
    ownerUsername: 'fatima.aitmouden',
    ownerName: 'Fatima Zahra Ait Mouden',
    type: 'SAVINGS',
    balanceMinor: 325000,
    currency: 'USD',
    status: 'PENDING_KYC',
    verified: false,
    lastActivityAt: '2025-11-24T09:15:00Z',
    isBackendSeeded: false,
  },
];

const FULL_PERMS: PermissionSet = { read: true, write: true, approve: true, export: true };
const READ_EXPORT_PERMS: PermissionSet = { read: true, write: false, approve: false, export: true };
const USER_SELF_PERMS: PermissionSet = { read: true, write: true, approve: false, export: true };
const NO_PERMS: PermissionSet = { read: false, write: false, approve: false, export: false };

const INITIAL_ROLE_MATRIX: RoleMatrix = {
  SUPER_ADMIN: {
    dashboard: FULL_PERMS,
    users: FULL_PERMS,
    accounts: FULL_PERMS,
    transactions: FULL_PERMS,
    cards: FULL_PERMS,
    analytics: FULL_PERMS,
    security: FULL_PERMS,
    roles: FULL_PERMS,
    settings: FULL_PERMS,
    audit: READ_EXPORT_PERMS,
    support: FULL_PERMS,
  },
  ADMIN: {
    dashboard: FULL_PERMS,
    users: { read: true, write: true, approve: true, export: true },
    accounts: FULL_PERMS,
    transactions: FULL_PERMS,
    cards: FULL_PERMS,
    analytics: FULL_PERMS,
    security: { read: true, write: true, approve: false, export: true },
    roles: { read: true, write: false, approve: false, export: false },
    settings: { read: true, write: true, approve: false, export: false },
    audit: READ_EXPORT_PERMS,
    support: FULL_PERMS,
  },
  USER: {
    dashboard: READ_EXPORT_PERMS,
    users: NO_PERMS,
    accounts: USER_SELF_PERMS,
    transactions: USER_SELF_PERMS,
    cards: USER_SELF_PERMS,
    analytics: READ_EXPORT_PERMS,
    security: { read: true, write: true, approve: false, export: false },
    roles: NO_PERMS,
    settings: { read: true, write: true, approve: false, export: false },
    audit: { read: true, write: false, approve: false, export: false },
    support: USER_SELF_PERMS,
  },
  AUDITOR: {
    dashboard: READ_EXPORT_PERMS,
    users: { read: true, write: false, approve: false, export: true },
    accounts: READ_EXPORT_PERMS,
    transactions: READ_EXPORT_PERMS,
    cards: { read: true, write: false, approve: false, export: false },
    analytics: READ_EXPORT_PERMS,
    security: READ_EXPORT_PERMS,
    roles: { read: true, write: false, approve: false, export: false },
    settings: { read: true, write: false, approve: false, export: false },
    audit: READ_EXPORT_PERMS,
    support: { read: true, write: false, approve: false, export: false },
  },
};

const INITIAL_POLICIES: SecurityPolicyRule[] = [
  {
    id: 'pol-ram-jwt',
    titleFr: 'Jetons JWT HS256 en mémoire vive uniquement',
    titleEn: 'RAM-only HS256 JWT tokens (Zero localStorage)',
    descriptionFr: 'Les jetons d’accès ne sont jamais écrits dans localStorage ni sessionStorage.',
    descriptionEn: 'Access tokens are never written to localStorage or sessionStorage.',
    enabled: true,
    enforcedBy: 'auth.store + Spring SecurityConfig',
  },
  {
    id: 'pol-sca-mfa',
    titleFr: 'Authentification Forte SCA / Telegram OTP obligatoire',
    titleEn: 'Mandatory SCA / Telegram 6-digit MFA',
    descriptionFr: 'Validation à 6 chiffres requise à la connexion et avant tout virement.',
    descriptionEn: '6-digit verification challenge required at login and per transfer.',
    enabled: true,
    enforcedBy: 'notification-service /api/notifications/sca/*',
  },
  {
    id: 'pol-idempotency',
    titleFr: 'Protection anti double-débit (X-Idempotency-Key SHA-256)',
    titleEn: 'Anti double-debit protection (SHA-256 Idempotency)',
    descriptionFr: 'Chaque ordre de virement porte une clé d’idempotence vérifiée en base SQL.',
    descriptionEn: 'Every transfer request carries a SQL-verified idempotency key.',
    enabled: true,
    enforcedBy: 'transaction-service IdempotencyService',
  },
  {
    id: 'pol-rate-limit',
    titleFr: 'Limitation anti brute-force (/api/auth/login & Nginx 10r/s)',
    titleEn: 'Brute-force rate limiting (/api/auth/login & Nginx 10r/s)',
    descriptionFr: 'Blocage progressif par adresse IP lors de tentatives répétées.',
    descriptionEn: 'Progressive IP throttling on repeated authentication attempts.',
    enabled: true,
    enforcedBy: 'AuthRateLimiter + nginx.conf limit_req',
  },
];

interface AdminState {
  users: AdminUserRecord[];
  accounts: AdminAccountRecord[];
  healthSnapshots: MicroserviceHealthItem[];
  healthChecking: boolean;
  roleMatrix: RoleMatrix;
  roleHistory: AdminModificationEntry[];
  settings: AdminPlatformSettings;
  settingsHistory: AdminModificationEntry[];
  policies: SecurityPolicyRule[];

  refreshHealth: () => Promise<void>;
  createUser: (input: Omit<AdminUserRecord, 'id' | 'createdAt' | 'lastLoginAt'>) => AdminUserRecord;
  updateUserRole: (userId: string, role: AdminUserRole, actor: string) => void;
  toggleUserStatus: (userId: string, status: AdminUserStatus) => void;
  verifyUser: (userId: string) => void;

  toggleAccountStatus: (accountId: string) => void;
  verifyAccount: (accountId: string) => void;

  togglePermission: (role: AdminUserRole, module: RbacModuleKey, key: keyof PermissionSet, actor: string) => void;
  updateSettings: (patch: Partial<AdminPlatformSettings>, actor: string, summaryFr: string, summaryEn: string) => void;
  togglePolicy: (policyId: string) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  users: SEED_USERS,
  accounts: SEED_ACCOUNTS,
  healthSnapshots: [
    {
      id: 'auth-service',
      labelFr: 'Base & Auth Service',
      labelEn: 'Identity & Auth Service',
      endpoint: '/api/auth/health',
      status: 'OFFLINE',
      latencyMs: null,
      detail: 'En attente de sonde...',
      checkedAt: new Date().toISOString(),
    },
    {
      id: 'transaction-service',
      labelFr: 'API Banque & Virements',
      labelEn: 'Banking & Ledger API',
      endpoint: '/api/transactions/health',
      status: 'OFFLINE',
      latencyMs: null,
      detail: 'En attente de sonde...',
      checkedAt: new Date().toISOString(),
    },
    {
      id: 'notification-service',
      labelFr: 'Passerelle Telegram & SCA',
      labelEn: 'Telegram & SCA Gateway',
      endpoint: '/api/notifications/health',
      status: 'OFFLINE',
      latencyMs: null,
      detail: 'En attente de sonde...',
      checkedAt: new Date().toISOString(),
    },
    {
      id: 'gateway',
      labelFr: 'Passerelle Edge & CSP',
      labelEn: 'Edge Gateway & CSP',
      endpoint: '/health',
      status: 'OFFLINE',
      latencyMs: null,
      detail: 'En attente de sonde...',
      checkedAt: new Date().toISOString(),
    },
  ],
  healthChecking: false,
  roleMatrix: INITIAL_ROLE_MATRIX,
  roleHistory: [
    {
      id: 'rh-1',
      actor: 'Administrateur',
      summaryFr: 'Règle RBAC ROLE_AUDITOR vérifiée : lecture seule sans écriture virement',
      summaryEn: 'Verified ROLE_AUDITOR RBAC policy: read-only without transfer execution',
      timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      status: 'APPLIED',
    },
  ],
  settings: {
    platformName: 'OmniPay',
    version: 'v2.5.0',
    environment: 'Production',
    lastUpdatedAt: new Date().toISOString(),
    maintenanceMode: false,
    detailedLogging: true,
    sessionTimeoutMinutes: 30,
    defaultTheme: 'light',
    defaultLang: 'fr',
    timezone: '(GMT+1) Casablanca',
    apiEnabled: true,
    maskedApiKey: 'omni_live_••••_••••_9f2a',
    backupFrequency: 'DAILY',
    webhookAlertsEnabled: true,
  },
  settingsHistory: [
    {
      id: 'sh-1',
      actor: 'Administrateur',
      summaryFr: 'Paramètres de sécurité Zero-Trust vérifiés (CSP & Timeout 30m)',
      summaryEn: 'Verified Zero-Trust security settings (CSP & 30m timeout)',
      timestamp: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
      status: 'LOCAL_ONLY',
    },
    {
      id: 'sh-2',
      actor: 'Alice Dupont',
      summaryFr: 'A mis à jour la passerelle de notification Telegram',
      summaryEn: 'Updated Telegram notification gateway config',
      timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      status: 'APPLIED',
    },
    {
      id: 'sh-3',
      actor: 'Bob Martin',
      summaryFr: 'A configuré le thème ivoire champagne par défaut',
      summaryEn: 'Set default ivory champagne theme',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      status: 'LOCAL_ONLY',
    },
  ],
  policies: INITIAL_POLICIES,

  refreshHealth: async () => {
    set({ healthChecking: true });
    const snapshots = await fetchPlatformHealthSnapshots();
    set({ healthSnapshots: snapshots, healthChecking: false });
  },

  createUser: (input) => {
    const created: AdminUserRecord = {
      ...input,
      id: `usr-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      isBackendSeeded: false,
    };
    set((s) => ({ users: [created, ...s.users] }));
    return created;
  },

  updateUserRole: (userId, role, actor) =>
    set((s) => ({
      users: s.users.map((u) => (u.id === userId ? { ...u, role } : u)),
      roleHistory: [
        {
          id: `rh-${Date.now()}`,
          actor,
          summaryFr: `Rôle attribué : ${role} (console locale — synchronisation /api/admin/users requise côté serveur)`,
          summaryEn: `Role assigned: ${role} (local console — server /api/admin/users sync required)`,
          timestamp: new Date().toISOString(),
          status: 'LOCAL_ONLY',
        },
        ...s.roleHistory,
      ],
    })),

  toggleUserStatus: (userId, status) =>
    set((s) => ({
      users: s.users.map((u) => (u.id === userId ? { ...u, status } : u)),
    })),

  verifyUser: (userId) =>
    set((s) => ({
      users: s.users.map((u) =>
        u.id === userId ? { ...u, verified: true, status: 'ACTIVE' } : u
      ),
    })),

  toggleAccountStatus: (accountId) =>
    set((s) => ({
      accounts: s.accounts.map((a) =>
        a.accountId === accountId
          ? { ...a, status: a.status === 'FROZEN' ? 'ACTIVE' : 'FROZEN' }
          : a
      ),
    })),

  verifyAccount: (accountId) =>
    set((s) => ({
      accounts: s.accounts.map((a) =>
        a.accountId === accountId ? { ...a, verified: true, status: 'ACTIVE' } : a
      ),
    })),

  togglePermission: (role, module, key, actor) =>
    set((s) => {
      const nextVal = !s.roleMatrix[role][module][key];
      return {
        roleMatrix: {
          ...s.roleMatrix,
          [role]: {
            ...s.roleMatrix[role],
            [module]: {
              ...s.roleMatrix[role][module],
              [key]: nextVal,
            },
          },
        },
        roleHistory: [
          {
            id: `rh-${Date.now()}`,
            actor,
            summaryFr: `${role}.${module}.${key} → ${nextVal ? 'Autorisé' : 'Restreint'} (aperçu console)`,
            summaryEn: `${role}.${module}.${key} → ${nextVal ? 'Allowed' : 'Restricted'} (console preview)`,
            timestamp: new Date().toISOString(),
            status: 'LOCAL_ONLY',
          },
          ...s.roleHistory,
        ],
      };
    }),

  updateSettings: (patch, actor, summaryFr, summaryEn) =>
    set((s) => ({
      settings: {
        ...s.settings,
        ...patch,
        lastUpdatedAt: new Date().toISOString(),
      },
      settingsHistory: [
        {
          id: `sh-${Date.now()}`,
          actor,
          summaryFr,
          summaryEn,
          timestamp: new Date().toISOString(),
          status: 'LOCAL_ONLY',
        },
        ...s.settingsHistory,
      ],
    })),

  togglePolicy: (policyId) =>
    set((s) => ({
      policies: s.policies.map((p) => (p.id === policyId ? { ...p, enabled: !p.enabled } : p)),
    })),
}));
