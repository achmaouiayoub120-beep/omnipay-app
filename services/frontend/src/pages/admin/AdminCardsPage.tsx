import { useState } from 'react';
import { CreditCard, ShieldCheck, Snowflake, Flame, SlidersHorizontal, Info } from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useCardsStore } from '@/features/cards/cards.store';
import { CardCarousel } from '@/features/cards/components/CardCarousel';
import { CardDetailsPanel } from '@/features/cards/components/CardDetailsPanel';
import { CardControlsPanel } from '@/features/cards/components/CardControlsPanel';
import { CardSpendingAnalytics } from '@/features/cards/components/CardSpendingAnalytics';
import { CardTransactionHistory } from '@/features/cards/components/CardTransactionHistory';
import { AdminPremiumBanner } from '@/features/admin/components/AdminPremiumBanner';
import { AdminTab } from '@/features/admin/admin.types';
import { Transaction } from '@/features/transactions/transactions.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { toast } from '@/shared/ui/toast/toast.store';
import shieldPodiumImg from '@/assets/admin/admin-shield-podium.jpg';

export interface AdminCardsPageProps {
  transactions: Transaction[];
  onNavigate: (tab: AdminTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export function AdminCardsPage({
  transactions,
  onNavigate,
  onSelectTransaction,
}: AdminCardsPageProps) {
  const { t } = useI18n();
  const {
    cards,
    revealedCardId,
    revealTimeRemaining,
    toggleFreeze,
    toggleControl,
    updateLimits,
    revealPan,
    hidePan,
  } = useCardsStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIdx = Math.min(activeIndex, Math.max(0, cards.length - 1));
  const activeCard = cards[safeIdx] || cards[0];

  return (
    <div className="space-y-6">
      {/* 1. 3D ADMIN CARD CAROUSEL STAGE */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900/95 p-5 sm:p-7 shadow-elevation-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(235, 215, 182, 0.42) 0%, rgba(197, 161, 90, 0.14) 50%, transparent 78%)',
          }}
        />

        <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
          <div>
            <div className="caption-5 text-platinum-400">
              <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
                Admin
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Cartes Bancaires', 'Bank Cards')}</span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="h-9 w-9 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <CreditCard className="h-5 w-5" weight="duotone" />
              </span>
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('Supervision des Cartes 3D', 'Admin Card Governance')}
                </h1>
                <p className="caption-4 text-platinum-300">
                  {t('Contrôlez les cartes Visa/Mastercard/Amex, plafonds et statuts de sécurité.', 'Inspect cardholders, online/NFC/ATM flags, and monthly caps.')}
                </p>
              </div>
            </div>
          </div>

          <div className="px-4 py-2 rounded-2xl champagne-button-surface flex items-center gap-2.5 self-start">
            <ShieldCheck className="h-5 w-5 shrink-0" weight="fill" />
            <div className="leading-tight">
              <div className="caption-4 font-bold">{cards.filter((c) => !c.isFrozen).length}/{cards.length}</div>
              <div className="text-[11px]">{t('Cartes Actives', 'Active Cards')}</div>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <CardCarousel
            cards={cards}
            activeIndex={safeIdx}
            revealedCardId={revealedCardId}
            onSelectIndex={setActiveIndex}
          />
        </div>
      </section>

      <div className="px-4 py-2.5 rounded-2xl border border-[#C5A15A]/30 bg-obsidian-900/90 flex items-center gap-2 caption-5 text-platinum-300">
        <Info className="h-4 w-4 text-gold-400 shrink-0" />
        <span>
          {t(
            'Les commandes de gel, plafonds et canaux (En ligne / NFC / ATM) agissent sur le magasin frontend Zero-Trust ; la persistance multi-titulaires requiert un microservice /api/admin/cards.',
            'Card freeze, caps, and channel toggles run on the frontend store; cross-user persistence requires a dedicated /api/admin/cards microservice.'
          )}
        </span>
      </div>

      {/* 2. DYNAMIC PANELS FOR SELECTED CARD */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.18fr_1fr_1fr] gap-5 items-stretch">
        <CardDetailsPanel
          card={activeCard}
          canManage={true}
          isRevealed={revealedCardId === activeCard.id}
          revealTimeRemaining={revealTimeRemaining}
          onToggleReveal={() => (revealedCardId === activeCard.id ? hidePan() : revealPan(activeCard.id))}
          onRequestFreezeToggle={() => {
            toggleFreeze(activeCard.id);
            toast.info(`•••• ${activeCard.lastFour}`, activeCard.isFrozen ? t('Carte réactivée', 'Reactivated') : t('Carte suspendue', 'Frozen'));
          }}
          onViewDetails={() => onNavigate('admin-transactions')}
        />

