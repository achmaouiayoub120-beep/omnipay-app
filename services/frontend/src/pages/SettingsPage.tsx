import { useState, useEffect } from 'react';
import {
  GearSix,
  User,
  PencilSimple,
  CheckCircle,
  Globe,
  Sun,
  Moon,
  Bell,
  EnvelopeSimple,
  DeviceMobile,
  Lock,
  Headset,
  SlidersHorizontal,
  Key,
  ShieldCheck,
  DownloadSimple,
  Trash,
  CaretRight,
  Phone,
  ChatCircleDots,
} from '@phosphor-icons/react';
import logoImg from '@/assets/logo.png';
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
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useSettingsStore } from '@/features/settings/settings.store';
import { useAuthStore } from '@/features/auth/auth.store';
import { GoldShieldPadlockArtwork } from '@/shared/ui/illustrations/LuxuryBankIllustrations';
import { toast } from '@/shared/ui/toast/toast.store';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface SettingsPageProps {
  fullName: string;
  roleLabel: string;
  onNavigate: (tab: NavTab) => void;
}

export function SettingsPage({ fullName, roleLabel, onNavigate }: SettingsPageProps) {
  const { lang, setLang, t } = useI18n();
  const { session } = useAuthStore();
  const {
    profile,
    notificationsEnabled,
    emailNotificationsEnabled,
    pushNotificationsEnabled,
    updateProfile,
    toggleSetting,
  } = useSettingsStore();

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [draftName, setDraftName] = useState(fullName);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftCity, setDraftCity] = useState(profile.city);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    if (current === 'dark' || current === 'light') {
      setTheme(current);
    }
  }, []);

  const switchTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('omnipay.theme', next);
    document.documentElement.setAttribute('data-theme', next);
    toast.info(t('Thème mis à jour', 'Theme updated'), next === 'dark' ? t('Mode sombre activé.', 'Dark mode enabled.') : t('Mode clair ivoire activé.', 'Ivory light mode enabled.'));
  };

  const handleSaveProfile = () => {
    updateProfile({
      fullName: draftName.trim(),
      email: draftEmail.trim() || profile.email,
      city: draftCity.trim() || profile.city,
    });
    setEditModalOpen(false);
    toast.success(t('Profil enregistré', 'Profile saved'), t('Vos informations personnelles ont été mises à jour.', 'Your personal information has been updated.'));
  };

  const handleDownloadData = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      username: session?.username || 'client',
      roles: session?.roles || ['ROLE_USER'],
      fullName: profile.fullName || fullName,
      email: profile.email,
      city: profile.city,
      preferences: {
        lang,
        theme,
        notificationsEnabled,
        emailNotificationsEnabled,
        pushNotificationsEnabled,
      },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnipay-rgpd-export-${session?.username || 'profile'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(t('Export RGPD prêt', 'GDPR Export ready'), t('Archive JSON téléchargée.', 'JSON archive downloaded.'));
  };

  const shownName = profile.fullName.trim() || fullName;

  return (
    <div className="space-y-6">
      {/* 1. ARCHITECTURAL HERO BANNER */}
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
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="caption-4 text-platinum-400">
              <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Paramètres', 'Settings')}</span>
            </div>
            <h1 className="heading-4 text-platinum-50 flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <GearSix className="h-5 w-5" weight="fill" />
              </span>
              <span>{t('Paramètres & Profil', 'Settings & Profile')}</span>
            </h1>
            <p className="caption-2 text-platinum-300">
              {t('Gérez vos informations, préférences et sécurité.', 'Manage your personal profile, preferences, and security.')}
            </p>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-[#C5A15A]/30 text-right italic title-4 text-platinum-50">
            {t('Votre expérience OmniPay, à votre façon.', 'Your OmniPay experience, tailored your way.')}
          </div>
        </div>
      </section>

      {/* 2. TOP ROW: Mon Profil + Préférences + Sécurité du Compte */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Mon Profil */}
        <Card className="lg:col-span-4 p-6 space-y-5">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gold-400" />
            <h2 className="title-4 font-semibold text-platinum-50">{t('Mon Profil', 'My Profile')}</h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full champagne-button-surface text-xl font-bold flex items-center justify-center shrink-0 shadow-elevation-1">
              {shownName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="title-3 font-semibold text-platinum-50 flex items-center gap-1.5">
                <span className="truncate">{shownName}</span>
                <CheckCircle className="h-4 w-4 text-gold-400 shrink-0" weight="fill" />
              </div>
              <div className="caption-5 text-platinum-400 truncate">{profile.email}</div>
              <div className="caption-5 text-platinum-400 truncate">{profile.city}</div>
              <button
                type="button"
                onClick={() => {
                  setDraftName(shownName);
                  setDraftEmail(profile.email);
                  setDraftCity(profile.city);
                  setEditModalOpen(true);
                }}
                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-obsidian-700 bg-obsidian-950/70 caption-5 font-medium text-platinum-100 hover:border-gold-400/50 cursor-pointer"
              >
                <PencilSimple className="h-3.5 w-3.5 text-gold-400" />
                <span>{t('Modifier le profil', 'Edit profile')}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-obsidian-700/50 caption-4">
            <div className="flex justify-between">
              <span className="text-platinum-400">{t('Rôle', 'Role')}</span>
              <strong className="text-platinum-50">{roleLabel}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-platinum-400">{t('Membre depuis', 'Member since')}</span>
              <strong className="text-platinum-50">24 Nov. 2025</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-platinum-400">{t('Compte vérifié', 'Verified account')}</span>
              <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                <CheckCircle className="h-4 w-4" weight="fill" /> {t('Oui', 'Yes')}
              </span>
            </div>
          </div>
        </Card>

        {/* Préférences (Langue FR/EN + Thème Clair/Sombre + Toggles) */}
        <Card className="lg:col-span-4 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <GearSix className="h-4 w-4 text-gold-400" />
            <h2 className="title-4 font-semibold text-platinum-50">{t('Préférences', 'Preferences')}</h2>
          </div>

          <div className="space-y-3 caption-4">
            <button
              type="button"
              onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              className="w-full py-2 border-b border-obsidian-700/40 flex items-center justify-between gap-2 cursor-pointer hover:text-gold-400"
            >
              <span className="flex items-center gap-2 text-platinum-200">
                <Globe className="h-4 w-4 text-platinum-400" />
                <span>{t('Langue', 'Language')}</span>
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-platinum-50">
                <span>{lang === 'fr' ? 'Français' : 'English'}</span>
                <CaretRight className="h-3.5 w-3.5 text-platinum-400" />
              </span>
            </button>

            <button
              type="button"
              onClick={switchTheme}
              className="w-full py-2 border-b border-obsidian-700/40 flex items-center justify-between gap-2 cursor-pointer hover:text-gold-400"
            >
              <span className="flex items-center gap-2 text-platinum-200">
                {theme === 'light' ? <Sun className="h-4 w-4 text-gold-400" /> : <Moon className="h-4 w-4 text-gold-400" />}
                <span>{t('Thème', 'Theme')}</span>
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-platinum-50">
                <span>{theme === 'light' ? t('Clair', 'Light') : t('Sombre', 'Dark')}</span>
                <CaretRight className="h-3.5 w-3.5 text-platinum-400" />
              </span>
            </button>

            {[
              {
                key: 'notificationsEnabled' as const,
                icon: Bell,
                label: t('Notifications', 'Notifications'),
                val: notificationsEnabled,
              },
              {
                key: 'emailNotificationsEnabled' as const,
                icon: EnvelopeSimple,
                label: t('Notifications par email', 'Email notifications'),
                val: emailNotificationsEnabled,
              },
              {
                key: 'pushNotificationsEnabled' as const,
                icon: DeviceMobile,
                label: t('Notifications push', 'Push notifications'),
                val: pushNotificationsEnabled,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key} className="py-1.5 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-platinum-200">
                    <Icon className="h-4 w-4 text-platinum-400" />
                    <span>{item.label}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.val}
                    aria-label={item.label}
                    onClick={() => toggleSetting(item.key)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                      item.val ? 'bg-[#94702D]' : 'bg-obsidian-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        item.val ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="w-full pt-2 border-t border-obsidian-700/40 flex items-center justify-between gap-2 cursor-pointer hover:text-gold-400"
            >
              <span className="flex items-center gap-2 text-platinum-200">
                <Lock className="h-4 w-4 text-platinum-400" />
                <span>{t('Confidentialité', 'Privacy')}</span>
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-platinum-50">
                <span>{t('Gérer', 'Manage')}</span>
                <CaretRight className="h-3.5 w-3.5 text-platinum-400" />
              </span>
            </button>
          </div>
        </Card>

        {/* Dark-Gold Sécurité du Compte Card */}
        <div
          className="lg:col-span-4 rounded-2xl border border-[#C5A15A]/45 p-6 text-[#FFF8E8] flex flex-col justify-between shadow-elevation-2"
          style={{
            background: 'linear-gradient(135deg, #1E1911 0%, #3A2C18 52%, #7D5D28 100%)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 title-3 font-semibold">
                <ShieldCheck className="h-5 w-5 text-[#F5E6C4]" weight="fill" />
                <span>{t('Sécurité du Compte', 'Account Security')}</span>
              </div>
              <p className="caption-4 text-[#EEDCB8]">
                {t(
                  'Votre compte est parfaitement sécurisé avec notre technologie Zero-Trust.',
                  'Your account is fully protected by our Zero-Trust engine.'
                )}
              </p>
            </div>
            <GoldShieldPadlockArtwork size="sm" />
          </div>

          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2.5 rounded-full bg-black/35 overflow-hidden">
                <div className="h-full w-full bg-emerald-400 rounded-full" />
              </div>
              <span className="caption-3 font-bold tabular-nums">100%</span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="px-5 py-2 rounded-full border border-[#F5E6C4]/45 bg-black/25 hover:bg-black/45 caption-3 font-semibold text-[#FFF9EC] transition-colors cursor-pointer"
            >
              {t('Voir les détails →', 'View details →')}
            </button>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM ROW: Mon Plan + Support & Assistance + Paramètres Avancés */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-4 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src={logoImg} alt="OmniPay" className="h-6 w-auto object-contain" />
              <h3 className="title-4 font-semibold text-platinum-50">{t('Mon Plan', 'My Plan')}</h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 caption-5 text-emerald-500 font-semibold">
              ● {t('Actif', 'Active')}
            </span>
          </div>

          <div className="space-y-2">
            <div className="title-3 font-bold text-platinum-50">OmniPay Premium</div>
            <p className="caption-5 text-platinum-400">
              {t('Une expérience bancaire encore plus exclusive avec des avantages uniques.', 'An exclusive banking tier with higher limits and concierge.')}
            </p>
            <ul className="space-y-1.5 caption-4 text-platinum-200 pt-1">
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" weight="fill" /> {t('Plafonds plus élevés', 'Higher monthly limits')}</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" weight="fill" /> {t('Assistance prioritaire 24/7', '24/7 priority support')}</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-emerald-500" weight="fill" /> {t('Services premium', 'Premium privileges')}</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('cards')}
            className="px-4 py-2 rounded-full border border-obsidian-700 bg-obsidian-950/70 caption-4 font-medium text-platinum-100 hover:border-gold-400/50 self-start cursor-pointer"
          >
            {t('Gérer mon plan →', 'Manage my plan →')}
          </button>
        </Card>

        <Card className="lg:col-span-4 p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Headset className="h-4 w-4 text-gold-400" />
              <h3 className="title-4 font-semibold text-platinum-50">{t('Support & Assistance', 'Support & Assistance')}</h3>
            </div>
            <p className="caption-4 text-platinum-400">{t('Notre équipe est là pour vous aider.', 'Our private team is here to assist you.')}</p>
          </div>

          <div className="space-y-2.5 caption-4 text-platinum-200">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2"><Phone className="h-4 w-4 text-gold-400" /> +212 5 22 00 00 00</span>
              <span className="caption-5 text-platinum-400">24h/7j</span>
            </div>
            <div className="flex items-center gap-2">
              <EnvelopeSimple className="h-4 w-4 text-gold-400" /> support@omnipay.ma
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2"><ChatCircleDots className="h-4 w-4 text-gold-400" /> {t('Chat en ligne', 'Live chat')}</span>
              <span className="caption-5 text-emerald-500">● {t('Disponible', 'Available')}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="px-5 py-2 rounded-full champagne-button-surface caption-3 font-semibold self-start cursor-pointer"
          >
            {t('Contacter le support →', 'Contact support →')}
          </button>
        </Card>

        <Card className="lg:col-span-4 p-6 space-y-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-gold-400" />
            <h3 className="title-4 font-semibold text-platinum-50">{t('Paramètres Avancés', 'Advanced Settings')}</h3>
          </div>

          <div className="space-y-1.5 caption-4">
            {[
              { icon: DeviceMobile, label: t('Gestion des appareils', 'Device management'), onClick: () => onNavigate('security'), danger: false },
              { icon: Key, label: t('Changer le mot de passe', 'Change password'), onClick: () => setPasswordModalOpen(true), danger: false },
              { icon: ShieldCheck, label: t('Préférences de sécurité', 'Security preferences'), onClick: () => onNavigate('security'), danger: false },
              { icon: DownloadSimple, label: t('Télécharger mes données', 'Download my data'), onClick: handleDownloadData, danger: false },
              { icon: Trash, label: t('Supprimer mon compte', 'Close account'), onClick: () => setDeleteModalOpen(true), danger: true },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.onClick}
                  className={`w-full py-2 px-2 rounded-xl hover:bg-obsidian-800/50 flex items-center justify-between gap-2 text-left cursor-pointer ${
                    row.danger ? 'text-crimson-500 font-medium' : 'text-platinum-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{row.label}</span>
                  </span>
                  <CaretRight className="h-3.5 w-3.5 opacity-60" />
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Edit Profile Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Modifier le profil', 'Edit profile')}</DialogTitle>
            <DialogDescription>{t('Actualisez vos coordonnées de banque privée.', 'Update your private banking contact details.')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <input value={draftName} onChange={(e) => setDraftName(e.target.value)} placeholder={t('Nom complet', 'Full name')} className="w-full h-10 rounded-xl bg-obsidian-950 border border-obsidian-700 px-3 text-platinum-50" />
            <input value={draftEmail} onChange={(e) => setDraftEmail(e.target.value)} placeholder="Email" className="w-full h-10 rounded-xl bg-obsidian-950 border border-obsidian-700 px-3 text-platinum-50" />
            <input value={draftCity} onChange={(e) => setDraftCity(e.target.value)} placeholder={t('Ville', 'City')} className="w-full h-10 rounded-xl bg-obsidian-950 border border-obsidian-700 px-3 text-platinum-50" />
          </div>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setEditModalOpen(false)}>{t('Annuler', 'Cancel')}</Button>
            <Button variant="primary" size="sm" onClick={handleSaveProfile}>{t('Enregistrer', 'Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Password Info Modal (Backend contract preserved) */}
      <Dialog open={passwordModalOpen} onOpenChange={setPasswordModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Modification du mot de passe', 'Change password')}</DialogTitle>
            <DialogDescription>
              {t(
                'Conformément au protocole Zero-Trust, la réinitialisation côté serveur nécessite une validation administrateur (endpoint dédié non activé en libre-service).',
                'Under Zero-Trust policy, server-side password rotation requires administrator verification (self-service endpoint intentionally disabled).'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setPasswordModalOpen(false)}>{t('Compris', 'Got it')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Account Closure Policy Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Clôture de compte bancaire', 'Bank account closure')}</DialogTitle>
            <DialogDescription>
              {t(
                'Pour protéger vos avoirs et traces d’audit réglementaires, toute clôture de compte doit être traitée par un conseiller dédié via le Support 24/7.',
                'To protect assets and regulatory audit trails, account closure requires verification with a 24/7 Support advisor.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setDeleteModalOpen(false)}>{t('Fermer', 'Close')}</Button>
            <Button variant="primary" size="sm" onClick={() => { setDeleteModalOpen(false); onNavigate('support'); }}>
              {t('Contacter le support', 'Contact support')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
