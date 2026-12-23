import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  CheckCircle,
  Desktop,
  DeviceMobile,
  ClockCounterClockwise,
  Key,
  Bell,
  Eye,
  Fingerprint,
  Info,
  CaretRight,
  Trash,
  Gauge,
} from '@phosphor-icons/react';
import { Card, Button, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/shared/ui';
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useSecurityStore } from '@/features/security/security.store';
import { useSettingsStore } from '@/features/settings/settings.store';
import { SecurityCenter } from '@/features/security/components/SecurityCenter';
import { GoldShieldPadlockArtwork } from '@/shared/ui/illustrations/LuxuryBankIllustrations';
import { toast } from '@/shared/ui/toast/toast.store';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface SecurityPageProps {
  onNavigate: (tab: NavTab) => void;
}

export function SecurityPage({ onNavigate }: SecurityPageProps) {
  const { locale, t } = useI18n();
  const { activeSessions, auditLogs, revokeSession } = useSecurityStore();
  const { biometricEnabled, toggleSetting } = useSettingsStore();

  const [showFullAudit, setShowFullAudit] = useState(false);
  const [mfaModalOpen, setMfaModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* 1. ARCHITECTURAL SHIELD HERO */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900 p-6 sm:p-7">
        <img src={authBackdropImg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-55" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(var(--tw-obsidian-900), 0.96) 0%, rgba(var(--tw-obsidian-900), 0.85) 45%, rgba(var(--tw-obsidian-900), 0.35) 100%)',
          }}
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-1.5">
            <div className="caption-4 text-platinum-400">
              <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Sécurité', 'Security')}</span>
            </div>
            <h1 className="heading-4 text-platinum-50 flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <ShieldCheck className="h-5 w-5" weight="fill" />
              </span>
              <span>{t('Centre de Sécurité', 'Security Center')}</span>
            </h1>
            <p className="caption-2 text-platinum-300">
              {t('Une protection avancée pour une tranquillité d’esprit totale.', 'Advanced Zero-Trust protection for complete peace of mind.')}
            </p>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <GoldShieldPadlockArtwork size="md" />
          </div>

          <div className="lg:col-span-3 flex justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-emerald-500/35 flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" weight="fill" />
              </span>
              <div className="leading-tight">
                <div className="caption-3 font-semibold text-platinum-50">{t('Compte sécurisé', 'Secured account')}</div>
                <div className="caption-5 text-platinum-400">{t('Protégé par Zero-Trust', 'Protected by Zero-Trust')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TOP ROW: Niveau de sécurité (7/12) + Authentification Multi-Facteurs (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-400" />
            <h2 className="title-3 font-semibold text-platinum-50">{t('Niveau de sécurité', 'Security level')}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            {/* Green Circular Ring 100% */}
            <div className="sm:col-span-5 flex justify-center">
              <div className="relative h-36 w-36 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(16,185,129,0.16)" strokeWidth="10" />
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#10B981" strokeWidth="10" strokeLinecap="round" strokeDasharray="314" strokeDashoffset="0" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <ShieldCheck className="h-6 w-6 text-emerald-500 mb-0.5" weight="fill" />
                  <span className="heading-5 font-bold text-platinum-50 leading-none">100%</span>
                  <span className="caption-5 font-semibold text-emerald-500 mt-1">{t('Excellent', 'Excellent')}</span>
                </div>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              <h3 className="title-3 font-semibold text-platinum-50">
                {t('Votre compte est parfaitement sécurisé', 'Your account is fully protected')}
              </h3>
              <p className="caption-4 text-platinum-400">
                {t('Toutes les mesures de sécurité sont actives pour protéger vos données.', 'All Zero-Trust security controls are active to protect your assets.')}
              </p>
              <ul className="space-y-1.5 caption-4 text-platinum-200 pt-1">
                {[
                  t('Authentification multi-facteurs (MFA)', 'Multi-factor authentication (MFA)'),
                  t('Protection Zero-Trust', 'Zero-Trust protection'),
                  t('Surveillance en temps réel', 'Real-time runtime monitoring'),
                  t('Chiffrement de bout en bout', 'End-to-end encryption'),
                ].map((txt) => (
                  <li key={txt} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" weight="fill" />
                    <span>{txt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-gold-400" />
              <h2 className="title-3 font-semibold text-platinum-50">
                {t('Authentification Multi-Facteurs', 'Multi-Factor Authentication')}
              </h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 caption-5 font-semibold text-emerald-500">
              ● {t('Active', 'Active')}
            </span>
          </div>

          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-8 space-y-3">
              <p className="caption-4 text-platinum-300">
                {t(
                  'Votre compte nécessite une vérification supplémentaire Telegram SCA pour plus de sécurité.',
                  'Your account enforces extra Telegram SCA OTP verification for every critical step.'
                )}
              </p>
              <button
                type="button"
                onClick={() => setMfaModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-obsidian-700 bg-obsidian-950/70 caption-4 font-medium text-platinum-50 hover:border-gold-400/50 cursor-pointer"
              >
                <span>{t('Gérer le MFA →', 'Manage MFA →')}</span>
              </button>
            </div>
            <div className="col-span-4 flex justify-center">
              <div className="w-16 h-28 rounded-2xl border-2 border-[#C5A15A]/60 bg-gradient-to-b from-obsidian-950 to-obsidian-800 flex flex-col items-center justify-center gap-2 shadow-elevation-2">
                <ShieldCheck className="h-7 w-7 text-emerald-500" weight="fill" />
                <span className="text-[8px] font-mono tracking-widest text-gold-400">••••••</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* 3. MIDDLE 3 CARDS: Sessions actives + Journal d'activité + Paramètres de sécurité */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50">{t('Sessions actives', 'Active sessions')}</h3>
            <button type="button" onClick={() => setShowFullAudit(true)} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              {t('Voir tout →', 'View all →')}
            </button>
          </div>
          <div className="space-y-2.5">
            {activeSessions.slice(0, 3).map((sess) => {
              const Icon = sess.deviceName.toLowerCase().includes('iphone') ? DeviceMobile : Desktop;
              return (
                <div key={sess.id} className="p-2.5 rounded-xl bg-obsidian-950/60 border border-obsidian-700/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-5 w-5 text-gold-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="caption-4 font-semibold text-platinum-50 truncate">{sess.browser}</div>
                      <div className="text-[11px] text-platinum-400 truncate">{sess.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[11px] font-medium ${sess.isCurrent ? 'text-emerald-500' : 'text-platinum-400'}`}>
                      ● {sess.isCurrent ? t('En ligne', 'Online') : t('Hors ligne', 'Standby')}
                    </span>
                    {!sess.isCurrent && (
                      <button
                        type="button"
                        onClick={() => revokeSession(sess.id)}
                        className="p-1 text-crimson-500 hover:bg-crimson-500/10 rounded cursor-pointer"
                        title={t('Révoquer', 'Revoke')}
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50 flex items-center gap-1.5">
              <ClockCounterClockwise className="h-4 w-4 text-gold-400" />
              <span>{t('Journal d’activité', 'Activity log')}</span>
            </h3>
            <button type="button" onClick={() => setShowFullAudit(true)} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              {t('Voir tout →', 'View all →')}
            </button>
          </div>
          <div className="space-y-3">
            {auditLogs.slice(0, 3).map((log) => (
              <div key={log.id} className="flex items-start gap-2.5">
                <CheckCircle
                  className={`h-4 w-4 mt-0.5 shrink-0 ${
                    log.severity === 'CRITICAL' ? 'text-crimson-500' : log.severity === 'WARNING' ? 'text-amber-500' : 'text-emerald-500'
                  }`}
                  weight="fill"
                />
                <div className="min-w-0">
                  <div className="caption-4 font-semibold text-platinum-50 truncate">{log.eventType}</div>
                  <div className="text-[11px] text-platinum-400 truncate">
                    {new Date(log.timestamp).toLocaleTimeString(locale)} · {log.details}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="title-4 font-semibold text-platinum-50">{t('Paramètres de sécurité', 'Security settings')}</h3>
          <div className="space-y-2">
            {[
              { icon: Key, label: t('Changer votre mot de passe', 'Change password'), action: () => onNavigate('settings') },
              { icon: DeviceMobile, label: t('Gérer vos appareils', 'Manage trusted devices'), action: () => setShowFullAudit(true) },
              { icon: Bell, label: t('Configurer les alertes', 'Configure alerts'), action: () => onNavigate('settings') },
              { icon: Eye, label: t('Paramètres de confidentialité', 'Privacy preferences'), action: () => onNavigate('settings') },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.action}
                  className="w-full p-2.5 rounded-xl bg-obsidian-950/60 hover:bg-obsidian-800/60 border border-obsidian-700/60 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 caption-4 text-platinum-100">
                    <Icon className="h-4 w-4 text-gold-400" />
                    <span>{row.label}</span>
                  </span>
                  <CaretRight className="h-3.5 w-3.5 text-platinum-400" />
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* 4. BOTTOM ROW: Biométrie (7/12) + Conseils de sécurité (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div
          className="lg:col-span-7 rounded-2xl border border-[#C5A15A]/45 p-6 text-[#FFF8E8] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-elevation-2"
          style={{
            background: 'linear-gradient(128deg, #1E1911 0%, #3A2C18 55%, #7D5D28 100%)',
          }}
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-[#C5A15A]/20 border border-[#F5E6C4]/45 flex items-center justify-center text-[#F5E6C4] shrink-0">
              <Fingerprint className="h-7 w-7" />
            </div>
            <div>
              <h3 className="title-3 font-semibold">{t('Biométrie FIDO2 / WebAuthn', 'FIDO2 / WebAuthn Biometrics')}</h3>
              <p className="caption-4 text-[#EEDCB8]">
                {t('Connectez-vous plus rapidement avec votre empreinte digitale.', 'Sign in faster using your hardware biometric passkey.')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              toggleSetting('biometricEnabled');
              toast.success(
                t('Biométrie mise à jour', 'Biometrics updated'),
                !biometricEnabled
                  ? t('Authentification biométrique FIDO2 activée.', 'FIDO2 biometric authentication enabled.')
                  : t('Biométrie désactivée.', 'Biometrics disabled.')
              );
            }}
            className="px-5 py-2 rounded-full champagne-button-surface caption-3 font-semibold shrink-0 cursor-pointer"
          >
            {biometricEnabled ? t('Activée ✓', 'Enabled ✓') : t('Activer →', 'Enable →')}
          </button>
        </div>

        <Card className="lg:col-span-5 p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 title-4 font-semibold text-platinum-50">
              <Info className="h-4 w-4 text-gold-400" />
              <span>{t('Conseils de sécurité', 'Security tips')}</span>
            </div>
            <p className="caption-4 text-platinum-400">
              {t(
                'Ne partagez jamais vos codes OTP Telegram ni vos identifiants bancaires et vérifiez toujours l’URL avant de vous connecter.',
                'Never share your Telegram OTP codes or credentials and always verify the domain before signing in.'
              )}
            </p>
          </div>
          <GoldShieldPadlockArtwork size="sm" />
        </Card>
      </div>

      {/* Expandable Full DevSecOps RBAC & Audit Console */}
      <div className="pt-2">
        <div className="flex justify-end mb-3">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowFullAudit((v) => !v)}
            className="rounded-full gap-2"
          >
            <Gauge className="h-4 w-4 text-gold-400" />
            <span>
              {showFullAudit
                ? t('Masquer la télémétrie DevSecOps complète', 'Hide full DevSecOps telemetry')
                : t('Afficher le journal complet eBPF / RBAC / Vault', 'Show full eBPF / RBAC / Vault console')}
            </span>
          </Button>
        </div>
        {showFullAudit && <SecurityCenter />}
      </div>

      {/* MFA Modal */}
      <Dialog open={mfaModalOpen} onOpenChange={setMfaModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Authentification Forte MFA & Telegram SCA', 'MFA & Telegram SCA Security')}</DialogTitle>
            <DialogDescription>
              {t(
                'Votre canal Telegram (@OmniPay_ESTC_Bot) est actif pour la validation de connexion et de virements.',
                'Your Telegram channel (@OmniPay_ESTC_Bot) is active for login MFA and transfer SCA codes.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setMfaModalOpen(false)}>
              {t('Compris', 'Got it')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
