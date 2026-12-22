import { useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, Plus } from '@phosphor-icons/react';
import {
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
import { useCardsStore } from '@/features/cards/cards.store';
import { CardControlKey, CardType } from '@/features/cards/cards.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { Transaction } from '@/features/transactions/transactions.types';
import { CardCarousel } from '@/features/cards/components/CardCarousel';
import { CardDetailsPanel } from '@/features/cards/components/CardDetailsPanel';
import { CardControlsPanel } from '@/features/cards/components/CardControlsPanel';
import { CardSpendingAnalytics } from '@/features/cards/components/CardSpendingAnalytics';
import { CardTransactionHistory } from '@/features/cards/components/CardTransactionHistory';
import { PremiumPromotionBanner } from '@/features/cards/components/PremiumPromotionBanner';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { toast } from '@/shared/ui/toast/toast.store';

export interface CardsPageProps {
  fullName: string;
  canManage: boolean;
  transactions: Transaction[];
  onNavigate: (tab: NavTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export function CardsPage({
  fullName,
  canManage,
  transactions,
  onNavigate,
  onSelectTransaction,
}: CardsPageProps) {
  const { t } = useI18n();
  const {
    cards,
    revealedCardId,
    revealTimeRemaining,
    toggleFreeze,
    toggleControl,
    updateLimits,
    requestNewCard,
    revealPan,
    hidePan,
    decrementRevealTimer,
  } = useCardsStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const [limitsModalOpen, setLimitsModalOpen] = useState(false);
  const [freezeConfirmOpen, setFreezeConfirmOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [newCardModalOpen, setNewCardModalOpen] = useState(false);
  const [newCardType, setNewCardType] = useState<CardType>('VIRTUAL_GLASS');
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);

  const safeIdx = Math.min(activeIndex, Math.max(0, cards.length - 1));
  const activeCard = cards[safeIdx] || cards[0];

  const [draftPayLimit, setDraftPayLimit] = useState(
    String(Math.round((activeCard?.monthlySpendLimitMinor || 500000) / 100))
  );
  const [draftAtmLimit, setDraftAtmLimit] = useState(
    String(Math.round((activeCard?.monthlyWithdrawalLimitMinor || 200000) / 100))
  );

  useEffect(() => {
    if (!revealedCardId) return;
    const timer = setInterval(() => {
      decrementRevealTimer();
    }, 1000);
    return () => clearInterval(timer);
  }, [revealedCardId, decrementRevealTimer]);

  const handleToggleReveal = () => {
    if (!canManage || activeCard.isFrozen) return;
    if (revealedCardId === activeCard.id) {
      hidePan();
    } else {
      revealPan(activeCard.id);
      void notifyTelegram(
        activeCard.cardholderName,
        `Affichage sécurisé (10s) du numéro de carte •••• ${activeCard.lastFour}.`,
        'SÉCURITÉ CARTE'
      );
    }
  };

  const handleConfirmFreeze = () => {
    const nextFrozen = !activeCard.isFrozen;
    toggleFreeze(activeCard.id);
    setFreezeConfirmOpen(false);
    toast.info(
      nextFrozen ? t('Carte gelée', 'Card frozen') : t('Carte réactivée', 'Card reactivated'),
      `•••• ${activeCard.lastFour}`
    );
    void notifyTelegram(
      activeCard.cardholderName,
      nextFrozen
        ? `Carte •••• ${activeCard.lastFour} gelée temporairement par le titulaire.`
        : `Carte •••• ${activeCard.lastFour} réactivée par le titulaire.`,
      'CARTE BANCAIRE'
    );
  };

  const handleToggleControl = (key: CardControlKey, label: string) => {
    if (!canManage) return;
    toggleControl(activeCard.id, key);
    toast.info(label, t('Paramètre de sécurité mis à jour.', 'Security setting updated.'));
  };

  const openLimitsModal = () => {
    setDraftPayLimit(String(Math.round(activeCard.monthlySpendLimitMinor / 100)));
    setDraftAtmLimit(String(Math.round((activeCard.monthlyWithdrawalLimitMinor ?? 200000) / 100)));
    setLimitsModalOpen(true);
  };

  const handleSaveLimits = () => {
    const payMinor = Math.max(10000, Math.round(Number(draftPayLimit || 0) * 100));
    const atmMinor = Math.max(0, Math.round(Number(draftAtmLimit || 0) * 100));
    updateLimits(activeCard.id, payMinor, atmMinor);
    setLimitsModalOpen(false);
    toast.success(
      t('Plafonds mis à jour', 'Limits updated'),
      `${formatMinorToCurrency(payMinor)} ${t('/ mois', '/ mo')}`
    );
  };

  const handleCreateCard = () => {
    const created = requestNewCard(fullName, newCardType);
    setActiveIndex(0);
    setNewCardModalOpen(false);
    toast.success(
      t('Nouvelle carte émise', 'New card issued'),
      `•••• ${created.lastFour}`
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. LUXURY 3D CAROUSEL STAGE SECTION (Matches reference screenshot) */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900/95 p-5 sm:p-7 shadow-elevation-2">
        {/* Soft radial champagne aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(235, 215, 182, 0.42) 0%, rgba(197, 161, 90, 0.14) 50%, transparent 78%)',
          }}
        />

        {/* Header Row: Breadcrumb + Title Left | 100% Badge Right */}
        <div className="relative z-20 flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
          <div className="space-y-1">
            <div className="caption-5 text-platinum-400">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="hover:text-gold-400 cursor-pointer"
              >
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Cartes', 'Cards')}</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="h-9 w-9 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400 shrink-0">
                <CreditCard className="h-5 w-5" weight="duotone" />
              </span>
              <div>
                <h1 className="heading-5 sm:heading-4 text-platinum-50 leading-tight">
                  {t('Mes Cartes', 'My Cards')}
                </h1>
                <p className="caption-4 text-platinum-300">
                  {t('Gérez vos cartes bancaires en toute sécurité.', 'Manage your bank cards safely.')}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start">
            {canManage && (
              <button
                type="button"
                onClick={() => setNewCardModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-obsidian-950/80 border border-[#C5A15A]/45 caption-5 font-semibold text-platinum-50 hover:border-gold-400 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-gold-400" />
                <span>{t('Nouvelle carte', 'New card')}</span>
              </button>
            )}

            <div className="px-4 py-2 rounded-2xl champagne-button-surface flex items-center gap-2.5 shadow-elevation-1">
              <ShieldCheck className="h-5 w-5 shrink-0" weight="fill" />
              <div className="leading-tight">
                <div className="caption-4 font-bold">100%</div>
                <div className="text-[11px]">{t('Cartes sécurisées', 'Secured cards')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Centerpiece Interactive 3D Bank Card Carousel */}
        <div className="relative z-10">
          <CardCarousel
            cards={cards}
            activeIndex={safeIdx}
            revealedCardId={revealedCardId}
            onSelectIndex={setActiveIndex}
          />
        </div>
      </section>

      {/* 2. EXACT 3 PANELS BENEATH CAROUSEL: Détails | Contrôles | Mes dépenses */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.18fr_1fr_1fr] gap-5 items-stretch">
        <CardDetailsPanel
          card={activeCard}
          canManage={canManage}
          isRevealed={revealedCardId === activeCard.id}
          revealTimeRemaining={revealTimeRemaining}
          onToggleReveal={handleToggleReveal}
          onRequestFreezeToggle={() => setFreezeConfirmOpen(true)}
          onViewDetails={() => setDetailsModalOpen(true)}
        />

        <CardControlsPanel
          card={activeCard}
          canManage={canManage}
          onToggleControl={handleToggleControl}
          onEditLimit={openLimitsModal}
        />

        <CardSpendingAnalytics
          card={activeCard}
          onViewAnalytics={() => onNavigate('analytics')}
        />
      </div>

      {/* 3. BOTTOM 2-PANEL ROW: Historique des transactions (carte) | OmniPay Premium Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6">
          <CardTransactionHistory
            transactions={transactions}
            cardLastFour={activeCard.lastFour}
            onSelectTransaction={onSelectTransaction}
            onViewAll={() => onNavigate('transactions')}
          />
        </div>

        <div className="lg:col-span-6">
          <PremiumPromotionBanner
            card={activeCard}
            onDiscover={() => setPremiumModalOpen(true)}
          />
        </div>
      </div>

      {/* Freeze / Unfreeze Confirmation Modal (Dangerous operation safeguard) */}
      <Dialog open={freezeConfirmOpen} onOpenChange={setFreezeConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {activeCard.isFrozen
                ? t('Réactiver cette carte ?', 'Unfreeze this card?')
                : t('Geler temporairement cette carte ?', 'Temporarily freeze this card?')}
            </DialogTitle>
            <DialogDescription>
              {activeCard.isFrozen
                ? t(
                    `La carte •••• ${activeCard.lastFour} redeviendra immédiatement utilisable.`,
                    `Card •••• ${activeCard.lastFour} will immediately accept transactions again.`
                  )
                : t(
                    `Tous les paiements et retraits sur •••• ${activeCard.lastFour} seront bloqués en temps réel.`,
                    `All payments and withdrawals on •••• ${activeCard.lastFour} will be blocked immediately.`
                  )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setFreezeConfirmOpen(false)}>
              {t('Annuler', 'Cancel')}
            </Button>
            <Button
              variant={activeCard.isFrozen ? 'primary' : 'danger'}
              size="sm"
              onClick={handleConfirmFreeze}
            >
              {activeCard.isFrozen ? t('Confirmer le dégel', 'Confirm unfreeze') : t('Confirmer le gel', 'Confirm freeze')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Card Full Details Security Modal */}
      <Dialog open={detailsModalOpen} onOpenChange={setDetailsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{activeCard.tierLabel || 'Visa Platinum'}</DialogTitle>
            <DialogDescription>
              {t('Identité cryptographique et plafonds de la carte sélectionnée.', 'Cryptographic card details and spending thresholds.')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2.5 py-2 caption-4">
            <div className="flex justify-between border-b border-obsidian-700/60 pb-2">
              <span className="text-platinum-400">{t('Titulaire', 'Cardholder')}</span>
              <strong className="text-platinum-50">{activeCard.cardholderName}</strong>
            </div>
            <div className="flex justify-between border-b border-obsidian-700/60 pb-2">
              <span className="text-platinum-400">{t('Numéro masqué', 'Masked PAN')}</span>
              <strong className="font-mono text-platinum-50">{activeCard.maskedPan}</strong>
            </div>
            <div className="flex justify-between border-b border-obsidian-700/60 pb-2">
              <span className="text-platinum-400">{t('Réseau', 'Network')}</span>
              <strong className="text-gold-400">{activeCard.network || 'VISA'}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-platinum-400">{t('Plafond mensuel', 'Monthly limit')}</span>
              <strong className="font-mono text-platinum-50">{formatMinorToCurrency(activeCard.monthlySpendLimitMinor)}</strong>
            </div>
          </div>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setDetailsModalOpen(false)}>
              {t('Fermer', 'Close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Limits Modal */}
      <Dialog open={limitsModalOpen} onOpenChange={setLimitsModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Modifier les plafonds', 'Edit card limits')}</DialogTitle>
            <DialogDescription>
              •••• {activeCard.lastFour}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label className="block space-y-1">
              <span className="caption-4 text-platinum-200">{t('Plafond paiements ($ / mois)', 'Monthly payment limit ($)')}</span>
              <input
                type="number"
                min={100}
                value={draftPayLimit}
                onChange={(e) => setDraftPayLimit(e.target.value)}
                className="w-full h-10 rounded-xl bg-obsidian-950 border border-obsidian-700 px-3 text-platinum-50"
              />
            </label>
            <label className="block space-y-1">
              <span className="caption-4 text-platinum-200">{t('Plafond retraits DAB ($ / mois)', 'Monthly ATM limit ($)')}</span>
              <input
                type="number"
                min={0}
                value={draftAtmLimit}
                onChange={(e) => setDraftAtmLimit(e.target.value)}
                className="w-full h-10 rounded-xl bg-obsidian-950 border border-obsidian-700 px-3 text-platinum-50"
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setLimitsModalOpen(false)}>{t('Annuler', 'Cancel')}</Button>
            <Button variant="primary" size="sm" onClick={handleSaveLimits}>{t('Enregistrer', 'Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request New Card Modal */}
      <Dialog open={newCardModalOpen} onOpenChange={setNewCardModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Commander une nouvelle carte', 'Request a new card')}</DialogTitle>
            <DialogDescription>
              {t('Émission instantanée dans votre portefeuille Zero-Trust.', 'Instant issuance inside your Zero-Trust wallet.')}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-3">
            {([
              { type: 'VIRTUAL_GLASS', label: t('Carte Virtuelle', 'Virtual Card') },
              { type: 'ULTRA_PLATINUM', label: t('Métal Ultra Platinum', 'Metal Ultra Platinum') },
            ] as const).map((opt) => (
              <button
                key={opt.type}
                type="button"
                onClick={() => setNewCardType(opt.type)}
                className={`p-4 rounded-xl border text-left cursor-pointer ${
                  newCardType === opt.type ? 'border-gold-400 bg-gold-400/12' : 'border-obsidian-700 bg-obsidian-950'
                }`}
              >
                <div className="caption-3 font-semibold text-platinum-50">{opt.label}</div>
              </button>
            ))}
          </div>
          <DialogFooter>
            <Button variant="ghost" size="sm" onClick={() => setNewCardModalOpen(false)}>{t('Annuler', 'Cancel')}</Button>
            <Button variant="primary" size="sm" onClick={handleCreateCard}>{t('Émettre la carte', 'Issue card')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Premium Info Modal */}
      <Dialog open={premiumModalOpen} onOpenChange={setPremiumModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>OmniPay Premium & Metal Reserve</DialogTitle>
            <DialogDescription>
              {t(
                'Bénéficiez de plafonds jusqu’à 15 000 $/mois, d’une assurance voyage internationale et de la conciergerie 24/7.',
                'Enjoy limits up to $15,000/month, global travel coverage, and 24/7 concierge assistance.'
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setPremiumModalOpen(false)}>{t('Fermer', 'Close')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
