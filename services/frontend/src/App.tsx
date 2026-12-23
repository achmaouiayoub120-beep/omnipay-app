import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppLayout } from '@/shared/layout/AppLayout';
import { NavTab } from '@/shared/layout/Header';
import { LoginForm } from '@/features/auth/LoginForm';
import { MfaModal } from '@/features/auth/MfaModal';
import { useAuthStore } from '@/features/auth/auth.store';
import { useTransactionsStore } from '@/features/transactions/transactions.store';
import { useJuryStore } from '@/features/jury/jury.store';
import { useAccountsStore } from '@/features/accounts/accounts.store';
import { TransactionDrawer } from '@/features/transactions/components/TransactionDrawer';
import { ControlTowerDrawer } from '@/features/jury/components/ControlTowerDrawer';
import {
  canPerformTransfers,
  canManageCards,
  canAccessControlTower,
  getRoleBadgeInfo,
  isAdmin,
} from '@/features/security/rbac';
import { AdminTab } from '@/features/admin/admin.types';
import { resolveAdminTabFromPath, syncAdminBrowserPath } from '@/features/admin/admin.routes';
import { INTERNAL_ACCOUNTS, accountIdForUsername } from '@/shared/lib/iban';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { useI18n } from '@/shared/i18n/i18n.store';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/shared/ui';
import { MagnifyingGlass } from '@phosphor-icons/react';

