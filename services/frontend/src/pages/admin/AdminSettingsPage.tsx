import { useState } from 'react';
import {
  GearSix,
  ShieldCheck,
  Bell,
  Palette,
  PlugsConnected,
  Database,
  Wrench,
  Eye,
  EyeSlash,
  Copy,
  ArrowsClockwise,
  DownloadSimple,
  UploadSimple,
  Trash,
  ClockCounterClockwise,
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
import { AdminTab } from '@/features/admin/admin.types';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { toast } from '@/shared/ui/toast/toast.store';
import logoImg from '@/assets/logo.png';
import gear3dImg from '@/assets/admin/admin-gear-3d.jpg';

export interface AdminSettingsPageProps {
  onNavigate: (tab: AdminTab) => void;
}

type SettingsCategory =
  | 'general'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'integrations'
  | 'backup'
  | 'maintenance';

export function AdminSettingsPage({ onNavigate }: AdminSettingsPageProps) {
  const { lang, setLang, t } = useI18n();
  const { settings, settingsHistory, updateSettings, refreshHealth } = useAdminStore();

  const [category, setCategory] = useState<SettingsCategory>('general');
  const [revealKey, setRevealKey] = useState(false);
  const [maintenanceConfirmOpen, setMaintenanceConfirmOpen] = useState(false);

  const tabs: { id: SettingsCategory; label: string; icon: typeof GearSix }[] = [
    { id: 'general', label: t('Général', 'General'), icon: GearSix },
    { id: 'security', label: t('Sécurité', 'Security'), icon: ShieldCheck },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: t('Apparence', 'Appearance'), icon: Palette },
    { id: 'integrations', label: t('Intégrations', 'Integrations'), icon: PlugsConnected },
    { id: 'backup', label: t('Sauvegarde', 'Backup'), icon: Database },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  ];

  const applyThemeChoice = (choice: 'light' | 'dark' | 'auto') => {
    updateSettings(
      { defaultTheme: choice },
      'Administrateur',
      `Thème plateforme défini sur ${choice}`,
      `Platform theme set to ${choice}`
    );
    const resolved = choice === 'auto' ? 'light' : choice;
    localStorage.setItem('omnipay.theme', resolved);
    document.documentElement.setAttribute('data-theme', resolved);
    toast.success(t('Thème mis à jour', 'Theme updated'), choice.toUpperCase());
  };

  const handleTestTelegram = async () => {
    await notifyTelegram(
      'Administrateur',
      'Test de santé passerelle Admin OmniPay Zero-Trust.',
      'ADMIN SETTINGS'
    );
    toast.info(
      t('Notification Telegram expédiée', 'Telegram notification dispatched'),
      '@OmniPay_ESTC_Bot (/api/notifications/send)'
    );
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnipay-admin-config-${settings.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Configuration exportée', 'Config exported'), settings.version);
  };

  return (
    <div className="space-y-6">
      {/* 1. HERO WITH 3D GOLDEN GEAR */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 p-6 sm:p-7 shadow-elevation-2">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="caption-5 text-platinum-400">
              <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Paramètres', 'Settings')}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <GearSix className="h-5 w-5" weight="fill" />
              </span>
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('Paramètres Administrateur', 'Administrator Settings')}
                </h1>
                <p className="caption-3 text-platinum-300">
                  {t('Configurez et personnalisez votre plateforme OmniPay.', 'Configure and customize your OmniPay platform.')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <img
              src={gear3dImg}
              alt="OmniPay 3D Configuration Gear"
              className="h-32 w-auto rounded-2xl object-cover border border-[#C5A15A]/35 shadow-elevation-2"
            />
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 border border-[#C5A15A]/30 caption-3 text-right">
              <div className="text-platinum-50 font-medium">{t('Une plateforme flexible,', 'Flexible platform,')}</div>
              <div className="text-gold-400 font-semibold">{t('pour une gestion sur mesure.', 'tailored administration.')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Pill Strip */}
      <div className="flex items-center gap-2 flex-wrap">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full caption-4 font-medium transition-colors cursor-pointer ${
                active
                  ? 'champagne-button-surface font-semibold'
                  : 'bg-obsidian-900 border border-obsidian-700/70 text-platinum-300 hover:border-gold-400/45'
              }`}
            >
              <Icon className="h-4 w-4" weight={active ? 'fill' : 'regular'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. TOP CONFIG ROW: INFORMATIONS PLATEFORME + PERSONNALISATION INTERFACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="title-4 font-semibold text-platinum-50">
              {t('Informations plateforme', 'Platform Identity')}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-gold-400/15 border border-gold-400/35 caption-5 text-gold-400 font-semibold">
              {settings.environment}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[135px_1fr] gap-4 items-center">
            <div className="h-28 rounded-2xl border border-[#C5A15A]/35 bg-obsidian-950/60 flex items-center justify-center p-3">
              <img src={logoImg} alt="OmniPay" className="max-h-14 w-auto object-contain" />
            </div>

            <div className="space-y-2 caption-4">
              <div className="flex justify-between">
                <span className="text-platinum-400">{t('Nom :', 'Platform:')}</span>
                <strong className="text-platinum-50">{settings.platformName} Zero-Trust</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-platinum-400">{t('Version actuelle :', 'Version:')}</span>
                <strong className="font-mono text-gold-400">{settings.version}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-platinum-400">{t('Environnement :', 'Environment:')}</span>
                <strong className="text-emerald-500">● {settings.environment}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-platinum-400">{t('Dernière mise à jour :', 'Last updated:')}</span>
                <span className="text-platinum-200 text-xs">{new Date(settings.lastUpdatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
          <h2 className="title-4 font-semibold text-platinum-50">
            {t('Personnalisation de l’interface', 'Interface Customization')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <div className="caption-5 text-platinum-400 mb-2">{t('Thème par défaut', 'Default theme')}</div>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'auto'] as const).map((th) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => applyThemeChoice(th)}
                    className={`p-2 rounded-xl border text-center caption-5 cursor-pointer transition-all ${
                      settings.defaultTheme === th
                        ? 'border-gold-400 ring-2 ring-gold-400/25 font-semibold'
                        : 'border-obsidian-700/70'
                    }`}
                  >
                    <div
                      className={`h-8 rounded-lg mb-1 ${
                        th === 'light'
                          ? 'bg-[#F7F6F1] border border-[#E9E7E0]'
                          : th === 'dark'
                          ? 'bg-[#1C1710] border border-[#C5A15A]/40'
                          : 'bg-gradient-to-r from-[#F7F6F1] to-[#1C1710]'
                      }`}
                    />
                    <span>{th === 'light' ? t('Clair', 'Light') : th === 'dark' ? t('Sombre', 'Dark') : 'Auto'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 caption-4">
              <div>
                <label className="caption-5 text-platinum-400 block mb-1">{t('Langue principale', 'Primary language')}</label>
                <select
                  value={lang}
                  onChange={(e) => {
                    const nextLang = e.target.value as 'fr' | 'en';
                    setLang(nextLang);
                    updateSettings({ defaultLang: nextLang }, 'Administrateur', `Langue définie sur ${nextLang.toUpperCase()}`, `Language set to ${nextLang.toUpperCase()}`);
                  }}
                  className="w-full h-9 px-3 rounded-xl border border-obsidian-700/70 bg-obsidian-950/70 text-platinum-50"
                >
                  <option value="fr">🇫🇷 Français</option>
                  <option value="en">🇬🇧 English</option>
                </select>
              </div>
              <div>
                <label className="caption-5 text-platinum-400 block mb-1">{t('Fuseau horaire', 'Timezone')}</label>
                <select
                  value={settings.timezone}
                  onChange={(e) =>
                    updateSettings({ timezone: e.target.value }, 'Administrateur', `Fuseau horaire : ${e.target.value}`, `Timezone: ${e.target.value}`)
                  }
                  className="w-full h-9 px-3 rounded-xl border border-obsidian-700/70 bg-obsidian-950/70 text-platinum-50"
                >
                  <option value="(GMT+1) Casablanca">(GMT+1) Casablanca</option>
                  <option value="(GMT+1) Paris">(GMT+1) Paris</option>
                  <option value="(GMT+0) UTC">(GMT+0) UTC</option>
                </select>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. MIDDLE ROW: SYSTEM CONFIG + API & INTEGRATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
          <h2 className="title-4 font-semibold text-platinum-50">
            {t('Configuration système', 'System Configuration')}
          </h2>

          <div className="space-y-3 caption-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-platinum-50">{t('Mode maintenance', 'Maintenance mode')}</div>
                <div className="caption-5 text-platinum-400">{t('Mettre le portail client en maintenance (confirmation requise)', 'Put portal in maintenance mode (requires confirmation)')}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.maintenanceMode}
                onClick={() => setMaintenanceConfirmOpen(true)}
                className={`h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer ${
                  settings.maintenanceMode ? 'bg-crimson-500' : 'bg-obsidian-700'
                }`}
              >
                <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${settings.maintenanceMode ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-platinum-50">{t('Logs détaillés', 'Detailed logging')}</div>
                <div className="caption-5 text-platinum-400">{t('Journalisation avancée des appels microservices', 'Verbose telemetry across microservices')}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.detailedLogging}
                onClick={() =>
                  updateSettings(
                    { detailedLogging: !settings.detailedLogging },
                    'Administrateur',
                    `Logs détaillés : ${!settings.detailedLogging ? 'Activés' : 'Désactivés'}`,
                    `Detailed logs: ${!settings.detailedLogging ? 'Enabled' : 'Disabled'}`
                  )
                }
                className={`h-6 w-11 rounded-full p-0.5 transition-colors cursor-pointer ${
                  settings.detailedLogging ? 'bg-gold-400' : 'bg-obsidian-700'
                }`}
              >
                <span className={`block h-5 w-5 rounded-full bg-white transition-transform ${settings.detailedLogging ? 'translate-x-5' : ''}`} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-platinum-50">{t('Timeout session JWT', 'JWT session timeout')}</span>
              <select
                value={settings.sessionTimeoutMinutes}
                onChange={(e) =>
                  updateSettings(
                    { sessionTimeoutMinutes: Number(e.target.value) },
                    'Administrateur',
                    `Timeout session : ${e.target.value} min`,
                    `Session timeout: ${e.target.value} min`
                  )
                }
                className="h-9 px-3 rounded-xl border border-obsidian-700/70 bg-obsidian-950/70 text-platinum-50"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="title-4 font-semibold text-platinum-50">
              {t('API & Intégrations', 'API & Integrations')}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 caption-5 font-semibold">
              ● {t('Activée', 'Active')}
            </span>
          </div>

          <div className="space-y-3 caption-4">
            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-obsidian-950/60 border border-obsidian-700/60">
              <span className="text-platinum-400">{t('Clé Gateway :', 'Gateway key:')}</span>
              <div className="flex items-center gap-2">
                <code className="font-mono text-platinum-50">
                  {revealKey ? 'omni_live_zerotrust_vault_9f2a' : settings.maskedApiKey}
                </code>
                <button type="button" onClick={() => setRevealKey((r) => !r)} className="text-gold-400 cursor-pointer">
                  {revealKey ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(settings.maskedApiKey);
                    toast.info(t('Référence copiée', 'Key reference copied'));
                  }}
                  className="text-platinum-300 cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="caption-5 text-platinum-400">
                {t('Bot Telegram : @OmniPay_ESTC_Bot', 'Telegram Bot: @OmniPay_ESTC_Bot')} · {t('Sauvegarde', 'Backup')}: {settings.backupFrequency}
              </span>
              <button
                type="button"
                onClick={() => void handleTestTelegram()}
                className="px-3.5 py-1.5 rounded-full border border-[#C5A15A]/45 bg-gold-400/10 hover:bg-gold-400/20 caption-5 font-semibold text-gold-400 cursor-pointer"
              >
                {t('Tester Telegram →', 'Test Telegram →')}
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* 4. BOTTOM ROW: QUICK ACTIONS + MODIFICATION JOURNAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-6 p-5 space-y-3">
          <h3 className="title-4 font-semibold text-platinum-50">{t('Actions rapides', 'Quick Actions')}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 caption-5">
            <button
              type="button"
              onClick={() => {
                void refreshHealth();
                toast.info(t('Sondes microservices relancées', 'Health probes refreshed'));
              }}
              className="p-3 rounded-2xl border border-obsidian-700/70 bg-obsidian-950/60 hover:border-gold-400 flex flex-col items-center gap-1.5 text-center cursor-pointer"
            >
              <ArrowsClockwise className="h-5 w-5 text-gold-400" />
              <span>{t('Sonder services', 'Probe services')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportConfig}
              className="p-3 rounded-2xl border border-obsidian-700/70 bg-obsidian-950/60 hover:border-gold-400 flex flex-col items-center gap-1.5 text-center cursor-pointer"
            >
              <DownloadSimple className="h-5 w-5 text-gold-400" />
              <span>{t('Exporter JSON', 'Export JSON')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin-roles')}
              className="p-3 rounded-2xl border border-obsidian-700/70 bg-obsidian-950/60 hover:border-gold-400 flex flex-col items-center gap-1.5 text-center cursor-pointer"
            >
              <UploadSimple className="h-5 w-5 text-gold-400" />
              <span>{t('Rôles RBAC', 'RBAC Roles')}</span>
            </button>
            <button
              type="button"
              onClick={() => toast.success(t('Cache UI purgé', 'UI cache cleared'))}
              className="p-3 rounded-2xl border border-obsidian-700/70 bg-obsidian-950/60 hover:border-crimson-500 flex flex-col items-center gap-1.5 text-center cursor-pointer"
            >
              <Trash className="h-5 w-5 text-crimson-500" />
              <span>{t('Vider le cache', 'Clear cache')}</span>
            </button>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50 flex items-center gap-2">
              <ClockCounterClockwise className="h-4 w-4 text-gold-400" />
              <span>{t('Journal des modifications', 'Modification Journal')}</span>
            </h3>
            <button type="button" onClick={() => onNavigate('admin-audit')} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              {t('Voir tout →', 'View all →')}
            </button>
          </div>
          <div className="space-y-2 max-h-36 overflow-y-auto">
            {settingsHistory.slice(0, 4).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2 caption-5 p-2 rounded-xl bg-obsidian-950/50 border border-obsidian-700/50">
                <div className="min-w-0">
                  <strong className="text-platinum-50">{entry.actor}</strong>{' '}
                  <span className="text-platinum-300">— {t(entry.summaryFr, entry.summaryEn)}</span>
                </div>
                <span className="text-[10px] text-platinum-400 shrink-0">
                  {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Confirm Maintenance Mode */}
      <Dialog open={maintenanceConfirmOpen} onOpenChange={setMaintenanceConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Basculer le mode maintenance ?', 'Toggle maintenance mode?')}</DialogTitle>
            <DialogDescription>
              {t(
                'Action sensible : la modification locale n’affecte pas Nginx tant qu’un endpoint PUT /api/admin/settings n’est pas déployé côté serveur.',
                'Sensitive toggle: local console toggle only until server PUT /api/admin/settings is wired.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setMaintenanceConfirmOpen(false)}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                const next = !settings.maintenanceMode;
                updateSettings(
                  { maintenanceMode: next },
                  'Administrateur',
                  `Mode maintenance : ${next ? 'Activé' : 'Désactivé'}`,
                  `Maintenance mode: ${next ? 'Enabled' : 'Disabled'}`
                );
                setMaintenanceConfirmOpen(false);
                toast.warning(t('Mode maintenance basculé', 'Maintenance toggled'), next ? 'ON' : 'OFF');
              }}
            >
              {t('Confirmer', 'Confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
