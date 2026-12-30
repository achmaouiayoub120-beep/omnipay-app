import {
  GearSix,
  Globe,
  WifiHigh,
  Money,
  Gauge,
  CaretRight,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { CardControlKey, CardDTO } from '../cards.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CardControlsPanelProps {
  card: CardDTO;
  canManage: boolean;
  onToggleControl: (key: CardControlKey, label: string) => void;
  onEditLimit: () => void;
}

export function CardControlsPanel({
  card,
  canManage,
  onToggleControl,
  onEditLimit,
}: CardControlsPanelProps) {
  const { t } = useI18n();

  const spendLimit = Math.max(1, card.monthlySpendLimitMinor);
  const spendPct = Math.min(100, Math.round((card.currentMonthSpentMinor / spendLimit) * 100));

  const toggles: { key: CardControlKey; label: string; icon: typeof Globe; enabled: boolean }[] = [
    {
      key: 'onlinePaymentsEnabled',
      label: t('Paiements en ligne', 'Online payments'),
      icon: Globe,
      enabled: card.onlinePaymentsEnabled ?? true,
    },
    {
      key: 'contactlessEnabled',
      label: t('Paiements sans contact', 'Contactless payments'),
      icon: WifiHigh,
      enabled: card.contactlessEnabled,
    },
    {
      key: 'atmWithdrawalsEnabled',
      label: t('Retraits ATM', 'ATM withdrawals'),
      icon: Money,
      enabled: card.atmWithdrawalsEnabled ?? true,
    },
  ];

  return (
    <Card className="p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center gap-2">
        <span className="h-7 w-7 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
          <GearSix className="h-4 w-4" />
        </span>
        <h2 className="title-4 font-semibold text-platinum-50">
          {t('Contrôles de la carte', 'Card controls')}
        </h2>
      </div>

      <div className="divide-y divide-obsidian-700/45">
        {toggles.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.key} className="py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 caption-4 text-platinum-100">
                <Icon className="h-4 w-4 text-platinum-400 shrink-0" />
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.enabled}
                  aria-label={item.label}
                  disabled={!canManage}
                  onClick={() => onToggleControl(item.key, item.label)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer disabled:opacity-45 ${
                    item.enabled ? 'bg-[#94702D]' : 'bg-obsidian-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      item.enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
                <CaretRight className="h-3.5 w-3.5 text-platinum-400" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Plafond de paiement + Gold Progress Bar */}
      <div className="pt-1 space-y-2">
        <button
          type="button"
          disabled={!canManage}
          onClick={onEditLimit}
          className="w-full flex items-center justify-between gap-2 caption-4 hover:text-gold-400 transition-colors cursor-pointer disabled:cursor-default"
        >
          <span className="flex items-center gap-2 text-platinum-200">
            <Gauge className="h-4 w-4 text-gold-400 shrink-0" />
            <span>{t('Plafond de paiement', 'Spending limit')}</span>
          </span>
          <span className="font-mono font-semibold text-platinum-50">
            {formatMinorToCurrency(spendLimit)}{' '}
            <span className="font-sans font-normal caption-5 text-platinum-400">
              {t('/ mois', '/ mo')}
            </span>
          </span>
        </button>

        <div className="h-2 w-full rounded-full bg-obsidian-950 border border-obsidian-700/70 overflow-hidden">
          <div
            className="h-full rounded-full champagne-button-surface transition-all duration-500"
            style={{ width: `${spendPct}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
