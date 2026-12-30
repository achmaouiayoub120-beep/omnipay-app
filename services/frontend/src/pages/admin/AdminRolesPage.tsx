import { Key, ShieldCheck, CheckCircle, Prohibit, Info, ClockCounterClockwise } from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useAdminStore } from '@/features/admin/admin.store';
import { AdminTab, AdminUserRole, PermissionSet, RbacModuleKey } from '@/features/admin/admin.types';
import { toast } from '@/shared/ui/toast/toast.store';
import shieldPodiumImg from '@/assets/admin/admin-shield-podium.jpg';

export interface AdminRolesPageProps {
  onNavigate: (tab: AdminTab) => void;
}

const MODULES: { key: RbacModuleKey; fr: string; en: string }[] = [
  { key: 'dashboard', fr: 'Dashboard Admin', en: 'Admin Dashboard' },
  { key: 'users', fr: 'Utilisateurs', en: 'Users' },
  { key: 'accounts', fr: 'Comptes', en: 'Accounts' },
  { key: 'transactions', fr: 'Transactions', en: 'Transactions' },
  { key: 'cards', fr: 'Cartes', en: 'Cards' },
  { key: 'analytics', fr: 'Analyses', en: 'Analytics' },
  { key: 'security', fr: 'Sécurité', en: 'Security' },
  { key: 'roles', fr: 'Rôles & RBAC', en: 'Roles & RBAC' },
  { key: 'settings', fr: 'Paramètres', en: 'Settings' },
  { key: 'audit', fr: 'Logs & Audit', en: 'Logs & Audit' },
  { key: 'support', fr: 'Support', en: 'Support' },
];

const ROLES: AdminUserRole[] = ['SUPER_ADMIN', 'ADMIN', 'USER', 'AUDITOR'];
const PERM_KEYS: (keyof PermissionSet)[] = ['read', 'write', 'approve', 'export'];