        <CardControlsPanel
          card={activeCard}
          canManage={true}
          onToggleControl={(key, label) => {
            toggleControl(activeCard.id, key);
            toast.info(label, t('Paramètre de carte mis à jour.', 'Card control updated.'));
          }}
          onEditLimit={() => {
            const nextLimit = activeCard.monthlySpendLimitMinor + 100000;
            updateLimits(activeCard.id, nextLimit, activeCard.monthlyWithdrawalLimitMinor ?? 200000);
            toast.success(t('Plafond relevé (+1 000 $)', 'Monthly cap raised (+$1,000)'), formatMinorToCurrency(nextLimit));
          }}
        />

        <CardSpendingAnalytics
          card={activeCard}
          onViewAnalytics={() => onNavigate('admin-analytics')}
        />
      </div>

      {/* 3. CARD DIRECTORY TABLE (SELECT ANY CARD DIRECTLY INTO 3D STAGE) */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="title-4 font-semibold text-platinum-50">
            {t('Répertoire Complet des Cartes', 'Full Card Directory')}
          </h2>
          <span className="caption-5 text-platinum-400">
            {t('Cliquez sur une ligne pour la centrer dans le carrousel 3D', 'Click any row to focus it in the 3D carousel')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-obsidian-700/60 caption-5 text-platinum-400">
                <th className="py-2 pr-3">{t('Titulaire', 'Holder')}</th>
                <th className="py-2 px-3">{t('Réseau & Numéro', 'Network & Number')}</th>
                <th className="py-2 px-3">{t('Plafond mensuel', 'Monthly Cap')}</th>
                <th className="py-2 px-3">{t('Statut', 'Status')}</th>
                <th className="py-2 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-700/40 caption-4">
              {cards.map((c, idx) => (
                <tr
                  key={c.id}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer transition-colors ${idx === safeIdx ? 'bg-gold-400/10' : 'hover:bg-obsidian-950/40'}`}
                >
                  <td className="py-2.5 pr-3 font-semibold text-platinum-50">{c.cardholderName}</td>
                  <td className="py-2.5 px-3 font-mono text-platinum-200">
                    {c.tierLabel} · •••• {c.lastFour}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-platinum-50 tabular-nums">
                    {formatMinorToCurrency(c.monthlySpendLimitMinor)}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={c.isFrozen ? 'text-crimson-500 font-semibold' : 'text-emerald-500 font-semibold'}>
                      {c.isFrozen ? t('Gelée', 'Frozen') : t('Active', 'Active')}
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFreeze(c.id);
                          toast.info(`•••• ${c.lastFour}`, c.isFrozen ? t('Réactivée', 'Unfrozen') : t('Suspendue', 'Suspended'));
                        }}
                        className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center cursor-pointer"
                        title={c.isFrozen ? t('Réactiver', 'Activate') : t('Suspendre', 'Suspend')}
                      >
                        {c.isFrozen ? <Flame className="h-3.5 w-3.5 text-amber-500" /> : <Snowflake className="h-3.5 w-3.5 text-sky-400" />}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveIndex(idx);
                        }}
                        className="h-7 w-7 rounded-full border border-obsidian-700/60 flex items-center justify-center text-gold-400 cursor-pointer"
                        title={t('Ajuster contrôles', 'Inspect controls')}
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 4. BOTTOM ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6">
          <CardTransactionHistory
            transactions={transactions}
            cardLastFour={activeCard.lastFour}
            onSelectTransaction={onSelectTransaction}
            onViewAll={() => onNavigate('admin-transactions')}
          />
        </div>
        <div className="lg:col-span-6 flex">
          <AdminPremiumBanner
            badgeText="Card Vault Pro"
            subtitle={t('Supervision cryptographique des cartes physiques et virtuelles Zero-Trust.', 'Cryptographic supervision for physical and virtual Zero-Trust cards.')}
            ctaLabel={t('Sécurité & Politiques', 'Security Policies')}
            artworkSrc={shieldPodiumImg}
            onAction={() => onNavigate('admin-security')}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
