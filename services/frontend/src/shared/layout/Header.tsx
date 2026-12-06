import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Button,
  Badge,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/shared/ui';
import { useAuthStore } from '@/features/auth/auth.store';
import { useJuryStore } from '@/features/jury/jury.store';
import { canAccessControlTower, canPerformTransfers } from '@/features/security/rbac';
import { performSecureLogout } from '@/shared/lib/secureLogout';
import { useI18n } from '@/shared/i18n/i18n.store';
import logoImg from '@/assets/logo.png';
import {
  Clock,
  Gauge,
  SignOut,
  SquaresFour,
  PaperPlaneTilt,
  Receipt,
  ShieldCheck,
  List,
  X,
  CircleHalf,
  MagnifyingGlass,
  WarningCircle,
  House,
  Question,
  Sun,
  Moon,
  LockKey,
  TelegramLogo,
  Globe,
} from '@phosphor-icons/react';

export type NavTab = 'dashboard' | 'transfers' | 'history' | 'security';

export interface HeaderProps {
  activeTab?: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  onOpenCommand?: () => void;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function Header({ activeTab = 'dashboard', onSelectTab, onOpenCommand }: HeaderProps) {
  const { session, isAuthenticated, sessionRemainingSeconds } = useAuthStore();
  const { openDrawer } = useJuryStore();
  const { lang, setLang, toggleLang, t } = useI18n();
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [publicDialog, setPublicDialog] = useState<'security' | 'help' | null>(null);

  const showJuryButton = isAuthenticated && canAccessControlTower(session);
  const transfersAllowed = isAuthenticated && canPerformTransfers(session);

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

  const navItems: { id: NavTab; label: string; icon: typeof SquaresFour; visible: boolean }[] = [
    { id: 'dashboard', label: t('Vue d’ensemble', 'Overview'), icon: SquaresFour, visible: true },
    { id: 'transfers', label: t('Virements', 'Transfers'), icon: PaperPlaneTilt, visible: transfersAllowed },
    { id: 'history', label: t('Historique', 'History'), icon: Receipt, visible: true },
    { id: 'security', label: t('Sécurité', 'Security'), icon: ShieldCheck, visible: true },
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab?.(tab);
    setMobileMenuOpen(false);
  };

  const handleLogoClick = () => {
    setMobileMenuOpen(false);
    if (isAuthenticated) {
      onSelectTab?.('dashboard');
    }
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleRequestLogout = () => {
    setMobileMenuOpen(false);
    setLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    performSecureLogout('manual');
  };

  const roleCode = session?.roles.includes('ROLE_ADMIN')
    ? 'ADMIN'
    : session?.roles.includes('ROLE_AUDITOR')
    ? 'AUDITOR'
    : 'USER';

  const isSessionLow = sessionRemainingSeconds > 0 && sessionRemainingSeconds <= 120;

  return (
    <>
      <header className="sticky top-3 z-30 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`border backdrop-blur-md px-4 sm:px-5 py-2 flex items-center justify-between gap-3 shadow-elevation-2 transition-colors ${
            isAuthenticated
              ? 'rounded-xl border-obsidian-700/80 bg-obsidian-900/90'
              : 'rounded-full border-[#C5A15A]/25 bg-obsidian-900/85'
          }`}
        >
          {/* Brand & Logo (navigation SPA : ne recharge jamais la page et préserve la session active) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleLogoClick}
              className="flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg py-0.5 cursor-pointer"
              aria-label={t('OmniPay Zero-Trust — Accueil', 'OmniPay Zero-Trust — Home')}
              title={
                isAuthenticated
                  ? t('Retour à l’accueil (Vue d’ensemble)', 'Return to home (Overview)')
                  : 'OmniPay Banking Solutions'
              }
            >
              <img
                src={logoImg}
                alt="OmniPay Bank Online"
                className="h-8 sm:h-9 w-auto object-contain transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
            </button>
          </div>

          {/* Public Navbar Center (Login / Onboarding Screen) */}
          {!isAuthenticated && (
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

              {/* Pill Sun/Moon Switcher */}
              <button
                type="button"
                onClick={toggleTheme}
                title={
                  theme === 'dark'
                    ? t('Passer au mode clair ivoire', 'Switch to warm ivory light mode')
                    : t('Passer au mode sombre obsidienne', 'Switch to obsidian dark mode')
                }
                aria-label={
                  theme === 'dark'
                    ? t('Passer au mode clair', 'Switch to light mode')
                    : t('Passer au mode sombre', 'Switch to dark mode')
                }
                className="inline-flex items-center gap-1 p-1 rounded-full bg-obsidian-800/80 border border-obsidian-700/80 cursor-pointer"
              >
                <span
                  className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
                    theme === 'light'
                      ? 'bg-obsidian-900 text-gold-400 shadow-sm'
                      : 'text-platinum-400'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" weight="fill" />
                </span>
                <span
                  className={`h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
                    theme === 'dark'
                      ? 'bg-obsidian-900 text-gold-400 shadow-sm'
                      : 'text-platinum-400'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" weight="fill" />
                </span>
              </button>
            </div>
          )}

