import { useState, useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import {
  Users,
  UserPlus,
  DownloadSimple,
  MagnifyingGlass,
  Eye,
  PencilSimple,
  ShieldCheck,
  CalendarBlank,
  CheckCircle,
  Prohibit,
  Info,
} from '@phosphor-icons/react';
import {
  Card,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useAdminStore } from '@/features/admin/admin.store';
import { AdminTab, AdminUserRecord, AdminUserRole } from '@/features/admin/admin.types';
import { AdminKpiCard } from '@/features/admin/components/AdminKpiCard';
import { AdminPremiumBanner } from '@/features/admin/components/AdminPremiumBanner';
import { toast } from '@/shared/ui/toast/toast.store';
import usersTeamImg from '@/assets/admin/admin-users-team.jpg';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface AdminUsersPageProps {
  onNavigate: (tab: AdminTab) => void;
}

const ROLE_COLORS: Record<AdminUserRole, string> = {
  SUPER_ADMIN: '#94702D',
  ADMIN: '#C5A15A',
  USER: '#E5CFA0',
  AUDITOR: '#A78BFA',
};

export function AdminUsersPage({ onNavigate }: AdminUsersPageProps) {
  const { t } = useI18n();
  const { users, createUser, updateUserRole, toggleUserStatus, verifyUser } = useAdminStore();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | AdminUserRole>('ALL');
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [draftName, setDraftName] = useState('');
  const [draftUsername, setDraftUsername] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftRole, setDraftRole] = useState<AdminUserRole>('USER');

  const pageSize = 5;

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredUsers.slice((safePage - 1) * pageSize, safePage * pageSize);

  const activeCount = users.filter((u) => u.status === 'ACTIVE').length;
  const adminCount = users.filter((u) => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN').length;
  const pendingCount = users.filter((u) => !u.verified || u.status === 'PENDING').length;

  const roleChartData = [
    { role: 'SUPER_ADMIN' as AdminUserRole, label: 'Super Admins', count: users.filter((u) => u.role === 'SUPER_ADMIN').length },
    { role: 'ADMIN' as AdminUserRole, label: 'Admins', count: users.filter((u) => u.role === 'ADMIN').length },
    { role: 'USER' as AdminUserRole, label: t('Utilisateurs', 'Users'), count: users.filter((u) => u.role === 'USER').length },
    { role: 'AUDITOR' as AdminUserRole, label: t('Auditeurs', 'Auditors'), count: users.filter((u) => u.role === 'AUDITOR').length },
  ];

  const handleExportCsv = () => {
    const csv = [
      'id,username,fullName,email,role,status,verified',
      ...filteredUsers.map((u) => `${u.id},${u.username},"${u.fullName}",${u.email},${u.role},${u.status},${u.verified}`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnipay-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Export CSV généré', 'CSV export ready'), `${filteredUsers.length} ${t('comptes', 'accounts')}`);
  };

  const handleCreateUser = () => {
    if (!draftName.trim() || !draftEmail.trim() || !draftUsername.trim()) {
      toast.warning(t('Champs requis', 'Required fields'), t('Veuillez remplir nom, identifiant et email.', 'Please fill name, username and email.'));
      return;
    }
    const created = createUser({
      username: draftUsername.trim().toLowerCase(),
      fullName: draftName.trim(),
      email: draftEmail.trim().toLowerCase(),
      phone: draftPhone.trim() || '+212 6 00 00 00 00',
      role: draftRole,
      status: 'ACTIVE',
      verified: true,
    });
    setCreateOpen(false);
    setDraftName('');
    setDraftUsername('');
    setDraftEmail('');
    setDraftPhone('');
    toast.info(
      t('Profil ajouté en console', 'Profile added in console'),
      `${created.fullName} — ${t('Endpoint /api/admin/users requis pour persistance SQL.', '/api/admin/users backend endpoint needed for SQL persistence.')}`
    );
  };

  const roleBadge = (role: AdminUserRole) => {
    if (role === 'SUPER_ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-400/20 border border-[#C5A15A]/45 caption-5 font-semibold text-gold-400">
          Super Admin
        </span>
      );
    }
    if (role === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/35 caption-5 font-semibold text-sky-500">
          {t('Administrateur', 'Administrator')}
        </span>
      );
    }
    if (role === 'AUDITOR') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/35 caption-5 font-semibold text-purple-400">
          {t('Auditeur', 'Auditor')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold-400/10 border border-obsidian-700 caption-5 font-medium text-platinum-200">
        {t('Utilisateur', 'User')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. LUXURY HERO WITH GENERATED 3D USERS TEAM ARTWORK */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 p-6 sm:p-7 shadow-elevation-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 65% 45%, rgba(235, 215, 182, 0.45) 0%, rgba(197, 161, 90, 0.14) 55%, transparent 80%)',
          }}
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-5 space-y-2">
            <div className="caption-5 text-platinum-400">
              <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Utilisateurs', 'Users')}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <Users className="h-5 w-5" weight="fill" />
              </span>
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('Gestion des Utilisateurs', 'User Management')}
                </h1>
                <p className="caption-3 text-platinum-300">
                  {t('Gérez les utilisateurs, leurs rôles et leurs permissions.', 'Manage users, RBAC roles, and KYC verification status.')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <img
              src={usersTeamImg}
              alt={t('Équipe dirigeante OmniPay 3D', 'OmniPay 3D Executive Users')}
              className="h-32 sm:h-36 w-auto rounded-2xl object-cover border border-[#C5A15A]/35 shadow-elevation-2"
            />
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 border border-[#C5A15A]/30 caption-3 font-medium text-platinum-50 text-right">
              <div>{t('Une gestion intelligente,', 'Smart identity control,')}</div>
              <div className="text-gold-400 font-semibold">{t('une sécurité maximale.', 'maximum security.')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest Backend Gap Notice */}
      <div className="px-4 py-2.5 rounded-2xl border border-[#C5A15A]/30 bg-obsidian-900/90 flex items-center justify-between gap-3 caption-5 text-platinum-300">
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 text-gold-400 shrink-0" />
          <span>
            {t(
              'Annuaire synchronisé avec les comptes Flyway (admin, alice, bob, user, auditor). La création/édition serveur requiert GET/POST/PATCH /api/admin/users dans auth-service.',
              'Directory aligned with Flyway seeded users. Server-side edits require GET/POST/PATCH /api/admin/users in auth-service.'
            )}
          </span>
        </span>
        <button
          type="button"
          onClick={() => onNavigate('admin-roles')}
          className="text-gold-400 font-semibold hover:underline shrink-0 cursor-pointer"
        >
          {t('Matrice RBAC →', 'RBAC Matrix →')}
        </button>
      </div>

      {/* 2. FOUR SPARKLINE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label={t('Total Utilisateurs', 'Total Users')}
          value={String(users.length)}
          trend={`↑ ${users.filter((u) => u.isBackendSeeded).length} Flyway DB`}
          tone="gold"
          icon={<Users className="h-5 w-5" weight="fill" />}
          sparkData={[3, 4, 4, 5, users.length]}
        />
        <AdminKpiCard
          label={t('Utilisateurs Actifs', 'Active Users')}
          value={String(activeCount)}
          trend={`↑ ${Math.round((activeCount / Math.max(1, users.length)) * 100)}%`}
          tone="emerald"
          icon={<CheckCircle className="h-5 w-5" weight="fill" />}
          sparkData={[2, 3, 4, 5, activeCount]}
        />
        <AdminKpiCard
          label={t('KYC En attente', 'Pending KYC')}
          value={String(pendingCount)}
          trend={pendingCount === 0 ? t('Tout vérifié', 'All verified') : t('Action requise', 'Action needed')}
          tone="gold"
          icon={<CalendarBlank className="h-5 w-5" weight="fill" />}
          sparkData={[2, 2, 1, 1, pendingCount]}
        />
        <AdminKpiCard
          label={t('Administrateurs', 'Admins')}
          value={String(adminCount)}
          trend="Zero-Trust RBAC"
          tone="emerald"
          icon={<ShieldCheck className="h-5 w-5" weight="fill" />}
          sparkData={[1, 1, 2, 2, adminCount]}
        />
      </div>

      {/* 3. MAIN DIRECTORY TABLE (8/12) + ROLE DISTRIBUTION & RECENT ACTIVITY (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-5 space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full champagne-button-surface caption-4 font-semibold shadow-sm cursor-pointer"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>{t('Ajouter un utilisateur', 'Add user')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-obsidian-700/70 bg-obsidian-950/60 caption-4 text-platinum-200 hover:border-gold-400/50 cursor-pointer"
                >
                  <DownloadSimple className="h-4 w-4 text-gold-400" />
                  <span>{t('Exporter', 'Export')}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value as 'ALL' | AdminUserRole);
                    setPage(1);
                  }}
                  aria-label={t('Filtrer par rôle', 'Filter by role')}
                  className="h-9 px-3 rounded-full border border-obsidian-700/70 bg-obsidian-950/70 caption-4 text-platinum-100"
                >
                  <option value="ALL">{t('Tous rôles', 'All roles')}</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                  <option value="ADMIN">{t('Administrateur', 'Admin')}</option>
                  <option value="USER">{t('Utilisateur', 'User')}</option>
                  <option value="AUDITOR">{t('Auditeur', 'Auditor')}</option>
                </select>

                <div className="relative flex items-center">
                  <MagnifyingGlass className="h-4 w-4 text-platinum-400 absolute left-3" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder={t('Rechercher un utilisateur...', 'Search user...')}
                    className="h-9 pl-9 pr-3 rounded-full border border-obsidian-700/70 bg-obsidian-950/70 caption-4 text-platinum-50 placeholder-platinum-500 w-44 sm:w-52"
                  />
                </div>
              </div>
            </div>

            {/* Directory Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-obsidian-700/60 caption-5 text-platinum-400">
                    <th className="py-2.5 pr-3">{t('Utilisateur', 'User')}</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">{t('Rôle', 'Role')}</th>
                    <th className="py-2.5 px-3">{t('Statut', 'Status')}</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-obsidian-700/40 caption-4">
                  {paginated.map((u) => (
                    <tr key={u.id} className="hover:bg-obsidian-950/40 transition-colors">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <span className="h-8 w-8 rounded-full bg-gold-400/20 border border-[#C5A15A]/45 text-gold-400 font-bold text-xs flex items-center justify-center shrink-0">
                            {u.fullName.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-platinum-50 truncate">{u.fullName}</div>
                            <div className="text-[11px] text-platinum-400">@{u.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-platinum-300 font-mono text-xs">{u.email}</td>
                      <td className="py-3 px-3">{roleBadge(u.role)}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 font-medium ${
                            u.status === 'ACTIVE'
                              ? 'text-emerald-500'
                              : u.status === 'SUSPENDED'
                              ? 'text-crimson-500'
                              : 'text-amber-500'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.status === 'ACTIVE'
                                ? 'bg-emerald-500'
                                : u.status === 'SUSPENDED'
                                ? 'bg-crimson-500'
                                : 'bg-amber-500'
                            }`}
                          />
                          {u.status === 'ACTIVE'
                            ? t('Actif', 'Active')
                            : u.status === 'SUSPENDED'
                            ? t('Suspendu', 'Suspended')
                            : t('En attente', 'Pending')}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            title={t('Inspecter le profil', 'Inspect profile')}
                            className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center text-platinum-300 hover:border-gold-400 hover:text-gold-400 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            title={t('Modifier rôle & statut', 'Edit role & status')}
                            className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center text-platinum-300 hover:border-gold-400 hover:text-gold-400 cursor-pointer"
                          >
                            <PencilSimple className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (u.username === 'admin') {
                                toast.warning(t('Action protégée', 'Protected account'), t('Le Super Admin actif ne peut pas être suspendu.', 'Active Super Admin cannot be suspended.'));
                                return;
                              }
                              const next = u.status === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
                              toggleUserStatus(u.id, next);
                              toast.info(u.fullName, next === 'SUSPENDED' ? t('Compte suspendu (console)', 'Suspended (console)') : t('Compte réactivé', 'Account reactivated'));
                            }}
                            title={t('Activer / Suspendre', 'Toggle active')}
                            className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center text-platinum-300 hover:border-crimson-500 hover:text-crimson-500 cursor-pointer"
                          >
                            <Prohibit className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between pt-2 caption-5 text-platinum-400">
              <span>
                {t('Affichage de', 'Showing')} {paginated.length} {t('sur', 'of')} {filteredUsers.length} {t('utilisateurs', 'users')}
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`h-7 w-7 rounded-full font-semibold cursor-pointer ${
                      safePage === p ? 'champagne-button-surface' : 'border border-obsidian-700/60 text-platinum-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <AdminPremiumBanner
            badgeText="Enterprise"
            subtitle={t(
              'Une solution bancaire d’exception pour la gouvernance des rôles et identités sans limites.',
              'Private banking governance for unlimited enterprise identities and RBAC controls.'
            )}
            ctaLabel={t('Gérer les rôles RBAC', 'Manage RBAC Matrix')}
            artworkSrc={authBackdropImg}
            onAction={() => onNavigate('admin-roles')}
          />
        </div>

        {/* Right Side Analytics: Répartition des Rôles + Activité Récente */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="p-5 space-y-4">
            <h3 className="title-4 font-semibold text-platinum-50">
              {t('Répartition des Rôles', 'Role Distribution')}
            </h3>
            <div className="flex items-center justify-between gap-3">
              <div className="relative h-32 w-32 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={roleChartData} dataKey="count" innerRadius={36} outerRadius={56} stroke="none">
                      {roleChartData.map((entry) => (
                        <Cell key={entry.role} fill={ROLE_COLORS[entry.role]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="title-3 font-bold text-platinum-50">{users.length}</span>
                  <span className="text-[10px] text-platinum-400">Total</span>
                </div>
              </div>

              <div className="flex-1 space-y-2 caption-5">
                {roleChartData.map((r) => (
                  <div key={r.role} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-platinum-200 truncate">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: ROLE_COLORS[r.role] }} />
                      <span className="truncate">{r.label}</span>
                    </span>
                    <strong className="font-mono text-platinum-50">{r.count}</strong>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="title-4 font-semibold text-platinum-50">
                {t('Comptes récents', 'Recent Accounts')}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('admin-audit')}
                className="caption-5 text-gold-400 hover:underline cursor-pointer"
              >
                {t('Audit →', 'Audit →')}
              </button>
            </div>
            <div className="space-y-2.5">
              {users.slice(0, 3).map((u) => (
                <div key={u.id} className="p-2.5 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="caption-4 font-semibold text-platinum-50 truncate">{u.fullName}</div>
                    <div className="text-[11px] text-platinum-400 truncate">{u.email}</div>
                  </div>
                  {!u.verified ? (
                    <button
                      type="button"
                      onClick={() => {
                        verifyUser(u.id);
                        toast.success(t('KYC validé', 'KYC verified'), u.fullName);
                      }}
                      className="px-2.5 py-1 rounded-full bg-gold-400/20 border border-gold-400/40 caption-5 text-gold-400 font-semibold cursor-pointer shrink-0"
                    >
                      {t('Vérifier', 'Verify')}
                    </button>
                  ) : (
                    <span className="caption-5 text-emerald-500 font-semibold shrink-0">✓ KYC</span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Inspect / Edit User Modal */}
      <Dialog open={selectedUser !== null} onOpenChange={(o) => !o && setSelectedUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedUser?.fullName}</DialogTitle>
            <DialogDescription>@{selectedUser?.username} · {selectedUser?.email}</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-3 py-2 caption-4">
              <div className="p-3 rounded-xl bg-obsidian-950/60 border border-obsidian-700/70 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-platinum-400">{t('Téléphone :', 'Phone:')}</span>
                  <span className="font-mono text-platinum-50">{selectedUser.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-platinum-400">{t('Source :', 'Source:')}</span>
                  <span className="text-platinum-50">{selectedUser.isBackendSeeded ? 'Flyway SQL Seed' : t('Console Admin', 'Admin Console')}</span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="caption-5 text-platinum-400">{t('Attribuer un rôle RBAC :', 'Assign RBAC role:')}</label>
                <select
                  value={selectedUser.role}
                  onChange={(e) => {
                    const nextRole = e.target.value as AdminUserRole;
                    updateUserRole(selectedUser.id, nextRole, 'Administrateur');
                    setSelectedUser({ ...selectedUser, role: nextRole });
                    toast.info(t('Rôle mis à jour (console)', 'Role updated (console)'), nextRole);
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50"
                >
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="USER">USER</option>
                  <option value="AUDITOR">AUDITOR</option>
                </select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setSelectedUser(null)}>
              {t('Fermer', 'Close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add User Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Créer un utilisateur Admin / Client', 'Create Admin / Client User')}</DialogTitle>
            <DialogDescription>
              {t('Ajoute un utilisateur dans la console (la création serveur directe est sur POST /api/auth/register).', 'Creates a directory entry in console (server registration uses POST /api/auth/register).')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2 caption-4">
            <input
              type="text"
              placeholder={t('Nom complet (ex: Nadia Kabbaj)', 'Full name')}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder={t('Identifiant', 'Username')}
                value={draftUsername}
                onChange={(e) => setDraftUsername(e.target.value)}
                className="h-10 px-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50"
              />
              <select
                value={draftRole}
                onChange={(e) => setDraftRole(e.target.value as AdminUserRole)}
                className="h-10 px-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50"
              >
                <option value="USER">USER</option>
                <option value="AUDITOR">AUDITOR</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <input
              type="email"
              placeholder="email@omnipay.ma"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50"
            />
            <input
              type="text"
              placeholder="+212 6 00 00 00 00"
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setCreateOpen(false)}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateUser}>
              {t('Créer l’utilisateur', 'Create user')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
