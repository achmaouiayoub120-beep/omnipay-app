import { useState } from 'react';
import {
  Headset,
  Phone,
  EnvelopeSimple,
  BookOpen,
  VideoCamera,
  ShieldCheck,
  Question,
  CheckCircle,
  Clock,
  MapPin,
  PaperPlaneTilt,
  CaretRight,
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
import { useSettingsStore, SupportTicket } from '@/features/settings/settings.store';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { toast } from '@/shared/ui/toast/toast.store';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface SupportPageProps {
  username: string;
  onNavigate: (tab: NavTab) => void;
}

export function SupportPage({ username, onNavigate }: SupportPageProps) {
  const { lang, t } = useI18n();
  const { tickets, createSupportTicket } = useSettingsStore();

  const [chatOpen, setChatOpen] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [resourceDialog, setResourceDialog] = useState<'guides' | 'videos' | 'security' | 'faq' | null>(null);

  const handleSendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) return;
    const created = createSupportTicket(ticketSubject.trim(), ticketMessage.trim());
    void notifyTelegram(
      username,
      `Nouvelle demande Support ${created.id} : ${created.subjectFr} — "${ticketMessage.trim()}"`,
      'SUPPORT CLIENT'
    );
    setTicketSubject('');
    setTicketMessage('');
    setChatOpen(false);
    toast.success(t('Demande envoyée', 'Request submitted'), `${created.id} — ${t('Notification transmise à l’équipe.', 'Notification sent to support team.')}`);
  };

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER */}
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
              <span className="text-platinum-50 font-medium">Support</span>
            </div>
            <h1 className="heading-4 text-platinum-50 flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <Headset className="h-5 w-5" weight="fill" />
              </span>
              <span>{t('Support & Assistance', 'Support & Assistance')}</span>
            </h1>
            <p className="caption-2 text-platinum-300">
              {t('Nous sommes là pour vous aider, à tout moment.', 'We are here to assist you at any time.')}
            </p>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-[#C5A15A]/30 text-right italic title-4 text-platinum-50">
            {t('Votre confiance, notre priorité.', 'Your trust, our priority.')}
          </div>
        </div>
      </section>

      {/* 2. TOP 4 CONTACT CHANNELS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between">
            <div className="h-11 w-11 rounded-2xl bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
              <Headset className="h-5 w-5" />
            </div>
            <span className="caption-5 text-emerald-500 font-semibold">● {t('En ligne', 'Online')}</span>
          </div>
          <div>
            <h2 className="title-4 font-semibold text-platinum-50">{t('Assistance 24/7', '24/7 Support')}</h2>
            <p className="caption-5 text-platinum-400">{t('Chat en direct avec notre équipe', 'Live chat with our concierge')}</p>
          </div>
          <button type="button" onClick={() => setChatOpen(true)} className="w-full py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer">
            {t('Démarrer un chat →', 'Start a chat →')}
          </button>
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="h-11 w-11 rounded-2xl bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="title-4 font-semibold text-platinum-50">{t('Appel Gratuit', 'Toll-Free Call')}</h2>
            <p className="caption-4 font-mono text-platinum-200">+212 5 22 00 00 00</p>
            <p className="caption-5 text-platinum-400">{t('Disponible 24h/24', 'Available 24/7')}</p>
          </div>
          <button
            type="button"
            onClick={() => toast.info(t('Ligne directe VIP', 'VIP Direct Line'), '+212 5 22 00 00 00')}
            className="w-full py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer"
          >
            {t('Appeler →', 'Call →')}
          </button>
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="h-11 w-11 rounded-2xl bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
            <EnvelopeSimple className="h-5 w-5" />
          </div>
          <div>
            <h2 className="title-4 font-semibold text-platinum-50">{t('Support par Email', 'Email Support')}</h2>
            <p className="caption-4 text-platinum-200">support@omnipay.ma</p>
            <p className="caption-5 text-platinum-400">{t('Réponse sous 2h', 'Reply within 2 hours')}</p>
          </div>
          <button type="button" onClick={() => setChatOpen(true)} className="w-full py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer">
            {t('Envoyer un email →', 'Send an email →')}
          </button>
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-4">
          <div className="h-11 w-11 rounded-2xl bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="title-4 font-semibold text-platinum-50">{t('Centre d’Aide', 'Help Center')}</h2>
            <p className="caption-5 text-platinum-400">{t('FAQ, guides et tutoriels', 'FAQ, guides & tutorials')}</p>
          </div>
          <button type="button" onClick={() => setResourceDialog('faq')} className="w-full py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer">
            {t('Consulter la FAQ →', 'Browse FAQ →')}
          </button>
        </Card>
      </div>

      {/* 3. MIDDLE: Ressources utiles (7/12) + Suivi de vos demandes (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="title-3 font-semibold text-platinum-50 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-gold-400" />
              <span>{t('Ressources utiles', 'Helpful resources')}</span>
            </h3>
            <button type="button" onClick={() => setResourceDialog('guides')} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              {t('Voir tout →', 'View all →')}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'guides' as const, icon: BookOpen, title: t('Guides d’utilisation', 'User guides'), cta: t('Accéder →', 'Open →') },
              { id: 'videos' as const, icon: VideoCamera, title: t('Tutoriels vidéo', 'Video tutorials'), cta: t('Regarder →', 'Watch →') },
              { id: 'security' as const, icon: ShieldCheck, title: t('Conseils de sécurité', 'Security tips'), cta: t('Lire →', 'Read →') },
              { id: 'faq' as const, icon: Question, title: t('Questions fréquentes', 'FAQ'), cta: t('Consulter →', 'View →') },
            ].map((res) => {
              const Icon = res.icon;
              return (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => setResourceDialog(res.id)}
                  className="p-4 rounded-2xl bg-obsidian-950/60 border border-obsidian-700/60 hover:border-gold-400/45 flex flex-col items-center text-center justify-between gap-3 cursor-pointer transition-colors"
                >
                  <div className="h-11 w-11 rounded-2xl bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
                    <Icon className="h-5 w-5" weight="duotone" />
                  </div>
                  <div className="caption-4 font-semibold text-platinum-50">{res.title}</div>
                  <span className="px-3 py-1 rounded-full bg-obsidian-900 border border-obsidian-700 caption-5 text-platinum-200">{res.cta}</span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="title-3 font-semibold text-platinum-50">{t('Suivi de vos demandes', 'Request tracking')}</h3>
            <button type="button" onClick={() => setChatOpen(true)} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              + {t('Nouveau ticket', 'New ticket')}
            </button>
          </div>

          <div className="space-y-2.5">
            {tickets.slice(0, 3).map((tkt) => (
              <button
                key={tkt.id}
                type="button"
                onClick={() => setSelectedTicket(tkt)}
                className="w-full p-3 rounded-xl bg-obsidian-950/60 hover:bg-obsidian-800/60 border border-obsidian-700/60 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {tkt.status === 'RESOLVED' ? (
                    <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" weight="fill" />
                  ) : (
                    <Clock className="h-5 w-5 text-gold-400 shrink-0" weight="fill" />
                  )}
                  <div className="min-w-0">
                    <div className="caption-4 font-semibold text-platinum-50">{tkt.id}</div>
                    <div className="caption-5 text-platinum-400 truncate">
                      {lang === 'en' ? tkt.subjectEn : tkt.subjectFr}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 caption-5 text-platinum-400">
                  <span>{tkt.dateLabel}</span>
                  <CaretRight className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* 4. BOTTOM: OmniPay Premium Support (7/12) + Contactez-nous HQ (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div
          className="lg:col-span-7 rounded-2xl border border-[#C5A15A]/45 p-6 text-[#FFF8E8] flex items-center justify-between gap-4 shadow-elevation-2"
          style={{ background: 'linear-gradient(128deg, #1E1911 0%, #3A2C18 55%, #7D5D28 100%)' }}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <img
                src={logoImg}
                alt="OmniPay"
                className="h-7 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]"
              />
              <span className="px-2.5 py-0.5 rounded-full border border-[#F5E6C4]/45 bg-[#C5A15A]/25 caption-5 font-semibold uppercase tracking-wider text-[#FFF8E8]">
                Premium Support
              </span>
            </div>
            <p className="caption-4 text-[#EEDCB8]">
              {t('Un accompagnement personnalisé pour une expérience d’exception.', 'Dedicated private concierge support for an exceptional experience.')}
            </p>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="mt-1 px-4 py-1.5 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer"
            >
              {t('Contacter un conseiller →', 'Message concierge →')}
            </button>
          </div>
          <Headset className="h-14 w-14 text-[#F5E6C4]/50 shrink-0 hidden sm:block" weight="duotone" />
        </div>

        <Card className="lg:col-span-5 p-6 flex items-center justify-between gap-4">
          <div className="space-y-2.5">
            <h3 className="title-4 font-semibold text-platinum-50">{t('Contactez-nous', 'Contact us')}</h3>
            <div className="flex items-start gap-2 caption-4 text-platinum-300">
              <MapPin className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-platinum-50">{t('Siège Social', 'Headquarters')}</div>
                <div className="caption-5 text-platinum-400">Casablanca, Maroc</div>
              </div>
            </div>
            <div className="flex items-start gap-2 caption-4 text-platinum-300">
              <Clock className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-platinum-50">{t('Horaires', 'Hours')}</div>
                <div className="caption-5 text-platinum-400">24h/24 - 7j/7</div>
              </div>
            </div>
          </div>

          <MapPin className="h-12 w-12 text-gold-400/75 shrink-0" weight="duotone" />
        </Card>
      </div>

      {/* Live Support / Ticket Modal */}
      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Nouvelle demande d’assistance', 'New support request')}</DialogTitle>
            <DialogDescription>
              {t('Votre message est transmis en direct au canal de supervision Telegram.', 'Your message is dispatched live to our Telegram support desk.')}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSendTicket} className="space-y-3 py-2">
            <input
              required
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder={t('Objet de la demande', 'Request subject')}
              className="w-full h-10 rounded-xl bg-obsidian-950 border border-obsidian-700 px-3 text-platinum-50"
            />
            <textarea
              required
              rows={4}
              value={ticketMessage}
              onChange={(e) => setTicketMessage(e.target.value)}
              placeholder={t('Décrivez votre besoin bancaire...', 'Describe your banking question...')}
              className="w-full rounded-xl bg-obsidian-950 border border-obsidian-700 p-3 text-platinum-50"
            />
            <DialogFooter>
              <Button type="button" variant="ghost" size="sm" onClick={() => setChatOpen(false)}>{t('Annuler', 'Cancel')}</Button>
              <Button type="submit" variant="primary" size="sm">
                <PaperPlaneTilt className="h-4 w-4" />
                <span>{t('Envoyer', 'Send')}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Ticket Detail Modal */}
      <Dialog open={selectedTicket !== null} onOpenChange={(o) => !o && setSelectedTicket(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedTicket?.id}</DialogTitle>
            <DialogDescription>
              {lang === 'en' ? selectedTicket?.subjectEn : selectedTicket?.subjectFr}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2 max-h-60 overflow-y-auto">
            {selectedTicket?.messages.map((m, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-obsidian-950 border border-obsidian-700/70 caption-4">
                <div className="flex justify-between caption-5 text-gold-400 mb-1">
                  <span>{m.sender === 'agent' ? 'OmniPay Concierge' : username}</span>
                  <span>{m.time}</span>
                </div>
                <p className="text-platinum-200">{m.text}</p>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setSelectedTicket(null)}>{t('Fermer', 'Close')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Helpful Resource Modal */}
      <Dialog open={resourceDialog !== null} onOpenChange={(o) => !o && setResourceDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {resourceDialog === 'faq'
                ? t('Questions fréquentes', 'Frequently Asked Questions')
                : resourceDialog === 'security'
                ? t('Conseils de sécurité Zero-Trust', 'Zero-Trust Security Tips')
                : t('Centre de documentation OmniPay', 'OmniPay Documentation Hub')}
            </DialogTitle>
            <DialogDescription>
              {t(
                'Toutes les opérations critiques sont vérifiées par double facteur MFA / Telegram SCA et clé d’idempotence unique.',
                'All sensitive operations are protected by two-factor MFA / Telegram SCA and unique idempotency keys.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setResourceDialog(null)}>{t('Fermer', 'Close')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