          {/* Primary Navigation (Authenticated Desktop >= lg) */}
          {isAuthenticated && onSelectTab && (
            <nav
              aria-label={t('Navigation principale', 'Main navigation')}
              className="hidden lg:flex items-center gap-1 bg-obsidian-950/80 p-1 rounded-lg border border-obsidian-700/70 shrink-0"
            >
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
                      aria-current={isActive ? 'page' : undefined}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md button-xsm whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                        isActive
                          ? 'bg-gold-400 text-obsidian-950'
                          : 'text-platinum-400 hover:text-platinum-50 hover:bg-obsidian-800/70'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </nav>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="md:hidden inline-flex items-center justify-center h-8 w-8 rounded-full border border-obsidian-700/80 bg-obsidian-950/60 text-gold-400 cursor-pointer"
                  aria-label={
                    theme === 'dark'
                      ? t('Passer au mode clair', 'Switch to light mode')
                      : t('Passer au mode sombre', 'Switch to dark mode')
                  }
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
              </>
            )}

            {isAuthenticated && onOpenCommand && (
              <button
                type="button"
                onClick={onOpenCommand}
                className="hidden md:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-obsidian-700/80 bg-obsidian-950/70 text-platinum-400 hover:text-platinum-50 hover:border-gold-400/40 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] caption-5 whitespace-nowrap cursor-pointer"
                title={t('Recherche rapide (Ctrl+K)', 'Quick search (Ctrl+K)')}
                aria-label={t('Recherche rapide', 'Quick search')}
              >
                <MagnifyingGlass className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <kbd className="font-mono text-xs text-platinum-400">⌘K</kbd>
              </button>
            )}

