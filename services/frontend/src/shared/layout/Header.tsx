import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/shared/ui';
import { useAuthStore } from '@/features/auth/auth.store';
import { useJuryStore } from '@/features/jury/jury.store';
import { useSettingsStore } from '@/features/settings/settings.store';
import { canAccessControlTower, canPerformTransfers, isAdmin } from '@/features/security/rbac';
import { AdminTab } from '@/features/admin/admin.types';
import { performSecureLogout } from '@/shared/lib/secureLogout';
import { useI18n } from '@/shared/i18n/i18n.store';
import { SidebarSecurityCard } from '@/shared/ui/illustrations/LuxuryBankIllustrations';
import logoImg from '@/assets/logo.png';
import logoMarkImg from '@/assets/logo-mark.png';
import {
  Clock,
  Gauge,
  SignOut,
  House,
  Wallet,
  ArrowsLeftRight,
  PaperPlaneTilt,
  CreditCard,
  ChartLineUp,
  ShieldCheck,
  GearSix,
  Headset,
  Users,
  FileText,
  Key,
  List,
  X,
  MagnifyingGlass,
  WarningCircle,
  Question,
  Sun,
  Moon,
  LockKey,
  TelegramLogo,
  Globe,
  Bell,
  CaretDown,
  CaretLeft,
  UserCircle,
  CheckCircle,
} from '@phosphor-icons/react';

export type NavTab =
  | 'dashboard'
  | 'accounts'
  | 'transactions'
  | 'transfers'
  | 'cards'
  | 'analytics'
  | 'security'
  | 'settings'
  | 'support';

export type AppNavTab = NavTab | AdminTab;

