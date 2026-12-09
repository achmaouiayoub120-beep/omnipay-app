import { CreditCard, Snowflake, Flame, Eye, EyeSlash, ArrowRight } from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { CardDTO } from '../cards.types';
import { BankCard3D } from './BankCard3D';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CardDetailsPanelProps {
  card: CardDTO;
  canManage: boolean;
  isRevealed: boolean;
  revealTimeRemaining: number;
  onToggleReveal: () => void;
  onRequestFreezeToggle: () => void;
  onViewDetails: () => void;
}

export function CardDetailsPanel({
  card,
  canManage,
  isRevealed,
  revealTimeRemaining,
  onToggleReveal,
  onRequestFreezeToggle,
  onViewDetails,
}: CardDetailsPanelProps) {
  const { t } = useI18n();

  return (
    <Card className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
            <CreditCard className="h-4 w-4" />
          </span>
          <h2 className="title-4 font-semibold text-platinum-50">
            {t('Détails de la carte', 'Card details')}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          {canManage && (
            <>
              <button
                type="button"
                onClick={onToggleReveal}
                disabled={card.isFrozen}
                title={isRevealed ? t('Masquer PAN (10s)', 'Hide PAN') : t('Révéler PAN (10s)', 'Reveal PAN (10s)')}
                aria-label={isRevealed ? t('Masquer le numéro', 'Hide number') : t('Révéler le numéro', 'Reveal number')}
                className="h-7 px-2 rounded-full border border-obsidian-700 bg-obsidian-950/70 text-platinum-200 hover:border-gold-400/50 text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-40"
              >
                {isRevealed ? <EyeSlash className="h-3.5 w-3.5 text-gold-400" /> : <Eye className="h-3.5 w-3.5 text-gold-400" />}
                {isRevealed && <span className="font-mono tabular-nums">{revealTimeRemaining}s</span>}
              </button>
              <button
                type="button"
                onClick={onRequestFreezeToggle}
                title={card.isFrozen ? t('Dégeler', 'Unfreeze') : t('Geler temporairement', 'Freeze temporarily')}
                aria-label={card.isFrozen ? t('Dégeler la carte', 'Unfreeze card') : t('Geler la carte', 'Freeze card')}
                className="h-7 w-7 rounded-full border border-obsidian-700 bg-obsidian-950/70 flex items-center justify-center text-platinum-200 hover:border-gold-400/50 cursor-pointer"
              >
                {card.isFrozen ? <Flame className="h-3.5 w-3.5 text-amber-500" /> : <Snowflake className="h-3.5 w-3.5 text-sky-400" />}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 sm:grid-cols-[minmax(154px,48%)_1fr] gap-3.5 items-center">
          <div className="w-full max-w-[220px] mx-auto sm:mx-0">
            <BankCard3D card={card} isRevealed={isRevealed} compact />
          </div>

          <div className="min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full caption-5 font-semibold border ${
                  card.isFrozen
                    ? 'bg-crimson-500/12 border-crimson-500/35 text-crimson-500'
                    : 'bg-emerald-500/12 border-emerald-500/30 text-emerald-500'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${card.isFrozen ? 'bg-crimson-500' : 'bg-emerald-500'}`} />
                <span>{card.isFrozen ? t('Gelée', 'Frozen') : t('Active', 'Active')}</span>
              </span>
            </div>

            <div className="space-y-1.5 caption-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-platinum-400 whitespace-nowrap shrink-0">{t('Titulaire :', 'Holder:')}</span>
                <strong className="text-platinum-50 truncate text-right">{card.cardholderName}</strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-platinum-400 whitespace-nowrap shrink-0">{t('Expire le :', 'Expires:')}</span>
                <strong className="font-mono text-platinum-50 whitespace-nowrap">
                  {String(card.expiryMonth).padStart(2, '0')}/{card.expiryYear}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-platinum-400 whitespace-nowrap shrink-0">{t('Type :', 'Type:')}</span>
                <strong className="text-platinum-50 truncate text-right">{card.tierLabel || 'Visa Platinum'}</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={onViewDetails}
              className="w-full py-1.5 px-3 rounded-full border border-[#C5A15A]/45 bg-gold-400/10 hover:bg-gold-400/20 caption-5 font-semibold text-platinum-50 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{t('Voir les détails', 'View details')}</span>
              <ArrowRight className="h-3 w-3 text-gold-400" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