            {isAuthenticated && session && (
              <>
                {/* Session Countdown */}
                <div
                  className={`hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 bg-obsidian-950/70 rounded-lg border caption-4 whitespace-nowrap ${
                    isSessionLow
                      ? 'border-crimson-500/60 text-crimson-500'
                      : 'border-obsidian-700/70 text-platinum-400'
                  }`}
                  title={t(
                    'Temps de session restant avant expiration du jeton JWT',
                    'Remaining session time before JWT expiration'
                  )}
                >
                  <Clock className={`h-3.5 w-3.5 shrink-0 ${isSessionLow ? 'text-crimson-500' : 'text-gold-400'}`} />
                  <span className={`tabular-nums font-mono ${isSessionLow ? 'text-crimson-500' : 'text-platinum-200'}`}>
                    {formatCountdown(sessionRemainingSeconds)}
                  </span>
                </div>

                {/* User Pill */}
                <div className="hidden sm:flex items-center gap-2 px-2 py-1 bg-obsidian-950/70 rounded-lg border border-obsidian-700/70 whitespace-nowrap">
                  <div className="h-6 w-6 rounded-md bg-gold-400 text-obsidian-950 font-semibold text-xs flex items-center justify-center shrink-0">
                    {session.username.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="caption-3 text-platinum-50 hidden xl:inline">
                    {session.username}
                  </span>
                  <Badge variant={session.roles.includes('ROLE_ADMIN') ? 'gold' : 'neutral'} size="sm">
                    {roleCode}
                  </Badge>
                </div>

                {/* Mode Jury Button */}
                {showJuryButton && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={openDrawer}
                    className="gap-1.5 px-2.5 whitespace-nowrap"
                    title={t(
                      'Ouvrir la Tour de Contrôle DevSecOps (Mode Jury ESTC) - Raccourci Ctrl+Shift+J',
                      'Open DevSecOps Control Tower (Jury Mode ESTC) - Shortcut Ctrl+Shift+J'
                    )}
                  >
                    <Gauge className="h-4 w-4 text-gold-400 shrink-0" />
                    <span className="hidden md:inline">{t('Mode Jury', 'Jury Mode')}</span>
                  </Button>
                )}

                {/* Language Switcher FR / EN Inside Authenticated App */}
                <div
                  role="group"
                  aria-label={t('Langue de l’application', 'Application language')}
                  className="inline-flex items-center p-0.5 rounded-md border border-obsidian-700/80 bg-obsidian-950/70 shrink-0"
                >
                  <Globe className="h-3.5 w-3.5 text-gold-400 mx-1.5 hidden sm:block shrink-0" />
                  <button
                    type="button"
                    onClick={() => setLang('fr')}
                    aria-pressed={lang === 'fr'}
                    title="Français"
                    className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      lang === 'fr'
                        ? 'bg-gold-400 text-obsidian-950'
                        : 'text-platinum-400 hover:text-platinum-50'
                    }`}
                  >
                    FR
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    aria-pressed={lang === 'en'}
                    title="English"
                    className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                      lang === 'en'
                        ? 'bg-gold-400 text-obsidian-950'
                        : 'text-platinum-400 hover:text-platinum-50'
                    }`}
                  >
                    EN
                  </button>
                </div>

                {/* Theme Switcher when authenticated */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-obsidian-700/80 bg-obsidian-950/60 text-platinum-400 hover:text-platinum-50 hover:border-obsidian-600 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] caption-4 whitespace-nowrap cursor-pointer"
                  title={
                    theme === 'dark'
                      ? t('Passer au mode clair', 'Switch to light mode')
                      : t('Passer au mode sombre', 'Switch to dark mode')
                  }
                  aria-label={
                    theme === 'dark'
                      ? t('Passer au mode clair', 'Switch to light mode')
                      : t('Passer au mode sombre', 'Switch to dark mode')
                  }
                >
                  <CircleHalf className="h-4 w-4 text-gold-400 shrink-0" />
                  <span className="hidden xl:inline">
                    {theme === 'dark' ? t('Sombre', 'Dark') : t('Clair', 'Light')}
                  </span>
                </button>

