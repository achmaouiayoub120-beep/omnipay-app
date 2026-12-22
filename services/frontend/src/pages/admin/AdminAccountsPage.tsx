import { useState, useMemo } from 'react';
import {
  Wallet,
  MagnifyingGlass,
  ShieldCheck,
  CheckCircle,
  Snowflake,
  Flame,
  Eye,
  Bank,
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
import { useAccountsStore } from '@/features/accounts/accounts.store';
import { AdminAccountRecord, AdminTab } from '@/features/admin/admin.types';
import { AdminKpiCard } from '@/features/admin/components/AdminKpiCard';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { toast } from '@/shared/ui/toast/toast.store';
import cloudVaultImg from '@/assets/admin/admin-cloud-vault.jpg';

export interface AdminAccountsPageProps {
  onNavigate: (tab: AdminTab) => void;
}

function maskIban(iban: string): string {
  const compact = iban.replace(/\s+/g, '');
  if (compact.length <= 8) return iban;
  return `${compact.slice(0, 4)} ${compact.slice(4, 8)} •••• •••• ${compact.slice(-4)}`;
}

export function AdminAccountsPage({ onNavigate }: AdminAccountsPageProps) {
  const { t } = useI18n();
  const { accounts, toggleAccountStatus, verifyAccount } = useAdminStore();
  const { accounts: liveAdminAccounts } = useAccountsStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AdminAccountRecord['status']>('ALL');
  const [inspectAccount, setInspectAccount] = useState<AdminAccountRecord | null>(null);

  const mergedAccounts = useMemo(() => {
    return accounts.map((acc) => {
      const liveMatch = liveAdminAccounts.find((la) => la.accountId === acc.accountId);
      return liveMatch ? { ...acc, balanceMinor: liveMatch.balanceMinor } : acc;
    });
  }, [accounts, liveAdminAccounts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedAccounts.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.ownerName.toLowerCase().includes(q) ||
        a.accountId.toLowerCase().includes(q) ||
        a.iban.toLowerCase().includes(q)
      );
    });
  }, [mergedAccounts, query, statusFilter]);

  const totalCustodyMinor = mergedAccounts.reduce((acc, a) => acc + a.balanceMinor, 0);
  const activeAccounts = mergedAccounts.filter((a) => a.status === 'ACTIVE').length;
  const kycPending = mergedAccounts.filter((a) => !a.verified).length;

  return (
    <div className="space-y-6">
      {/* 1. CLOUD VAULT HERO */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 p-6 sm:p-7 shadow-elevation-2">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="caption-5 text-platinum-400">
              <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Comptes', 'Accounts')}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <Wallet className="h-5 w-5" weight="fill" />
              </span>
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('Gestion des Comptes Bancaires', 'Banking Accounts Directory')}
                </h1>
                <p className="caption-3 text-platinum-300">
                  {t('Supervisez les IBAN, soldes sous garde et conformité KYC multi-clients.', 'Supervise IBANs, balances under custody, and multi-client KYC status.')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <img
              src={cloudVaultImg}
              alt="OmniPay Cloud Vault"
              className="h-32 w-auto rounded-2xl object-cover border border-[#C5A15A]/35 shadow-elevation-2"
            />
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 border border-[#C5A15A]/30 text-right caption-4">
              <div className="text-platinum-400">{t('Encours total suivi', 'Total custody tracked')}</div>
              <div className="heading-6 font-bold text-gold-400 tabular-nums">
                {formatMinorToCurrency(totalCustodyMinor)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 py-2.5 rounded-2xl border border-[#C5A15A]/30 bg-obsidian-900/90 flex items-center gap-2 caption-5 text-platinum-300">
        <Info className="h-4 w-4 text-gold-400 shrink-0" />
        <span>
          {t(
            'Le solde du compte Trésorerie Admin (ACC-ADMIN-004) est lu en direct sur GET /api/transactions/accounts/me. Les comptes clients proviennent du schéma Flyway (V1/V3) ; une API GET /api/admin/accounts est requise pour la synchronisation multi-titulaires en temps réel.',
            'Admin Treasury balance (ACC-ADMIN-004) syncs live from GET /api/transactions/accounts/me. Multi-owner mutation requires a server GET/PATCH /api/admin/accounts endpoint.'
          )}
        </span>
      </div>

      {/* 2. KPI ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label={t('Comptes Bancaires', 'Bank Accounts')}
          value={String(mergedAccounts.length)}
          trend={t('IBANs masqués RGPD', 'GDPR masked IBANs')}
          tone="gold"
          icon={<Bank className="h-5 w-5" weight="fill" />}
        />
        <AdminKpiCard
          label={t('Volume sous Garde', 'Custody Volume')}
          value={formatMinorToCurrency(totalCustodyMinor)}
          trend="USD / Ledger SQL"
          tone="gold"
          icon={<Wallet className="h-5 w-5" weight="fill" />}
        />
        <AdminKpiCard
          label={t('Comptes Actifs', 'Active Accounts')}
          value={String(activeAccounts)}
          trend={`${Math.round((activeAccounts / Math.max(1, mergedAccounts.length)) * 100)}%`}
          tone="emerald"
          icon={<CheckCircle className="h-5 w-5" weight="fill" />}
        />
        <AdminKpiCard
          label={t('Vérifications KYC', 'KYC Pending')}
          value={String(kycPending)}
          trend={kycPending ? t('À valider', 'Review needed') : t('Conforme', 'Compliant')}
          tone="gold"
          icon={<ShieldCheck className="h-5 w-5" weight="fill" />}
        />
      </div>

      {/* 3. ACCOUNTS TABLE */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="title-3 font-semibold text-platinum-50">
            {t('Répertoire des Comptes', 'Accounts Registry')}
          </h2>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AdminAccountRecord['status'])}
              className="h-9 px-3 rounded-full border border-obsidian-700/70 bg-obsidian-950/70 caption-4 text-platinum-100"
            >
              <option value="ALL">{t('Tous statuts', 'All statuses')}</option>
              <option value="ACTIVE">{t('Actif', 'Active')}</option>
              <option value="FROZEN">{t('Gelé', 'Frozen')}</option>
              <option value="PENDING_KYC">{t('En attente KYC', 'Pending KYC')}</option>
            </select>
            <div className="relative flex items-center">
              <MagnifyingGlass className="h-4 w-4 text-platinum-400 absolute left-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Titulaire, ID compte ou IBAN...', 'Holder, account ID or IBAN...')}
                className="h-9 pl-9 pr-3 rounded-full border border-obsidian-700/70 bg-obsidian-950/70 caption-4 text-platinum-50 placeholder-platinum-500 w-56"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-obsidian-700/60 caption-5 text-platinum-400">
                <th className="py-2.5 pr-3">{t('Titulaire', 'Holder')}</th>
                <th className="py-2.5 px-3">{t('Type', 'Type')}</th>
                <th className="py-2.5 px-3">{t('IBAN Masqué', 'Masked IBAN')}</th>
                <th className="py-2.5 px-3">{t('Solde', 'Balance')}</th>
                <th className="py-2.5 px-3">{t('Statut', 'Status')}</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-700/40 caption-4">
              {filtered.map((acc) => (
                <tr key={acc.accountId} className="hover:bg-obsidian-950/40 transition-colors">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-platinum-50">{acc.ownerName}</div>
                    <div className="text-[11px] font-mono text-platinum-400">{acc.accountId}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-gold-400/12 border border-gold-400/30 caption-5 font-medium text-gold-400">
                      {acc.type === 'TREASURY'
                        ? t('Trésorerie', 'Treasury')
                        : acc.type === 'SAVINGS'
                        ? t('Épargne', 'Savings')
                        : t('Courant', 'Checking')}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-platinum-300">{maskIban(acc.iban)}</td>
                  <td className="py-3 px-3 font-mono font-semibold text-platinum-50 tabular-nums">
                    {formatMinorToCurrency(acc.balanceMinor)}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        acc.status === 'ACTIVE'
                          ? 'text-emerald-500'
                          : acc.status === 'FROZEN'
                          ? 'text-crimson-500'
                          : 'text-amber-500'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          acc.status === 'ACTIVE'
                            ? 'bg-emerald-500'
                            : acc.status === 'FROZEN'
                            ? 'bg-crimson-500'
                            : 'bg-amber-500'
                        }`}
                      />
                      {acc.status === 'ACTIVE'
                        ? t('Actif', 'Active')
                        : acc.status === 'FROZEN'
                        ? t('Gelé', 'Frozen')
                        : 'KYC Pending'}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setInspectAccount(acc)}
                        title={t('Détails du compte', 'Account details')}
                        className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center text-platinum-300 hover:border-gold-400 hover:text-gold-400 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {!acc.verified && (
                        <button
                          type="button"
                          onClick={() => {
                            verifyAccount(acc.accountId);
                            toast.success(t('Compte vérifié', 'Account verified'), acc.accountId);
                          }}
                          className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 caption-5 text-emerald-500 font-semibold cursor-pointer"
                        >
                          {t('Valider KYC', 'Verify KYC')}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          toggleAccountStatus(acc.accountId);
                          toast.info(acc.accountId, acc.status === 'FROZEN' ? t('Compte réactivé', 'Reactivated') : t('Compte suspendu (console)', 'Suspended (console)'));
                        }}
                        title={acc.status === 'FROZEN' ? t('Réactiver', 'Unfreeze') : t('Suspendre', 'Freeze')}
                        className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center text-platinum-300 hover:border-crimson-500 cursor-pointer"
                      >
                        {acc.status === 'FROZEN' ? <Flame className="h-3.5 w-3.5 text-amber-500" /> : <Snowflake className="h-3.5 w-3.5 text-sky-400" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={inspectAccount !== null} onOpenChange={(o) => !o && setInspectAccount(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{inspectAccount?.ownerName}</DialogTitle>
            <DialogDescription>{inspectAccount?.accountId}</DialogDescription>
          </DialogHeader>
          {inspectAccount && (
            <div className="space-y-2 py-2 caption-4">
              <div className="p-3 rounded-xl bg-obsidian-950/60 border border-obsidian-700/70 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-platinum-400">IBAN</span>
                  <span className="font-mono text-platinum-50">{maskIban(inspectAccount.iban)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-platinum-400">{t('Solde disponible', 'Available balance')}</span>
                  <strong className="font-mono text-gold-400">{formatMinorToCurrency(inspectAccount.balanceMinor)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-platinum-400">{t('Origine données', 'Data provenance')}</span>
                  <span>{inspectAccount.isBackendSeeded ? 'Flyway DB / Transaction API' : t('Console Admin', 'Admin Console')}</span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setInspectAccount(null)}>
              {t('Fermer', 'Close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
