import React, { useEffect, useState, useRef } from 'react';
import { Header, AppNavTab } from './Header';
import { useAuthStore } from '@/features/auth/auth.store';
import { performSecureLogout } from '@/shared/lib/secureLogout';
import { cn } from '@/shared/lib/utils';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useSettingsStore } from '@/features/settings/settings.store';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface AppLayoutProps {
  children: React.ReactNode;
  activeTab?: AppNavTab;
  onSelectTab?: (tab: any) => void;
  onOpenCommand?: () => void;
}

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes

export function AppLayout({ children, activeTab, onSelectTab, onOpenCommand }: AppLayoutProps) {
  const { isAuthenticated, updateRemainingTime } = useAuthStore();
  const { sidebarCollapsed } = useSettingsStore();
  const { t } = useI18n();
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [legalNotice, setLegalNotice] = useState<'privacy' | 'terms' | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      updateRemainingTime();
    }, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated, updateRemainingTime]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const resetActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const checkInactivity = setInterval(() => {
      if (Date.now() - lastActivityRef.current > INACTIVITY_TIMEOUT_MS) {
        performSecureLogout('inactivity');
      }
    }, 10000);

    window.addEventListener('mousemove', resetActivity);
    window.addEventListener('keydown', resetActivity);
    window.addEventListener('touchstart', resetActivity);
    return () => {
      clearInterval(checkInactivity);
      window.removeEventListener('mousemove', resetActivity);
      window.removeEventListener('keydown', resetActivity);
      window.removeEventListener('touchstart', resetActivity);
    };
  }, [isAuthenticated]);

  return (
    <div
      className={cn(
        'relative min-h-[100dvh] overflow-x-hidden bg-obsidian-950 surface-grain text-platinum-50 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        isTabHidden && 'confidentiality-blur'
      )}
    >
      {/* Décor architectural sur l'écran d'authentification */}
      {!isAuthenticated && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img src={authBackdropImg} alt="" className="w-full h-full object-cover object-center opacity-85" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(var(--tw-obsidian-950), 0.92) 0%, rgba(var(--tw-obsidian-950), 0.72) 48%, rgba(var(--tw-obsidian-950), 0.42) 100%)',
            }}
          />
        </div>
      )}

      {/* Subtle warm golden ambient corner ribbons inside authenticated app */}
      {isAuthenticated && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-45"
          style={{
            background:
              'radial-gradient(circle at 92% 8%, rgba(197, 161, 90, 0.14) 0%, transparent 42%), radial-gradient(circle at 22% 94%, rgba(197, 161, 90, 0.08) 0%, transparent 38%)',
          }}
        />
      )}

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-gold-400 focus:text-obsidian-950 focus:font-semibold focus:text-sm"
      >
        {t('Aller au contenu principal', 'Skip to main content')}
      </a>

      {/* Wrapper aligned dynamically with collapsible sidebar (80px collapsed / 236px expanded) */}
      <div
        className={cn(
          'relative z-10 flex-1 flex flex-col transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isAuthenticated && (sidebarCollapsed ? 'lg:pl-[80px]' : 'lg:pl-[236px]')
        )}
      >
        <Header activeTab={activeTab} onSelectTab={onSelectTab} onOpenCommand={onOpenCommand} />

        <main
          id="main-content"
          className={cn(
            'relative flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8',
            isAuthenticated
              ? 'max-w-[1440px] py-5 sm:py-6'
              : 'max-w-7xl pt-6 pb-10 flex flex-col justify-center'
          )}
        >
          {children}
        </main>

        {isAuthenticated && (
          <footer className="relative z-10 border-t border-obsidian-700/50 bg-obsidian-950/75 mt-auto">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 caption-5 text-platinum-500">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                <span>OmniPay Zero-Trust Private Banking · v2.0.0</span>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span>{t('Conforme WCAG 2.2 AA · Chiffrement AES-256', 'WCAG 2.2 AA Compliant · AES-256 Encryption')}</span>
                <button
                  type="button"
                  onClick={() => setLegalNotice(legalNotice === 'privacy' ? null : 'privacy')}
                  className="text-platinum-400 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  {t('Confidentialité', 'Privacy')}
                </button>
                <button
                  type="button"
                  onClick={() => setLegalNotice(legalNotice === 'terms' ? null : 'terms')}
                  className="text-platinum-400 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  {t('Conditions d’usage', 'Terms of Use')}
                </button>
              </div>
            </div>

            {legalNotice && (
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-3.5">
                <div className="p-3 rounded-lg bg-obsidian-900 border border-obsidian-700/80 caption-5 text-platinum-400 flex items-center justify-between gap-4">
                  <span>
                    {legalNotice === 'privacy'
                      ? t(
                          'Politique de confidentialité : les jetons JWT sont conservés exclusivement en mémoire vive.',
                          'Privacy policy: JWT tokens are kept exclusively in volatile RAM memory.'
                        )
                      : t(
                          'Conditions d’usage : plateforme bancaire Zero-Trust vérifiée par RBAC, Idempotence et SCA Telegram.',
                          'Terms of use: Zero-Trust banking platform verified by RBAC, Idempotency, and Telegram SCA.'
                        )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLegalNotice(null)}
                    className="text-gold-400 hover:underline shrink-0 cursor-pointer"
                  >
                    {t('Fermer', 'Close')}
                  </button>
                </div>
              </div>
            )}
          </footer>
        )}
      </div>
    </div>
  );
}
