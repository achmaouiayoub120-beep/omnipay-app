import { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import {
  Headset,
  Phone,
  EnvelopeSimple,
  ChatCircleDots,
  CaretDown,
  ShieldCheck,
  Lightning,
  CheckCircle,
  PlayCircle,
  PaperPlaneTilt,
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
import { useSettingsStore } from '@/features/settings/settings.store';
import { AdminTab } from '@/features/admin/admin.types';
import { AdminPremiumBanner } from '@/features/admin/components/AdminPremiumBanner';
import { toast } from '@/shared/ui/toast/toast.store';
import headset3dImg from '@/assets/admin/admin-headset-3d.jpg';
import shieldPodiumImg from '@/assets/admin/admin-shield-podium.jpg';

export interface AdminSupportPageProps {
  onNavigate: (tab: AdminTab) => void;
}

export function AdminSupportPage({ onNavigate }: AdminSupportPageProps) {
  const { t } = useI18n();
  const { healthSnapshots } = useAdminStore();
  const { tickets, createSupportTicket } = useSettingsStore();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [messageText, setMessageText] = useState('');

  const faqs = [
    {
      qFr: 'Comment révoquer immédiatement la session d’un utilisateur ?',
      qEn: 'How do I immediately revoke an active user session?',
      aFr: 'Rendez-vous dans Sécurité Zero-Trust > Sessions connectées puis cliquez sur Révoquer.',
      aEn: 'Go to Zero-Trust Security > Active Sessions and click Revoke.',
    },
    {
      qFr: 'Comment effectuer un virement administrateur sécurisé ?',
      qEn: 'How do I audit or trigger a Zero-Trust transfer?',
      aFr: 'Chaque virement utilise une clé X-Idempotency-Key SHA-256 et une validation SCA à 6 chiffres.',
      aEn: 'Every transfer enforces SHA-256 X-Idempotency-Key and 6-digit SCA confirmation.',
    },
    {
      qFr: 'Que faire en cas de suspicion sur une carte bancaire ?',
      qEn: 'What should I do on suspicious card activity?',
      aFr: 'Ouvrez l’onglet Cartes, centrez la carte concernée dans le carrousel 3D et activez le gel temporaire.',
      aEn: 'Open Cards, focus the card in the 3D carousel, and trigger temporary freeze.',
    },
    {
      qFr: 'Comment activer les notifications Telegram en temps réel ?',
      qEn: 'How do I verify real-time Telegram alerts?',
      aFr: 'Utilisez le bouton Tester Telegram dans Paramètres Administrateur > API & Intégrations.',
      aEn: 'Use Test Telegram in Admin Settings > API & Integrations.',
    },
    {
      qFr: 'Où consulter la piste d’audit complète eBPF & Vault ?',
      qEn: 'Where can I inspect full eBPF & Vault audit logs?',
      aFr: 'Ouvrez Logs & Audit depuis la barre latérale pour filtrer et exporter les journaux CSV.',
      aEn: 'Open Logs & Audit in the sidebar to filter by severity and export CSV reports.',
    },
  ];

  const handleSubmitTicket = () => {
    if (!messageText.trim()) return;
    createSupportTicket(t('Escalade Admin', 'Admin Escalation'), messageText.trim());
    setMessageText('');
    setChatOpen(false);
    toast.success(t('Ticket Support créé', 'Support ticket logged'));
  };

  return (
    <div className="space-y-6">
      {/* 1. DARK HERO SUPPORT BANNER WITH 3D HEADSET */}
      <div
        className="rounded-3xl border border-[#C5A15A]/45 p-6 sm:p-7 text-[#FFF8E8] shadow-elevation-2 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center"
        style={{
          background: 'linear-gradient(125deg, #17120C 0%, #342614 52%, #7C5C27 88%, #201A12 100%)',
        }}
      >
        <div className="lg:col-span-2 flex justify-center">
          <img
            src={headset3dImg}
            alt="OmniPay 3D Concierge Headset"
            className="h-24 w-24 rounded-2xl object-cover border border-[#F5E6C4]/40 mix-blend-lighten"
          />
        </div>
        <div className="lg:col-span-5 space-y-2">
          <h1 className="heading-4 text-[#FFF9EC]">
            {t('Centre d’Assistance OmniPay', 'OmniPay Admin Help Center')}
          </h1>
          <p className="caption-3 text-[#EEDCB8]/90">
            {t('Nous sommes là pour vous accompagner, 24h/24 et 7j/7.', 'Private banking technical concierge, 24/7.')}
          </p>
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="px-4 py-1.5 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer"
          >
            {t('Contacter le support →', 'Contact support →')}
          </button>
        </div>

        <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center caption-5">
          <div className="p-2.5 rounded-2xl bg-black/25 border border-[#F5E6C4]/20">
            <Lightning className="h-5 w-5 text-[#F5E6C4] mx-auto mb-1" />
            <div className="font-semibold">{t('Réponse rapide', 'Fast SLA')}</div>
            <div className="text-[10px] text-[#EEDCB8]/80">&lt; 2 min</div>
          </div>
          <div className="p-2.5 rounded-2xl bg-black/25 border border-[#F5E6C4]/20">
            <Headset className="h-5 w-5 text-[#F5E6C4] mx-auto mb-1" />
            <div className="font-semibold">Support 24/7</div>
            <div className="text-[10px] text-[#EEDCB8]/80">{t('Toujours là', 'Always live')}</div>
          </div>
          <div className="p-2.5 rounded-2xl bg-black/25 border border-[#F5E6C4]/20">
            <ShieldCheck className="h-5 w-5 text-[#F5E6C4] mx-auto mb-1" />
            <div className="font-semibold">{t('Assistance sûre', 'Zero-Trust')}</div>
            <div className="text-[10px] text-[#EEDCB8]/80">{t('Chiffrée', 'Encrypted')}</div>
          </div>
        </div>
      </div>

      {/* 2. MIDDLE 3-PANEL ROW: FAQ (5) + NOUS CONTACTER (4) + BESOIN D'AIDE (3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-5 p-5 space-y-3">
          <h2 className="title-4 font-semibold text-platinum-50">
            {t('Foire Aux Questions', 'Frequently Asked Questions')}
          </h2>
          <div className="space-y-2">
            {faqs.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left caption-4 font-medium text-platinum-50 cursor-pointer"
                  >
                    <span>{t(f.qFr, f.qEn)}</span>
                    <CaretDown className={`h-4 w-4 text-gold-400 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3 caption-5 text-platinum-300 border-t border-obsidian-700/40 pt-2">
                      {t(f.aFr, f.aEn)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3">
          <h2 className="title-4 font-semibold text-platinum-50">{t('Nous Contacter', 'Contact Channels')}</h2>
          <p className="caption-5 text-platinum-400">
            {t('Notre équipe d’ingénierie et conformité est disponible.', 'Our DevSecOps and banking compliance team is ready.')}
          </p>
          <div className="space-y-2.5 caption-4">
            <button
              type="button"
              onClick={() => toast.info('Email', 'support@omnipay.ma')}
              className="w-full p-3 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 hover:border-gold-400/50 flex items-center gap-3 text-left cursor-pointer"
            >
              <EnvelopeSimple className="h-5 w-5 text-gold-400 shrink-0" />
              <div>
                <div className="font-semibold text-platinum-50">Email Support</div>
                <div className="caption-5 text-platinum-400">support@omnipay.ma</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => toast.info(t('Téléphone', 'Phone'), '+212 5 22 12 34 56')}
              className="w-full p-3 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 hover:border-gold-400/50 flex items-center gap-3 text-left cursor-pointer"
            >
              <Phone className="h-5 w-5 text-gold-400 shrink-0" />
              <div>
                <div className="font-semibold text-platinum-50">{t('Téléphone', 'Phone')}</div>
                <div className="caption-5 text-platinum-400">+212 5 22 12 34 56</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="w-full p-3 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 hover:border-gold-400/50 flex items-center gap-3 text-left cursor-pointer"
            >
              <ChatCircleDots className="h-5 w-5 text-emerald-500 shrink-0" />
              <div>
                <div className="font-semibold text-platinum-50">{t('Chat en Direct', 'Live Concierge Chat')}</div>
                <div className="caption-5 text-emerald-500">● {t('Disponible · Tickets ouverts :', 'Available · Tickets:')} {tickets.length}</div>
              </div>
            </button>
          </div>
        </Card>

        <Card className="lg:col-span-3 p-5 flex flex-col items-center justify-between text-center space-y-3">
          <img
            src={headset3dImg}
            alt="OmniPay Assistant 3D"
            className="h-36 w-full rounded-2xl object-cover border border-[#C5A15A]/30"
          />
          <div>
            <h3 className="title-4 font-semibold text-platinum-50">{t('Besoin d’aide immédiate ?', 'Need instant help?')}</h3>
            <p className="caption-5 text-platinum-400 mt-0.5">{t('Ouvrez un ticket d’escalade administrateur.', 'Open an admin escalation ticket.')}</p>
          </div>
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="w-full py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer"
          >
            {t('Lancer le chat', 'Launch chat')}
          </button>
        </Card>
      </div>

      {/* 3. BOTTOM 3-PANEL ROW: TUTORIALS + SERVICE STATUS + PREMIUM SUPPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-5 p-5 space-y-3">
          <h3 className="title-4 font-semibold text-platinum-50">{t('Tutoriels & Guides Admin', 'Admin Guides & Playbooks')}</h3>
          <div className="grid grid-cols-3 gap-2.5 caption-5">
            {[
              { title: t('Guide IAM & RBAC', 'IAM & RBAC Guide'), dur: '3:45', target: 'admin-roles' as AdminTab },
              { title: t('Sécuriser les cartes', 'Securing Cards'), dur: '5:20', target: 'admin-cards' as AdminTab },
              { title: t('Audit Canary', 'Canary Audit'), dur: '4:12', target: 'admin-audit' as AdminTab },
            ].map((g) => (
              <button
                key={g.title}
                type="button"
                onClick={() => onNavigate(g.target)}
                className="p-2.5 rounded-2xl border border-obsidian-700/60 bg-obsidian-950/60 hover:border-gold-400 text-left space-y-2 cursor-pointer"
              >
                <div className="h-14 rounded-xl bg-gradient-to-br from-[#2B2113] to-[#7D5D28] flex items-center justify-center relative">
                  <PlayCircle className="h-6 w-6 text-[#FFF8E8]" weight="fill" />
                  <span className="absolute bottom-1 right-1 text-[9px] bg-black/70 text-white px-1 rounded">{g.dur}</span>
                </div>
                <div className="font-semibold text-platinum-50 leading-tight">{g.title}</div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-3 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-500" weight="fill" />
            <h3 className="title-4 font-semibold text-platinum-50">{t('Statut du Service', 'Service Health')}</h3>
          </div>
          <div className="space-y-1.5 caption-5">
            {healthSnapshots.map((s) => (
              <div key={s.id} className="flex items-center justify-between">
                <span className="text-platinum-200 truncate">{t(s.labelFr, s.labelEn)}</span>
                <span className={s.status === 'UP' ? 'text-emerald-500 font-semibold' : 'text-amber-500 font-semibold'}>
                  {s.status === 'UP' ? t('Opérationnel', 'Operational') : s.status}
                </span>
              </div>
            ))}
          </div>
          <div className="h-12 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[{ v: 98 }, { v: 99 }, { v: 99 }, { v: 100 }, { v: 100 }]}>
                <Area type="monotone" dataKey="v" stroke="#10B981" strokeWidth={2} fill="rgba(16,185,129,0.2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="lg:col-span-4 flex">
          <AdminPremiumBanner
            badgeText="Support Premium"
            subtitle={t('Une assistance d’exception dédiée aux administrateurs OmniPay.', 'Priority escalation and dedicated engineering support for OmniPay Admins.')}
            ctaLabel={t('Voir Paramètres API', 'Inspect API Settings')}
            artworkSrc={shieldPodiumImg}
            onAction={() => onNavigate('admin-settings')}
            className="w-full"
          />
        </div>
      </div>

      {/* Live Support Ticket Modal */}
      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Escalade Support Admin', 'Admin Support Ticket')}</DialogTitle>
            <DialogDescription>{t('Enregistrez un ticket prioritaire dans le registre Support.', 'Log a priority support escalation ticket.')}</DialogDescription>
          </DialogHeader>
          <textarea
            rows={4}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={t('Décrivez votre demande technique ou conformité...', 'Describe your technical or compliance request...')}
            className="w-full p-3 rounded-xl border border-obsidian-700 bg-obsidian-950 text-platinum-50 caption-4"
          />
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setChatOpen(false)}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button variant="primary" size="sm" onClick={handleSubmitTicket}>
              <PaperPlaneTilt className="h-4 w-4" />
              <span>{t('Envoyer', 'Submit')}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