                {/* Logout Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRequestLogout}
                  className="text-crimson-500 hover:text-crimson-500 hover:bg-crimson-500/10 gap-1.5 px-2.5 whitespace-nowrap"
                  title={t('Se déconnecter', 'Sign out')}
                  aria-label={t('Déconnexion', 'Sign out')}
                >
                  <SignOut className="h-4 w-4 shrink-0" />
                  <span className="hidden xl:inline">{t('Déconnexion', 'Sign out')}</span>
                </Button>
              </>
            )}

            {/* Mobile Nav Toggle */}
            {isAuthenticated && onSelectTab && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="lg:hidden inline-flex items-center justify-center h-8 w-8 rounded-md border border-obsidian-700 bg-obsidian-950/80 text-platinum-50 hover:border-gold-400/50 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                aria-label={mobileMenuOpen ? t('Fermer le menu', 'Close menu') : t('Ouvrir le menu', 'Open menu')}
                aria-expanded={mobileMenuOpen}
              >
                <motion.span
                  key={mobileMenuOpen ? 'close' : 'open'}
                  initial={{ opacity: 0, rotate: -45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" /> : <List className="h-4 w-4" />}
                </motion.span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modales publiques Sécurité / Aide */}
      <Dialog open={publicDialog !== null} onOpenChange={(o) => !o && setPublicDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-gold-400 mb-1">
              {publicDialog === 'security' ? (
                <LockKey className="h-5 w-5 shrink-0" />
              ) : (
                <TelegramLogo className="h-5 w-5 shrink-0" />
              )}
              <span className="caption-3 tracking-wide">
                {publicDialog === 'security'
                  ? t('Architecture Zero-Trust', 'Zero-Trust Architecture')
                  : t('Assistance & Connexion', 'Support & Sign In')}
              </span>
            </div>
            <DialogTitle className="heading-6 text-platinum-50">
              {publicDialog === 'security'
                ? t('Garanties cryptographiques OmniPay', 'OmniPay Cryptographic Guarantees')
                : t('Guide d’accès & support privé', 'Private Access & Support Guide')}
            </DialogTitle>
            <DialogDescription>
              {publicDialog === 'security'
                ? t(
                    'Chaque accès et transaction est vérifié indépendamment sans confiance implicite.',
                    'Every access request and transaction is verified independently with zero implicit trust.'
                  )
                : t(
                    'Utilisez votre compte privé, créez un nouveau profil en 3 étapes ou choisissez un compte de démonstration.',
                    'Use your private account, create a new profile in 3 steps, or select a demo account.'
                  )}
            </DialogDescription>
          </DialogHeader>

          {publicDialog === 'security' ? (
            <ul className="space-y-2.5 py-2 caption-4 text-platinum-200">
              <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70">
                <strong className="text-platinum-50">
                  {t('Jeton JWT en mémoire RAM :', 'In-Memory RAM JWT Token:')}
                </strong>{' '}
                {t(
                  'aucun jeton d’accès persisté dans localStorage ou sessionStorage.',
                  'no access tokens are ever persisted in localStorage or sessionStorage.'
                )}
              </li>
              <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70">
                <strong className="text-platinum-50">
                  {t('Double facteur MFA & SCA Telegram :', 'MFA & Telegram SCA Verification:')}
                </strong>{' '}
                {t(
                  'validation à 6 chiffres à usage unique avant ouverture de session et virement.',
                  'one-time 6-digit validation before opening a session or executing transfers.'
                )}
              </li>
              <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70">
                <strong className="text-platinum-50">
                  {t('Isolation RBAC & Idempotence :', 'RBAC Isolation & Idempotency:')}
                </strong>{' '}
                {t(
                  'contrôle strict des rôles (USER, ADMIN, AUDITOR) et clé X-Idempotency-Key.',
                  'strict role enforcement (USER, ADMIN, AUDITOR) and X-Idempotency-Key protection.'
                )}
              </li>
            </ul>
          ) : (
            <ul className="space-y-2.5 py-2 caption-4 text-platinum-200">
              <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70">
                <strong className="text-platinum-50">
                  {t('Comptes démo instantanés :', 'Instant Demo Accounts:')}
                </strong>{' '}
                {t(
                  'cliquez directement sur Alice Dupont, Bob Martin ou Administrateur dans la carte de connexion.',
                  'click directly on Alice Dupont, Bob Martin, or Administrator in the login panel.'
                )}
              </li>
              <li className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70">
                <strong className="text-platinum-50">
                  {t('Code MFA / SCA :', 'MFA / SCA Code:')}
                </strong>{' '}
                {t(
                  'lorsque Telegram (@OmniPay_ESTC_Bot) est actif, saisissez le code reçu dans votre chat ; en mode autonome, 6 chiffres suffisent.',
                  'when Telegram (@OmniPay_ESTC_Bot) is active, enter the code sent to your chat; in standalone mode, any 6 digits work.'
                )}
              </li>
            </ul>
          )}

          <DialogFooter>
            <Button type="button" variant="primary" size="sm" onClick={() => setPublicDialog(null)}>
              {t('Compris', 'Got it')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modale de confirmation de déconnexion */}
      <Dialog open={logoutConfirmOpen} onOpenChange={setLogoutConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 text-crimson-500 mb-1">
              <WarningCircle className="h-5 w-5 shrink-0" />
              <span className="caption-3 tracking-wide">
                {t('Sécurité de session', 'Session security')}
              </span>
            </div>
            <DialogTitle className="heading-6 text-platinum-50">
              {t('Confirmer la déconnexion', 'Confirm sign out')}
            </DialogTitle>
            <DialogDescription>
              {t(
                'Voulez-vous vraiment fermer votre session bancaire sécurisée pour le compte',
                'Are you sure you want to close your secure banking session for account'
              )}{' '}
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
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setLogoutConfirmOpen(false)}
            >
              {t('Rester connecté', 'Stay signed in')}
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleConfirmLogout}
            >
              <SignOut className="h-4 w-4 shrink-0" />
              <span>{t('Confirmer la déconnexion', 'Confirm sign out')}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Mobile Full-Height Navigation Panel */}
      <AnimatePresence>
        {mobileMenuOpen && isAuthenticated && onSelectTab && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-40 lg:hidden bg-obsidian-950/95 backdrop-blur-xl flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between pb-6 border-b border-obsidian-700/60">
              <button
                type="button"
                onClick={handleLogoClick}
                className="flex items-center cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                aria-label={t('OmniPay Zero-Trust — Retour à l’accueil', 'OmniPay Zero-Trust — Back to home')}
              >
                <img src={logoImg} alt="OmniPay Bank Online" className="h-9 w-auto object-contain" />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="h-9 w-9 rounded-lg border border-obsidian-700 flex items-center justify-center text-platinum-400 hover:text-platinum-50"
                aria-label={t('Fermer le menu', 'Close menu')}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label={t('Navigation mobile', 'Mobile navigation')} className="flex flex-col gap-3 my-auto py-8">
              {navItems
                .filter((item) => item.visible)
                .map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: Math.min(idx * 0.06, 0.36),
                        ease: EASE_EDITORIAL,
                      }}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors duration-300 ${
                        isActive
                          ? 'bg-gold-400 text-obsidian-950 border-gold-400 font-semibold'
                          : 'bg-obsidian-900 border-obsidian-700/80 text-platinum-100 hover:border-gold-400/40'
                      }`}
                    >
                      <span className="flex items-center gap-3 title-3 font-semibold">
                        <Icon className="h-5 w-5" />
                        {item.label}
                      </span>
                      {isActive && <span className="caption-4">{t('Actif', 'Active')}</span>}
                    </motion.button>
                  );
                })}
            </nav>

            {session && (
              <div className="pt-4 border-t border-obsidian-700/60 flex flex-wrap items-center justify-between gap-3 caption-4 text-platinum-400">
                <div>
                  <span className="block text-platinum-200">
                    {t('Session', 'Session')} {session.username}
                  </span>
                  <span className="font-mono tabular-nums text-gold-400">
                    JWT {formatCountdown(sessionRemainingSeconds)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleLang}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-obsidian-700 bg-obsidian-900 text-platinum-200 caption-4 cursor-pointer"
                  >
                    <Globe className="h-4 w-4 text-gold-400" />
                    <span>{lang.toUpperCase()}</span>
                  </button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={handleRequestLogout}
                  >
                    <SignOut className="h-4 w-4 shrink-0" />
                    <span>{t('Déconnexion', 'Sign out')}</span>
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