export function AdminRolesPage({ onNavigate }: AdminRolesPageProps) {
  const { t } = useI18n();
  const { roleMatrix, roleHistory, users, togglePermission } = useAdminStore();

  return (
    <div className="space-y-6">
      {/* 1. HEADER WITH 3D SHIELD */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 p-6 sm:p-7 shadow-elevation-2">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="caption-5 text-platinum-400">
              <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Rôles & RBAC', 'Roles & RBAC')}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <Key className="h-5 w-5" weight="fill" />
              </span>
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('RBAC & Matrice des Permissions', 'RBAC & Permission Matrix')}
                </h1>
                <p className="caption-3 text-platinum-300">
                  {t('Gouvernance des rôles USER, ADMIN, AUDITOR & SUPER_ADMIN alignée sur Spring Security.', 'Governance across USER, ADMIN, AUDITOR & SUPER_ADMIN aligned with Spring Security.')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <img src={shieldPodiumImg} alt="RBAC Security Shield" className="h-28 w-auto rounded-2xl object-cover border border-[#C5A15A]/35" />
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 border border-emerald-500/35 text-right caption-5">
              <div className="font-semibold text-emerald-500">● Spring Security Guard</div>
              <div className="text-platinum-300 mt-0.5">ROLE_USER · ROLE_ADMIN · ROLE_AUDITOR</div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 py-2.5 rounded-2xl border border-[#C5A15A]/30 bg-obsidian-900/90 flex items-center gap-2 caption-5 text-platinum-300">
        <Info className="h-4 w-4 text-gold-400 shrink-0" />
        <span>
          {t(
            'Sécurité serveur : les autorisations réelles sont appliquées côté Java via @RestController & SecurityConfig. La matrice interactive ci-dessous prévisualise l’attribution granulaire (persistance serveur via PUT /api/admin/roles à raccorder).',
            'Server enforcement: actual authorities are enforced by Spring Security. This interactive matrix manages console policy previews (requires PUT /api/admin/roles for backend persistence).'
          )}
        </span>
      </div>

      {/* 2. ROLE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {ROLES.map((role) => {
          const count = users.filter((u) => u.role === role).length;
          return (
            <Card key={role} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold caption-4 text-gold-400">{role}</span>
                <span className="px-2 py-0.5 rounded-full bg-gold-400/15 caption-5 font-semibold text-platinum-50">
                  {count} {t('comptes', 'users')}
                </span>
              </div>
              <p className="caption-5 text-platinum-400">
                {role === 'SUPER_ADMIN'
                  ? t('Contrôle intégral IAM, infrastructure & canary.', 'Full IAM, infrastructure, and canary authority.')
                  : role === 'ADMIN'
                  ? t('Gestion comptes, transactions, cartes & supervision.', 'Accounts, transactions, cards, and monitoring.')
                  : role === 'AUDITOR'
                  ? t('Lecture seule stricte et export audit eBPF/Vault.', 'Strict read-only compliance and eBPF/Vault audit.')
                  : t('Espace privé client, virements SCA & cartes.', 'Private banking space, SCA transfers & cards.')}
              </p>
            </Card>
          );
        })}
      </div>

      {/* 3. INTERACTIVE PERMISSION MATRIX + MODIFICATION HISTORY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="title-4 font-semibold text-platinum-50">
              {t('Matrice Interactive par Module', 'Interactive Module Permission Matrix')}
            </h2>
            <span className="caption-5 text-platinum-400">R = Read · W = Write · A = Approve · E = Export</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-obsidian-700/60 caption-5 text-platinum-400">
                  <th className="py-2 pr-3">{t('Module', 'Module')}</th>
                  {ROLES.map((role) => (
                    <th key={role} className="py-2 px-2 text-center font-mono text-[11px]">{role}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-700/40 caption-5">
                {MODULES.map((mod) => (
                  <tr key={mod.key} className="hover:bg-obsidian-950/40">
                    <td className="py-2.5 pr-3 font-medium text-platinum-50">{t(mod.fr, mod.en)}</td>
                    {ROLES.map((role) => {
                      const perm = roleMatrix[role][mod.key];
                      const protectedSuperAdmin = role === 'SUPER_ADMIN';
                      return (
                        <td key={role} className="py-2 px-2">
                          <div className="flex items-center justify-center gap-1">
                            {PERM_KEYS.map((pk) => {
                              const enabled = perm[pk];
                              const letter = pk[0].toUpperCase();
                              return (
                                <button
                                  key={pk}
                                  type="button"
                                  disabled={protectedSuperAdmin}
                                  onClick={() => {
                                    togglePermission(role, mod.key, pk, 'Administrateur');
                                    toast.info(`${role} · ${mod.key}.${pk}`, enabled ? t('Restreint', 'Revoked') : t('Autorisé', 'Granted'));
                                  }}
                                  title={`${role} · ${t(mod.fr, mod.en)} · ${pk}`}
                                  className={`h-6 w-6 rounded-md font-mono text-[10px] font-bold flex items-center justify-center transition-colors ${
                                    protectedSuperAdmin ? 'cursor-not-allowed opacity-85' : 'cursor-pointer'
                                  } ${
                                    enabled
                                      ? 'bg-emerald-500/18 text-emerald-500 border border-emerald-500/35'
                                      : 'bg-obsidian-950/70 text-platinum-500 border border-obsidian-700/60'
                                  }`}
                                >
                                  {letter}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50 flex items-center gap-2">
              <ClockCounterClockwise className="h-4 w-4 text-gold-400" />
              <span>{t('Historique RBAC', 'RBAC Audit Trail')}</span>
            </h3>
            <ShieldCheck className="h-4 w-4 text-emerald-500" weight="fill" />
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto">
            {roleHistory.map((h) => (
              <div key={h.id} className="p-2.5 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 caption-5 space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-platinum-50">{h.actor}</strong>
                  <span className="text-[10px] text-platinum-400">
                    {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-platinum-300">{t(h.summaryFr, h.summaryEn)}</p>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-crimson-500/10 border border-crimson-500/25 caption-5 text-platinum-300 flex items-start gap-2">
            <Prohibit className="h-4 w-4 text-crimson-500 shrink-0 mt-0.5" />
            <span>
              {t('ROLE_AUDITOR reste bloqué sur POST /api/transactions/** au niveau Spring SecurityConfig.', 'ROLE_AUDITOR remains blocked on POST /api/transactions/** inside Spring SecurityConfig.')}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 caption-5 text-platinum-300 flex items-start gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              {t('SUPER_ADMIN verrouillé contre toute auto-révocation accidentelle.', 'SUPER_ADMIN locked against accidental self-lockout.')}
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