export interface HeaderProps {
  activeTab?: AppNavTab;
  onSelectTab?: (tab: any) => void;
  onOpenCommand?: () => void;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function Header({ activeTab = 'dashboard', onSelectTab, onOpenCommand }: HeaderProps) {
  const { session, isAuthenticated, sessionRemainingSeconds } = useAuthStore();
  const { openDrawer } = useJuryStore();
  const { profile, notifications, markAllNotificationsRead, sidebarCollapsed, toggleSidebarCollapsed } =
    useSettingsStore();
  const { lang, setLang, toggleLang, t } = useI18n();

  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [publicDialog, setPublicDialog] = useState<'security' | 'help' | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const adminMode = isAuthenticated && isAdmin(session);
  const showJuryButton = isAuthenticated && canAccessControlTower(session);
  const transfersAllowed = isAuthenticated && canPerformTransfers(session);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const saved = localStorage.getItem('omnipay.theme') as 'dark' | 'light' | null;
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      setTheme('light');
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('omnipay.theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const clientNavItems: { id: AppNavTab; label: string; icon: typeof House; visible: boolean }[] = [
    { id: 'dashboard', label: t('Accueil', 'Home'), icon: House, visible: true },
    { id: 'accounts', label: t('Comptes', 'Accounts'), icon: Wallet, visible: true },
    { id: 'transactions', label: t('Transactions', 'Transactions'), icon: ArrowsLeftRight, visible: true },
    { id: 'transfers', label: t('Virements', 'Transfers'), icon: PaperPlaneTilt, visible: transfersAllowed },
    { id: 'cards', label: t('Cartes', 'Cards'), icon: CreditCard, visible: true },
    { id: 'analytics', label: t('Analyses', 'Analytics'), icon: ChartLineUp, visible: true },
    { id: 'security', label: t('Sécurité', 'Security'), icon: ShieldCheck, visible: true },
    { id: 'settings', label: t('Paramètres', 'Settings'), icon: GearSix, visible: true },
    { id: 'support', label: t('Support', 'Support'), icon: Headset, visible: true },
  ];

  const adminNavItems: { id: AppNavTab; label: string; icon: typeof House; visible: boolean }[] = [
    { id: 'admin-dashboard', label: t('Dashboard Admin', 'Admin Dashboard'), icon: House, visible: true },
    { id: 'admin-users', label: t('Utilisateurs', 'Users'), icon: Users, visible: true },
    { id: 'admin-accounts', label: t('Comptes', 'Accounts'), icon: Wallet, visible: true },
    { id: 'admin-transactions', label: t('Transactions', 'Transactions'), icon: ArrowsLeftRight, visible: true },
    { id: 'admin-cards', label: t('Cartes', 'Cards'), icon: CreditCard, visible: true },
    { id: 'admin-analytics', label: t('Analyses', 'Analytics'), icon: ChartLineUp, visible: true },
    { id: 'admin-security', label: t('Sécurité', 'Security'), icon: ShieldCheck, visible: true },
    { id: 'admin-roles', label: t('Rôles & RBAC', 'Roles & RBAC'), icon: Key, visible: true },
    { id: 'admin-settings', label: t('Paramètres', 'Settings'), icon: GearSix, visible: true },
    { id: 'admin-audit', label: t('Logs & Audit', 'Logs & Audit'), icon: FileText, visible: true },
    { id: 'admin-support', label: t('Support', 'Support'), icon: Headset, visible: true },
  ];

  const navItems = adminMode ? adminNavItems : clientNavItems;

  const handleNavClick = (tab: AppNavTab) => {
    onSelectTab?.(tab);
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    if (isAuthenticated) {
      onSelectTab?.(adminMode ? 'admin-dashboard' : 'dashboard');
    }
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleRequestLogout = () => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    performSecureLogout('manual');
  };

  const roleCode = adminMode
    ? 'Super Admin'
    : session?.roles.includes('ROLE_AUDITOR')
    ? t('Auditeur', 'Auditor')
    : t('Utilisateur', 'User');

  const displayName = adminMode
    ? t('Administrateur', 'Administrator')
    : profile.fullName.trim() ||
      (session?.username === 'alice'
        ? 'Alice Dupont'
        : session?.username === 'bob'
        ? 'Bob Martin'
        : session?.username || 'Client');

  const isSessionLow = sessionRemainingSeconds > 0 && sessionRemainingSeconds <= 120;

  return (
    <>
      {/* PUBLIC NAVBAR (Auth screens) */}
      {!isAuthenticated && (
        <header className="sticky top-3 z-30 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-full border border-[#C5A15A]/25 bg-obsidian-900/85 backdrop-blur-md px-4 sm:px-5 py-2 flex items-center justify-between gap-3 shadow-elevation-2">
            <button
              type="button"
              onClick={handleLogoClick}
              className="flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg py-0.5 cursor-pointer"
              aria-label={t('OmniPay Zero-Trust — Accueil', 'OmniPay Zero-Trust — Home')}
            >
              <img src={logoImg} alt="OmniPay Bank Online" className="h-8 sm:h-9 w-auto object-contain" />
            </button>

            <div className="hidden md:flex items-center gap-6">
              <nav aria-label={t('Navigation publique', 'Public navigation')} className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => window.scrollTo?.({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1.5 py-1.5 border-b-2 border-gold-400 caption-3 text-platinum-50 cursor-pointer"
                >
                  <House className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>{t('Accueil', 'Home')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPublicDialog('security')}
                  className="inline-flex items-center gap-1.5 py-1.5 border-b-2 border-transparent hover:border-[#C5A15A]/50 caption-3 text-platinum-400 hover:text-platinum-50 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>{t('Sécurité', 'Security')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPublicDialog('help')}
                  className="inline-flex items-center gap-1.5 py-1.5 border-b-2 border-transparent hover:border-[#C5A15A]/50 caption-3 text-platinum-400 hover:text-platinum-50 transition-colors cursor-pointer"
                >
                  <Question className="h-4 w-4 shrink-0" />
                  <span>{t('Aide', 'Help')}</span>
                </button>
              </nav>

              <span aria-hidden="true" className="h-5 w-px bg-obsidian-700/80" />

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? t('Passer au mode clair', 'Switch to light mode') : t('Passer au mode sombre', 'Switch to dark mode')}
                className="inline-flex items-center gap-1 p-1 rounded-full bg-obsidian-800/80 border border-obsidian-700/80 cursor-pointer"
              >
                <span className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${theme === 'light' ? 'bg-obsidian-900 text-gold-400 shadow-sm' : 'text-platinum-400'}`}>
                  <Sun className="h-3.5 w-3.5" weight="fill" />
                </span>
                <span className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${theme === 'dark' ? 'bg-obsidian-900 text-gold-400 shadow-sm' : 'text-platinum-400'}`}>
                  <Moon className="h-3.5 w-3.5" weight="fill" />
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleTheme}
                className="md:hidden inline-flex items-center justify-center h-8 w-8 rounded-full border border-obsidian-700/80 bg-obsidian-950/60 text-gold-400 cursor-pointer"
                aria-label={theme === 'dark' ? t('Passer au mode clair', 'Switch to light mode') : t('Passer au mode sombre', 'Switch to dark mode')}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setPublicDialog('security')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 caption-4 font-semibold text-emerald-500 whitespace-nowrap hover:bg-emerald-500/18 transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" weight="fill" />
                <span>Zero-Trust Security</span>
              </button>
            </div>
          </div>
        </header>
      )}

      {/* AUTHENTICATED DESKTOP COLLAPSIBLE SIDEBAR */}
      {isAuthenticated && onSelectTab && (
        <motion.aside
          aria-label={t('Navigation latérale OmniPay', 'OmniPay Sidebar Navigation')}
          initial={false}
          animate={{ width: sidebarCollapsed ? 80 : 236 }}
          transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
          className="hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col justify-between border-r border-obsidian-700/60 bg-obsidian-900/95 backdrop-blur-xl px-3 py-5 overflow-visible"
        >
          {/* Floating Collapse / Expand Toggle Button on Rail Edge */}
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label={sidebarCollapsed ? t('Déplier la barre latérale', 'Expand sidebar') : t('Replier la barre latérale', 'Collapse sidebar')}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? t('Ouvrir le menu', 'Expand sidebar') : t('Replier le menu', 'Collapse sidebar')}
            className="absolute -right-3.5 top-7 z-40 h-7 w-7 rounded-full bg-obsidian-900 border border-[#C5A15A]/55 shadow-elevation-2 flex items-center justify-center text-gold-400 hover:bg-gold-400 hover:text-obsidian-950 transition-colors cursor-pointer"
          >
            <motion.span
              animate={{ rotate: sidebarCollapsed ? 180 : 0 }}
              transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
              className="flex items-center justify-center"
            >
              <CaretLeft className="h-3.5 w-3.5" weight="bold" />
            </motion.span>
          </button>

          <div className="space-y-6">
            {/* Sidebar Brand Logo */}
            <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'px-2'}`}>
              <button
                type="button"
                onClick={handleLogoClick}
                className="flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg py-0.5 cursor-pointer"
                aria-label={t('OmniPay Zero-Trust — Accueil', 'OmniPay Zero-Trust — Home')}
                title={t('Retour à l’accueil', 'Return to Home')}
              >
                <img
                  src={sidebarCollapsed ? logoMarkImg : logoImg}
                  alt="OmniPay Banking Solutions"
                  className={`${sidebarCollapsed ? 'h-9 w-9' : 'h-9 w-auto'} object-contain transition-transform duration-300 group-hover:scale-[1.03]`}
                />
              </button>
            </div>

            {/* Primary Vertical Menu with Tooltips when collapsed */}
            <nav
              aria-label={t('Navigation principale', 'Main navigation')}
              className="space-y-1 max-h-[calc(100dvh-250px)] overflow-y-auto pr-0.5"
            >
              {navItems
                .filter((item) => item.visible)
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <div key={item.id} className="relative group/navitem">
                      <button
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        aria-label={item.label}
                        className={`w-full flex items-center ${
                          sidebarCollapsed ? 'justify-center px-0 py-2.5' : 'justify-between gap-2.5 px-3.5 py-2.5'
                        } rounded-full caption-3 transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'champagne-button-surface font-semibold shadow-elevation-1'
                            : 'text-platinum-400 hover:text-platinum-50 hover:bg-obsidian-800/60'
                        }`}
                      >
                        <span className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-3 min-w-0'}`}>
                          <Icon
                            className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-platinum-400'}`}
                            weight={isActive ? 'fill' : 'regular'}
                          />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!sidebarCollapsed && isActive && <span className="text-xs opacity-90">→</span>}
                      </button>

                      {/* Floating Tooltip on Hover when Collapsed */}
                      {sidebarCollapsed && (
                        <div
                          role="tooltip"
                          className="pointer-events-none opacity-0 group-hover/navitem:opacity-100 translate-x-1 group-hover/navitem:translate-x-0 transition-all duration-200 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-[#202124] text-[#FFF9EC] border border-[#C5A15A]/45 shadow-elevation-2 caption-4 font-medium whitespace-nowrap z-50"
                        >
                          {item.label}
                        </div>
                      )}
                    </div>
                  );
                })}
            </nav>
          </div>

          {/* Bottom Sidebar Security Banner (adapts smoothly to icon-only mode) */}
          <div className="pt-4">
            {sidebarCollapsed ? (
              <div className="relative group/sec flex justify-center">
                <button
                  type="button"
                  onClick={() => handleNavClick(adminMode ? 'admin-security' : 'security')}
                  aria-label="Zero-Trust Security"
                  className="h-11 w-11 rounded-2xl border border-[#C5A15A]/50 flex items-center justify-center text-[#F5E6C4] shadow-elevation-2 cursor-pointer transition-transform hover:scale-105"
                  style={{
                    background: 'linear-gradient(135deg, #1E1911 0%, #3E2F19 52%, #7D5D28 100%)',
                  }}
                >
                  <ShieldCheck className="h-5 w-5" weight="fill" />
                </button>
                <div
                  role="tooltip"
                  className="pointer-events-none opacity-0 group-hover/sec:opacity-100 transition-opacity duration-200 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 rounded-xl bg-[#202124] text-[#FFF9EC] border border-[#C5A15A]/45 shadow-elevation-2 caption-4 font-medium whitespace-nowrap z-50"
                >
                  Zero-Trust Security
                </div>
              </div>
            ) : (
              <SidebarSecurityCard
                title="Zero-Trust Security"
                subtitle={
                  adminMode
                    ? t('Système sécurisé et surveillé', 'System secured and monitored')
                    : t('Votre compte est protégé', 'Your account is protected')
                }
                onClick={() => handleNavClick(adminMode ? 'admin-security' : 'security')}
              />
            )}
          </div>
        </motion.aside>
      )}

      {/* AUTHENTICATED TOP BAR (Search + Notifications + Theme + Lang + Profile + Logout) */}
      {isAuthenticated && session && (
        <header className="sticky top-0 z-20 w-full bg-obsidian-950/80 backdrop-blur-md border-b border-obsidian-700/40">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
            {/* Mobile Hamburger + Logo on < lg */}
            <div className="flex items-center gap-2.5 lg:hidden shrink-0">
              {onSelectTab && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-xl border border-obsidian-700 bg-obsidian-900 text-platinum-50 hover:border-gold-400/50 cursor-pointer"
                  aria-label={t('Ouvrir le menu', 'Open menu')}
                >
                  <List className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleLogoClick}
                aria-label={t('OmniPay Zero-Trust — Accueil', 'OmniPay Zero-Trust — Home')}
                className="cursor-pointer"
              >
                <img src={logoImg} alt="OmniPay" className="h-8 w-auto object-contain" />
              </button>
            </div>

            {/* Global Search Pill */}
            {onOpenCommand ? (
              <button
                type="button"
                onClick={onOpenCommand}
                className="flex-1 max-w-md h-10 px-4 rounded-full bg-obsidian-900/95 border border-obsidian-700/70 shadow-sm flex items-center justify-between gap-3 text-platinum-400 hover:border-gold-400/50 transition-colors cursor-pointer"
                aria-label={t('Recherche rapide', 'Quick search')}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MagnifyingGlass className="h-4 w-4 text-platinum-400 shrink-0" />
                  <span className="caption-4 truncate">
                    {adminMode
                      ? t('Rechercher un utilisateur, une transaction...', 'Search a user, a transaction...')
                      : t('Rechercher une transaction, un bénéficiaire...', 'Search a transaction, a beneficiary...')}
                  </span>
                </span>
                <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-obsidian-950 border border-obsidian-700/70 font-mono text-[11px] text-platinum-400 shrink-0">
                  ⌘ K
                </kbd>
              </button>
            ) : (
              <div />
            )}

            {/* Right Actions Cluster */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Session Timer */}
              <div
                className={`hidden 2xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border bg-obsidian-900/90 caption-5 ${
                  isSessionLow ? 'border-crimson-500/60 text-crimson-500' : 'border-obsidian-700/70 text-platinum-400'
                }`}
                title={t('Session JWT en RAM', 'In-memory JWT session')}
              >
                <Clock className={`h-3.5 w-3.5 ${isSessionLow ? 'text-crimson-500' : 'text-gold-400'}`} />
                <span className="font-mono tabular-nums">{formatCountdown(sessionRemainingSeconds)}</span>
              </div>

              {/* Control Tower / Jury Mode (Admin / Demo) */}
              {showJuryButton && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={openDrawer}
                  className="hidden xl:inline-flex rounded-full gap-1.5 px-3"
                  title="Ctrl+Shift+J"
                >
                  <Gauge className="h-4 w-4 text-gold-400 shrink-0" />
                  <span>{t('Mode Jury', 'Jury Mode')}</span>
                </Button>
              )}

              {/* Notification Bell with Red Counter */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setUserMenuOpen(false);
                  }}
                  aria-label={t('Notifications', 'Notifications')}
                  className="relative h-9 w-9 rounded-full bg-obsidian-900 border border-obsidian-700/70 flex items-center justify-center text-platinum-200 hover:border-gold-400/50 transition-colors cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-crimson-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-obsidian-900 border border-obsidian-700/80 shadow-elevation-3 p-3.5 z-50 space-y-3">
                    <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                      <span className="caption-3 font-semibold text-platinum-50">
                        {t('Notifications bancaires', 'Banking notifications')}
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="caption-5 text-gold-400 hover:underline cursor-pointer"
                      >
                        {t('Tout marquer lu', 'Mark all read')}
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl border caption-5 ${
                            n.unread
                              ? 'bg-gold-400/5 border-gold-400/30'
                              : 'bg-obsidian-950/60 border-obsidian-700/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-platinum-50">
                              {lang === 'en' ? n.titleEn : n.titleFr}
                            </span>
                            <span className="text-platinum-500">{n.timeLabel}</span>
                          </div>
                          <p className="text-platinum-400 mt-0.5">{lang === 'en' ? n.detailEn : n.detailFr}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Language Pill Switcher FR / EN inside the App */}
              <div
                role="group"
                aria-label={t('Langue de l’application', 'Application language')}
                className="hidden sm:inline-flex items-center p-0.5 rounded-full border border-obsidian-700/70 bg-obsidian-900"
              >
                <Globe className="h-3.5 w-3.5 text-gold-400 mx-1.5 shrink-0" />
                <button
                  type="button"
                  onClick={() => setLang('fr')}
                  aria-pressed={lang === 'fr'}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === 'fr' ? 'bg-gold-400 text-obsidian-950' : 'text-platinum-400 hover:text-platinum-50'
                  }`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                    lang === 'en' ? 'bg-gold-400 text-obsidian-950' : 'text-platinum-400 hover:text-platinum-50'
                  }`}
                >
                  EN
                </button>
              </div>

              {/* Sun / Moon Pill Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? t('Passer au mode clair', 'Switch to light mode') : t('Passer au mode sombre', 'Switch to dark mode')}
                className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-obsidian-900 border border-obsidian-700/70 cursor-pointer"
              >
                <span className={`h-7 w-7 rounded-full flex items-center justify-center transition-colors ${theme === 'light' ? 'bg-gold-400/20 text-gold-400' : 'text-platinum-400'}`}>
                  <Sun className="h-3.5 w-3.5" weight="fill" />
                </span>
                <span className={`h-7 w-7 rounded-full flex items-center justify-center transition-colors ${theme === 'dark' ? 'bg-gold-400/20 text-gold-400' : 'text-platinum-400'}`}>
                  <Moon className="h-3.5 w-3.5" weight="fill" />
                </span>
              </button>

              {/* User Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-obsidian-900 border border-obsidian-700/70 hover:border-gold-400/45 transition-colors cursor-pointer"
                >
                  <div className="h-7 w-7 rounded-full bg-gold-400 text-obsidian-950 font-bold text-xs flex items-center justify-center shrink-0">
                    {displayName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden md:block text-left leading-tight">
                    <div className="caption-4 font-semibold text-platinum-50 max-w-[110px] truncate">
                      {displayName}
                    </div>
                    <div className="text-[10px] text-platinum-400">{roleCode}</div>
                  </div>
                  <CaretDown className="h-3.5 w-3.5 text-platinum-400 hidden sm:block" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-obsidian-900 border border-obsidian-700/80 shadow-elevation-3 p-2 z-50 space-y-1">
                    <button
                      type="button"
                      onClick={() => handleNavClick(adminMode ? 'admin-settings' : 'settings')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl caption-4 text-platinum-200 hover:bg-obsidian-800 cursor-pointer text-left"
                    >
                      <UserCircle className="h-4 w-4 text-gold-400" />
                      <span>
                        {adminMode
                          ? t('Paramètres Administrateur', 'Admin Settings')
                          : t('Mon Profil & Paramètres', 'My Profile & Settings')}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavClick(adminMode ? 'admin-security' : 'security')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl caption-4 text-platinum-200 hover:bg-obsidian-800 cursor-pointer text-left"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      <span>{t('Centre de Sécurité', 'Security Center')}</span>
                    </button>
                    {adminMode && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleNavClick('admin-roles')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl caption-4 text-platinum-200 hover:bg-obsidian-800 cursor-pointer text-left"
                        >
                          <Key className="h-4 w-4 text-gold-400" />
                          <span>{t('Rôles & Permissions RBAC', 'RBAC Roles & Matrix')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNavClick('admin-audit')}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl caption-4 text-platinum-200 hover:bg-obsidian-800 cursor-pointer text-left"
                        >
                          <FileText className="h-4 w-4 text-gold-400" />
                          <span>{t('Logs & Audit Center', 'Logs & Audit Center')}</span>
                        </button>
                      </>
                    )}
                    {showJuryButton && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          openDrawer();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl caption-4 text-platinum-200 hover:bg-obsidian-800 cursor-pointer text-left"
                      >
                        <Gauge className="h-4 w-4 text-gold-400" />
                        <span>{t('Tour de Contrôle (Jury)', 'Control Tower (Jury)')}</span>
                      </button>
                    )}
                    <div className="border-t border-obsidian-700/60 my-1" />
                    <button
                      type="button"
                      onClick={handleRequestLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl caption-4 text-crimson-500 hover:bg-crimson-500/10 cursor-pointer text-left"
                    >
                      <SignOut className="h-4 w-4" />
                      <span>{t('Déconnexion sécurisée', 'Secure sign out')}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Direct Accessible Sign Out Button */}
              <button
                type="button"
                onClick={handleRequestLogout}
                title={t('Se déconnecter', 'Sign out')}
                aria-label={t('Déconnexion', 'Sign out')}
                className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-crimson-500/30 bg-crimson-500/10 text-crimson-500 hover:bg-crimson-500 hover:text-white transition-colors cursor-pointer"
              >
                <SignOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* PUBLIC DIALOGS: Security & Help */}
      <Dialog open={publicDialog !== null} onOpenChange={(o) => !o && setPublicDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-gold-400 mb-1">
              {publicDialog === 'security' ? <LockKey className="h-5 w-5" /> : <TelegramLogo className="h-5 w-5" />}
              <span className="caption-3 tracking-wide">
                {publicDialog === 'security' ? t('Architecture Zero-Trust', 'Zero-Trust Architecture') : t('Assistance & Connexion', 'Support & Sign In')}
              </span>
            </div>
            <DialogTitle className="heading-6 text-platinum-50">
              {publicDialog === 'security' ? t('Garanties cryptographiques OmniPay', 'OmniPay Cryptographic Guarantees') : t('Guide d’accès & support privé', 'Private Access & Support Guide')}
            </DialogTitle>
            <DialogDescription>
              {publicDialog === 'security'
                ? t('Chaque accès et transaction est vérifié indépendamment sans confiance implicite.', 'Every access request and transaction is verified independently with zero implicit trust.')
                : t('Utilisez votre compte privé, créez un nouveau profil en 3 étapes ou choisissez un compte de démonstration.', 'Use your private account, create a new profile in 3 steps, or select a demo account.')}
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2.5 py-2 caption-4 text-platinum-200">
            {publicDialog === 'security' ? (
              <>
                <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{t('Jeton JWT conservé exclusivement en mémoire RAM', 'JWT token strictly held in volatile RAM memory')}</span>
                </li>
                <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{t('Double facteur MFA & SCA Telegram (@OmniPay_ESTC_Bot)', 'Two-factor MFA & Telegram SCA (@OmniPay_ESTC_Bot)')}</span>
                </li>
              </>
            ) : (
              <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70">
                {t('Comptes démo : alice, bob, admin ou auditor disponibles en un clic.', 'Demo accounts: alice, bob, admin, or auditor ready in one click.')}
              </li>
            )}
          </ul>
          <DialogFooter>
            <Button type="button" variant="primary" size="sm" onClick={() => setPublicDialog(null)}>
              {t('Compris', 'Got it')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* LOGOUT CONFIRMATION DIALOG */}
      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-crimson-500 mb-1">
              <WarningCircle className="h-5 w-5 shrink-0" />
              <span className="caption-3 tracking-wide">{t('Sécurité de session', 'Session security')}</span>
            </div>
            <DialogTitle className="heading-6 text-platinum-50">
              {t('Confirmer la déconnexion', 'Confirm sign out')}
            </DialogTitle>
            <DialogDescription>
              {t('Voulez-vous vraiment fermer votre session bancaire sécurisée pour le compte', 'Are you sure you want to close your secure banking session for account')}{' '}
              <strong className="text-platinum-50">{session?.username}</strong> ?
            </DialogDescription>
          </DialogHeader>
          <div className="p-3 rounded-lg bg-obsidian-950/70 border border-obsidian-700/70 caption-4 text-platinum-400">
            {t(
              'Toute opération de virement non finalisée sera annulée et une nouvelle authentification forte (MFA) sera demandée à votre prochaine connexion.',
              'Any unfinished transfer operation will be cancelled and strong MFA authentication will be required on your next sign in.'
            )}
          </div>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setLogoutConfirmOpen(false)}>
              {t('Rester connecté', 'Stay signed in')}
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={handleConfirmLogout}>
              <SignOut className="h-4 w-4 shrink-0" />
              <span>{t('Confirmer la déconnexion', 'Confirm sign out')}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MOBILE DRAWER (< lg) */}
      <AnimatePresence>
        {mobileMenuOpen && isAuthenticated && onSelectTab && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-50 lg:hidden bg-obsidian-950/95 backdrop-blur-xl flex flex-col justify-between p-5 overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-4 border-b border-obsidian-700/60">
              <img src={logoImg} alt="OmniPay Bank Online" className="h-8 w-auto object-contain" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-9 w-9 rounded-lg border border-obsidian-700 flex items-center justify-center text-platinum-400 hover:text-platinum-50 cursor-pointer"
                aria-label={t('Fermer le menu', 'Close menu')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label={t('Navigation mobile', 'Mobile navigation')} className="flex flex-col gap-2 py-5">
              {navItems
                .filter((item) => item.visible)
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition-colors ${
                        isActive
                          ? 'champagne-button-surface border-transparent font-semibold'
                          : 'bg-obsidian-900 border-obsidian-700/80 text-platinum-100'
                      }`}
                    >
                      <span className="flex items-center gap-3 caption-3">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </span>
                      {isActive && <span>→</span>}
                    </button>
                  );
                })}
            </nav>

            {session && (
              <div className="pt-4 border-t border-obsidian-700/60 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-obsidian-700 bg-obsidian-900 text-platinum-200 caption-4 cursor-pointer"
                >
                  <Globe className="h-4 w-4 text-gold-400" />
                  <span>{lang.toUpperCase()}</span>
                </button>
                <Button type="button" variant="danger" size="sm" onClick={handleRequestLogout}>
                  <SignOut className="h-4 w-4 shrink-0" />
                  <span>{t('Déconnexion', 'Sign out')}</span>
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
