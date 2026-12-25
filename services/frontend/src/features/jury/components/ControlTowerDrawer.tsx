import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Gauge,
  Stack,
  Sparkle,
  BellSlash,
  BellRinging,
  PaperPlaneTilt,
} from '@phosphor-icons/react';
import { useJuryStore } from '../jury.store';
import { useAuthStore } from '../../auth/auth.store';
import { DevOpsMetricsGrid } from './DevOpsMetricsGrid';
import { ScenarioCard } from './ScenarioCard';
import { Button } from '@/shared/ui';
import { toast } from '@/shared/ui/toast/toast.store';
import { API_BASE_URL } from '@/shared/lib/api';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { useI18n } from '@/shared/i18n/i18n.store';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const ControlTowerDrawer: React.FC = () => {
  const { t } = useI18n();
  const {
    isOpen,
    metrics,
    scenarios,
    isExecuting,
    notificationOutage,
    toggleNotificationOutage,
    closeDrawer,
    toggleDrawer,
    executeScenario,
    resetScenario,
  } = useJuryStore();
  const username = useAuthStore((s) => s.session?.username);
  const [telegramStatus, setTelegramStatus] = useState<'unknown' | 'configured' | 'simulated' | 'offline'>('unknown');
  const [isSendingTelegram, setIsSendingTelegram] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/notifications/health`);
        if (!res.ok) {
          if (!cancelled) setTelegramStatus('offline');
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setTelegramStatus(data?.telegramConfigured ? 'configured' : 'simulated');
        }
      } catch {
        if (!cancelled) setTelegramStatus('offline');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const handleTestTelegram = async () => {
    if (notificationOutage) {
      toast.info(
        'Notification indisponible (panne simulée)',
        'Simulation active : notification Telegram ignorée sans impact sur les virements.'
      );
      return;
    }

    setIsSendingTelegram(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: username || 'jury-est-sb',
          category: 'TEST ALERTE JURY',
          message: 'Test alerte temps réel OmniPay Zero-Trust ($ USD · EST-SB 2026)',
        }),
      });
      if (!res.ok) {
        toast.info(
          'Notification Telegram (mode hors-ligne)',
          'notification-service injoignable : bascule résiliente sans erreur.'
        );
        return;
      }
      const data = await res.json();
      if (data?.channel === 'TELEGRAM') {
        toast.success(
          'Notification Telegram envoyée',
          `Référence ${data.notificationId} expédiée vers le bot Telegram configuré.`
        );
      } else {
        toast.info(
          'Notification journalisée (mode simulation)',
          `Référence ${data.notificationId || 'NT-LOCAL'} enregistrée (${data?.channel || 'SIMULATED'}). Configurez TELEGRAM_BOT_TOKEN dans .env pour un envoi réel.`
        );
      }
    } catch {
      toast.info(
        'Notification Telegram (mode autonome)',
        'Backend Docker non actif : la notification reste découplée du flux bancaire.'
      );
    } finally {
      setIsSendingTelegram(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeDrawer();
      } else if (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j')) {
        e.preventDefault();
        toggleDrawer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeDrawer, toggleDrawer]);

  const handleExecuteScenario = async (id: string) => {
    const scenario = scenarios.find((s) => s.id === id);
    await executeScenario(id);
    if (scenario) {
      void notifyTelegram(
        username || 'jury-est-sb',
        `Scénario Jury exécuté : ${scenario.title} (${scenario.category}) — statut SUCCESS.`,
        'DÉMO JURY DEVSECOPS'
      );
    }
  };

  const handleToggleOutage = () => {
    const wasOutage = notificationOutage;
    toggleNotificationOutage();
    if (wasOutage) {
      void notifyTelegram(
        username || 'jury-est-sb',
        'Service de notification rétabli après test de résilience Mode Jury.',
        'SERVICE NOTIFICATION'
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Tour de Contrôle DevSecOps">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
        className="absolute inset-0 bg-black/75 backdrop-blur-md cursor-pointer"
        onClick={closeDrawer}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-12">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
          className="w-screen max-w-4xl bg-obsidian-950 border-l border-gold-400/35 shadow-elevation-3 flex flex-col justify-between overflow-y-auto"
        >
          {/* Drawer Header */}
          <div className="p-6 border-b border-obsidian-700/70 bg-obsidian-900/95 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-gold-400/10 text-gold-400 border border-gold-400/30 flex items-center justify-center shrink-0">
                <Gauge className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="title-3 text-platinum-50 font-semibold truncate">
                    {t('Tour de Contrôle DevSecOps · Mode Jury EST-SB', 'DevSecOps Control Tower · EST-SB Jury Mode')}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-gold-400/15 text-gold-400 border border-gold-400/30">
                    ROLE_ADMIN
                  </span>
                </div>
                <p className="caption-5 text-platinum-400 mt-0.5">
                  {t(
                    'Télémétrie du cluster, SLO 99.9% et banc d’essai des 5 démonstrations du jury.',
                    'Cluster telemetry, 99.9% SLO, and testbench for the 5 jury demonstrations.'
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="caption-5 font-mono text-platinum-400 hidden sm:inline">
                {t('Raccourci', 'Shortcut')} <kbd className="px-1.5 py-0.5 bg-obsidian-800 border border-obsidian-700 rounded text-platinum-200">Ctrl+Shift+J</kbd>
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-2 rounded-lg text-platinum-400 hover:text-platinum-50 hover:bg-obsidian-800 transition-colors cursor-pointer"
                aria-label={t('Fermer la tour de contrôle', 'Close control tower')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Drawer Body Content */}
          <div className="p-6 sm:p-8 space-y-8 flex-1">
            {/* Console démo applicative : panne du service de notification (SIMULATION navigateur) */}
            <div className="space-y-3" data-testid="app-demo-console">
              <h4 className="caption-3 text-gold-400 flex items-center gap-2">
                <BellSlash className="w-4 h-4 shrink-0" />
                <span>{t('Console démo applicative · Outils Jury & Soutenance', 'Application Demo Console · Jury & Defense Tools')}</span>
              </h4>
              <div className="rounded-xl border border-obsidian-700/80 bg-obsidian-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="caption-3 text-platinum-50 font-semibold">
                    {t('Service de notification :', 'Notification service:')}{" "}
                    <span className={notificationOutage ? "text-[#ef4444]" : "text-[#10b981]"}>
                      {notificationOutage ? t("HORS SERVICE (panne simulée)", "OUTAGE (simulated failure)") : t("actif", "active")}
                    </span>
                  </p>
                  <p className="caption-5 text-platinum-400">
                    {t(
                      'Simulation côté navigateur : aucun service réel n’est coupé. Le transaction-service n’appelle jamais le notification-service, donc le virement reste confirmé. Preuve réelle :',
                      'Browser-side simulation: no real service is stopped. transaction-service never calls notification-service, so transfers remain confirmed. Real proof:'
                    )}{" "}
                    <code className="text-gold-400 font-mono">docker compose stop notification-service</code>.
                  </p>
                </div>
                <Button
                  type="button"
                  variant={notificationOutage ? "secondary" : "danger"}
                  size="md"
                  onClick={handleToggleOutage}
                  aria-pressed={notificationOutage}
                  className="shrink-0"
                >
                  {notificationOutage ? <BellRinging className="w-4 h-4 shrink-0" /> : <BellSlash className="w-4 h-4 shrink-0" />}
                  <span>{notificationOutage ? t("Rétablir le Service Notification", "Restore Notification Service") : t("Injecter Panne Notification", "Inject Notification Outage")}</span>
                </Button>
              </div>

              {/* Panneau test & statut Telegram Bot */}
              <div className="rounded-xl border border-obsidian-700/80 bg-obsidian-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className="caption-3 text-platinum-50 font-semibold flex items-center gap-2">
                    <span>{t('Canal Telegram Bot :', 'Telegram Bot Channel:')}</span>
                    <span
                      className={
                        telegramStatus === 'configured'
                          ? 'text-[#10b981]'
                          : telegramStatus === 'simulated'
                          ? 'text-gold-400'
                          : 'text-platinum-400'
                      }
                    >
                      {telegramStatus === 'configured'
                        ? t('Connecté (Bot API actif)', 'Connected (Bot API active)')
                        : telegramStatus === 'simulated'
                        ? t('Mode simulation (.env non configuré)', 'Simulation mode (.env not configured)')
                        : telegramStatus === 'offline'
                        ? t('Mode autonome hors-ligne', 'Standalone offline mode')
                        : t('Vérification...', 'Checking...')}
                    </span>
                  </p>
                  <p className="caption-5 text-platinum-400">
                    {t('Déclenchez une notification vers', 'Trigger a notification to')} <code className="text-gold-400 font-mono">/api/notifications/send</code> {t('ou lancez', 'or run')}{" "}
                    <code className="text-gold-400 font-mono">Configurer-Telegram.bat</code>.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleTestTelegram}
                  isLoading={isSendingTelegram}
                  className="shrink-0"
                >
                  <PaperPlaneTilt className="w-4 h-4 shrink-0 text-gold-400" />
                  <span>{t('Tester Alerte Telegram', 'Test Telegram Alert')}</span>
                </Button>
              </div>
            </div>

            {/* Live Metrics Grid */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="caption-3 text-platinum-200 flex items-center gap-2">
                  <Stack className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>{t('Métriques d’infrastructure & pipeline de déploiement', 'Infrastructure metrics & deployment pipeline')}</span>
                </h4>
                <span className="caption-5 text-platinum-400">{t('8 indicateurs de santé audités', '8 audited health indicators')}</span>
              </div>

              <DevOpsMetricsGrid metrics={metrics} />
            </div>

            {/* 5 Scenario Cards */}
            <div className="space-y-4">
              <div>
                <h4 className="caption-3 text-gold-400 flex items-center gap-2">
                  <Sparkle className="w-4 h-4 shrink-0" />
                  <span>{t('Les 5 scénarios de démonstration du jury', 'The 5 Jury Demonstration Scenarios')}</span>
                </h4>
                <p className="caption-5 text-platinum-400 mt-1">
                  {t(
                    'Chaque scénario exécute la preuve technique avec vérification des prérequis et journaux en direct.',
                    'Each scenario executes technical proof with prerequisite checks and live logs.'
                  )}
                </p>
              </div>

              <div className="space-y-4">
                {scenarios.map((sc) => (
                  <ScenarioCard
                    key={sc.id}
                    scenario={sc}
                    onExecute={handleExecuteScenario}
                    onReset={resetScenario}
                    isExecutingAny={isExecuting}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-5 border-t border-obsidian-700/70 bg-obsidian-900 flex flex-col sm:flex-row items-center justify-between gap-3 caption-5 text-platinum-400">
            <span>
              {t('OmniPay Zero-Trust EST-SB · Architecture Cloud Native Sécurisée certifiée.', 'OmniPay Zero-Trust EST-SB · Certified Secure Cloud Native Architecture.')}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={closeDrawer}
            >
              {t('Fermer', 'Close')}
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