import { DashboardPage } from '@/pages/DashboardPage';
import { AccountsPage } from '@/pages/AccountsPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { TransfersPage } from '@/pages/TransfersPage';
import { CardsPage } from '@/pages/CardsPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { SecurityPage } from '@/pages/SecurityPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SupportPage } from '@/pages/SupportPage';
import {
  AdminDashboardPage,
  AdminUsersPage,
  AdminAccountsPage,
  AdminTransactionsPage,
  AdminCardsPage,
  AdminAnalyticsPage,
  AdminSecurityPage,
  AdminSettingsPage,
  AdminSupportPage,
  AdminRolesPage,
  AdminAuditPage,
} from '@/pages/admin';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function App() {
  const { isAuthenticated, session } = useAuthStore();
  const { lang, t } = useI18n();
  const {
    transactions,
    selectedTransaction,
    loadTransactions,
    setSelectedTransaction,
  } = useTransactionsStore();
  const { openDrawer } = useJuryStore();
  const { accounts, refresh: refreshAccounts, reset: resetAccounts } = useAccountsStore();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [adminTab, setAdminTab] = useState<AdminTab>(() => resolveAdminTabFromPath());
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');

  const adminMode = isAuthenticated && isAdmin(session);
  const transfersAllowed = canPerformTransfers(session);
  const cardManagementAllowed = canManageCards(session);
  const controlTowerAllowed = canAccessControlTower(session);
  const roleInfo = getRoleBadgeInfo(session?.roles || ['ROLE_USER'], lang);

  // Synchroniser l'URL réelle /admin/* uniquement pour le compte Administrateur
  useEffect(() => {
    if (adminMode) {
      syncAdminBrowserPath(adminTab);
    }
  }, [adminMode, adminTab]);

  useEffect(() => {
    if (!adminMode) return;
    const onPop = () => setAdminTab(resolveAdminTabFromPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [adminMode]);

  const handleSelectAnyTab = (next: NavTab | AdminTab) => {
    if (adminMode) {
      setAdminTab(next as AdminTab);
    } else {
      setActiveTab(next as NavTab);
    }
  };

  // Charger les transactions réelles dès l'authentification
  useEffect(() => {
    if (isAuthenticated && transactions.length === 0) {
      loadTransactions();
    }
  }, [isAuthenticated, transactions.length, loadTransactions]);

  // Solde et historique réels : relus à la connexion puis toutes les 10 s
  useEffect(() => {
    if (!isAuthenticated) {
      resetAccounts();
      return undefined;
    }
    void refreshAccounts();
    const timer = setInterval(() => {
      void refreshAccounts();
      void loadTransactions(true);
    }, 10000);
    return () => clearInterval(timer);
  }, [isAuthenticated, refreshAccounts, resetAccounts, loadTransactions]);

  // Raccourci clavier Ctrl+K / Cmd+K
  useEffect(() => {
    if (!isAuthenticated) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated]);

  // Garde RBAC stricte sur l'onglet Virements
  useEffect(() => {
    if (activeTab === 'transfers' && !transfersAllowed) {
      setActiveTab('dashboard');
    }
  }, [activeTab, transfersAllowed]);

  const username = session?.username || 'user';
  const userAccountKey = accountIdForUsername(username);
  const userAccount = INTERNAL_ACCOUNTS[userAccountKey] || INTERNAL_ACCOUNTS['ACC-USER-003'];

  const isSeededAccount =
    username === 'alice' ||
    username === 'bob' ||
    username === 'admin' ||
    username === 'user' ||
    username === 'auditor';

  const accountData = {
    accountId: isSeededAccount ? userAccount.accountId : `ACC-${username.toUpperCase()}`,
    iban: userAccount.iban,
    holderName: isSeededAccount ? userAccount.holderName : username,
    balanceMinor:
      accounts.find((a) => a.accountId === userAccount.accountId)?.balanceMinor ??
      (username === 'bob'
        ? 50000
        : username === 'admin'
        ? 5000000
        : username === 'alice'
        ? 100000
        : username === 'user'
        ? 1425000
        : 0),
    monthlyInflowMinor: isSeededAccount ? 485000 : 0,
    monthlyOutflowMinor: isSeededAccount ? 145000 : 0,
  };

  const firstName = accountData.holderName.split(' ')[0];

  const commandResults = transactions
    .filter((tx) => {
      if (!commandQuery.trim()) return true;
      const q = commandQuery.toLowerCase();
      return (
        tx.counterpartyName.toLowerCase().includes(q) ||
        tx.reason.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q)
      );
    })
    .slice(0, 5);

  const quickNavEntries: { id: NavTab | AdminTab; label: string; visible: boolean }[] = adminMode
    ? [
        { id: 'admin-dashboard', label: t('Dashboard Admin', 'Admin Dashboard'), visible: true },
        { id: 'admin-users', label: t('Utilisateurs', 'Users'), visible: true },
        { id: 'admin-accounts', label: t('Comptes', 'Accounts'), visible: true },
        { id: 'admin-transactions', label: 'Transactions', visible: true },
        { id: 'admin-cards', label: t('Cartes', 'Cards'), visible: true },
        { id: 'admin-analytics', label: t('Analyses', 'Analytics'), visible: true },
        { id: 'admin-security', label: t('Sécurité', 'Security'), visible: true },
        { id: 'admin-roles', label: t('Rôles & RBAC', 'Roles & RBAC'), visible: true },
        { id: 'admin-settings', label: t('Paramètres', 'Settings'), visible: true },
        { id: 'admin-audit', label: t('Logs & Audit', 'Logs & Audit'), visible: true },
        { id: 'admin-support', label: 'Support', visible: true },
      ]
    : [
        { id: 'dashboard', label: t('Accueil', 'Overview'), visible: true },
        { id: 'accounts', label: t('Mes Comptes', 'Accounts'), visible: true },
        { id: 'transactions', label: t('Transactions', 'Transactions'), visible: true },
        { id: 'transfers', label: t('Virements SEPA', 'SEPA Transfers'), visible: transfersAllowed },
        { id: 'cards', label: t('Cartes', 'Cards'), visible: true },
        { id: 'analytics', label: t('Analyses', 'Analytics'), visible: true },
        { id: 'security', label: t('Sécurité', 'Security'), visible: true },
        { id: 'settings', label: t('Paramètres', 'Settings'), visible: true },
        { id: 'support', label: 'Support 24/7', visible: true },
      ];

  return (
    <AppLayout
      activeTab={adminMode ? adminTab : activeTab}
      onSelectTab={handleSelectAnyTab}
      onOpenCommand={() => setCommandOpen(true)}
    >
      <MfaModal />
      <ControlTowerDrawer />
      <TransactionDrawer
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />

      {/* Palette de commande rapide (Ctrl+K) */}
      <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          <DialogHeader className="p-4 border-b border-obsidian-700/70">
            <DialogTitle className="sr-only">{t('Recherche rapide OmniPay', 'OmniPay Quick Search')}</DialogTitle>
            <DialogDescription className="sr-only">
              {t('Rechercher une transaction ou naviguer entre les modules', 'Search a transaction or navigate between modules')}
            </DialogDescription>
            <div className="relative flex items-center">
              <MagnifyingGlass className="h-4 w-4 text-gold-400 shrink-0 mr-3" />
              <input
                type="text"
                placeholder={t('Rechercher une opération, un bénéficiaire ou un module...', 'Search an operation, beneficiary, or module...')}
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                className="w-full bg-transparent body-5 text-platinum-50 placeholder-platinum-500 focus:outline-none"
                autoFocus
              />
            </div>
          </DialogHeader>

          <div className="p-3 space-y-4 max-h-96 overflow-y-auto">
            <div className="space-y-1">
              <span className="px-2 caption-5 text-platinum-500 block">{t('Navigation directe', 'Direct navigation')}</span>
              <div className="grid grid-cols-3 gap-1.5">
                {quickNavEntries
                  .filter((e) => e.visible)
                  .map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => {
                        handleSelectAnyTab(entry.id);
                        setCommandOpen(false);
                      }}
                      className="p-2 rounded-lg text-left caption-4 text-platinum-200 hover:bg-obsidian-800 hover:text-platinum-50 transition-colors cursor-pointer"
                    >
                      {entry.label}
                    </button>
                  ))}
              </div>
            </div>

            {commandResults.length > 0 && (
              <div className="space-y-1">
                <span className="px-2 caption-5 text-platinum-500 block">{t('Opérations correspondantes', 'Matching operations')}</span>
                <div className="space-y-1">
                  {commandResults.map((tx) => (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => {
                        setSelectedTransaction(tx);
                        setCommandOpen(false);
                      }}
                      className="w-full p-2.5 rounded-lg flex items-center justify-between gap-3 text-left hover:bg-obsidian-800 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="caption-3 text-platinum-50 truncate">{tx.counterpartyName}</div>
                        <div className="caption-5 text-platinum-400 truncate">{tx.reason}</div>
                      </div>
                      <span
                        className={`font-mono tabular-nums caption-3 shrink-0 ${
                          tx.direction === 'DEBIT' ? 'text-platinum-50' : 'text-emerald-500'
                        }`}
                      >
                        {tx.direction === 'DEBIT' ? '-' : '+'}
                        {formatMinorToCurrency(tx.amountMinor)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {!isAuthenticated ? (
        <LoginForm />
      ) : adminMode ? (
        <AnimatePresence mode="wait">
          <motion.div
            key={adminTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
          >
            {adminTab === 'admin-dashboard' && (
              <AdminDashboardPage
                transactions={transactions}
                onNavigate={setAdminTab}
                onOpenControlTower={openDrawer}
              />
            )}
            {adminTab === 'admin-users' && <AdminUsersPage onNavigate={setAdminTab} />}
            {adminTab === 'admin-accounts' && <AdminAccountsPage onNavigate={setAdminTab} />}
            {adminTab === 'admin-transactions' && (
              <AdminTransactionsPage
                onNavigate={setAdminTab}
                onInspectTransaction={setSelectedTransaction}
              />
            )}
            {adminTab === 'admin-cards' && (
              <AdminCardsPage
                transactions={transactions}
                onNavigate={setAdminTab}
                onSelectTransaction={setSelectedTransaction}
              />
            )}
            {adminTab === 'admin-analytics' && (
              <AdminAnalyticsPage
                transactions={transactions}
                onNavigate={setAdminTab}
                onSelectTransaction={setSelectedTransaction}
              />
            )}
            {adminTab === 'admin-security' && (
              <AdminSecurityPage
                onNavigate={setAdminTab}
                onOpenControlTower={openDrawer}
              />
            )}
            {adminTab === 'admin-settings' && <AdminSettingsPage onNavigate={setAdminTab} />}
            {adminTab === 'admin-support' && <AdminSupportPage onNavigate={setAdminTab} />}
            {adminTab === 'admin-roles' && <AdminRolesPage onNavigate={setAdminTab} />}
            {adminTab === 'admin-audit' && <AdminAuditPage onNavigate={setAdminTab} />}
          </motion.div>
        </AnimatePresence>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
          >
            {activeTab === 'dashboard' && (
              <DashboardPage
                firstName={firstName}
                fullName={accountData.holderName}
                iban={accountData.iban}
                balanceMinor={accountData.balanceMinor}
                transactions={transactions}
                transfersAllowed={transfersAllowed}
                controlTowerAllowed={controlTowerAllowed}
                onNavigate={setActiveTab}
                onSelectTransaction={setSelectedTransaction}
                onOpenControlTower={openDrawer}
              />
            )}

            {activeTab === 'accounts' && (
              <AccountsPage
                fullName={accountData.holderName}
                iban={accountData.iban}
                balanceMinor={accountData.balanceMinor}
                transactions={transactions}
                transfersAllowed={transfersAllowed}
                onNavigate={setActiveTab}
                onSelectTransaction={setSelectedTransaction}
              />
            )}

            {activeTab === 'transactions' && (
              <TransactionsPage
                fullName={accountData.holderName}
                balanceMinor={accountData.balanceMinor}
                monthlyInflowMinor={accountData.monthlyInflowMinor}
                monthlyOutflowMinor={accountData.monthlyOutflowMinor}
                transfersAllowed={transfersAllowed}
                onNavigate={setActiveTab}
              />
            )}

            {transfersAllowed && activeTab === 'transfers' && (
              <TransfersPage onNavigate={setActiveTab} />
            )}

            {activeTab === 'cards' && (
              <CardsPage
                fullName={accountData.holderName}
                canManage={cardManagementAllowed}
                transactions={transactions}
                onNavigate={setActiveTab}
                onSelectTransaction={setSelectedTransaction}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsPage
                balanceMinor={accountData.balanceMinor}
                monthlyInflowMinor={accountData.monthlyInflowMinor}
                monthlyOutflowMinor={accountData.monthlyOutflowMinor}
                transactions={transactions}
                onNavigate={setActiveTab}
                onSelectTransaction={setSelectedTransaction}
              />
            )}

            {activeTab === 'security' && <SecurityPage onNavigate={setActiveTab} />}

            {activeTab === 'settings' && (
              <SettingsPage
                fullName={accountData.holderName}
                roleLabel={roleInfo.label}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'support' && (
              <SupportPage username={username} onNavigate={setActiveTab} />
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </AppLayout>
  );
}
