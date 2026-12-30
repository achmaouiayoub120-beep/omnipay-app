import {
  CreditCard,
  ShoppingBag,
  GasPump,
  ArrowsLeftRight,
  CaretRight,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { Transaction } from '@/features/transactions/transactions.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CardTransactionHistoryProps {
  transactions: Transaction[];
  cardLastFour: string;
  onSelectTransaction: (tx: Transaction) => void;
  onViewAll: () => void;
}

export function CardTransactionHistory({
  transactions,
  cardLastFour,
  onSelectTransaction,
  onViewAll,
}: CardTransactionHistoryProps) {
  const { locale, t } = useI18n();
  const visibleRows = transactions.slice(0, 3);

  return (
    <Card className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
            <CreditCard className="h-4 w-4" />
          </span>
          <h2 className="title-4 font-semibold text-platinum-50">
            {t('Historique des transactions (carte)', 'Card transaction history')}{' '}
            <span className="caption-5 font-mono text-platinum-400">•••• {cardLastFour}</span>
          </h2>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="caption-5 text-gold-400 hover:underline font-medium cursor-pointer"
        >
          {t('Voir tout →', 'View all →')}
        </button>
      </div>

      <div className="divide-y divide-obsidian-700/45">
        {visibleRows.length === 0 ? (
          <div className="py-6 text-center caption-4 text-platinum-400">
            {t('Aucune opération récente enregistrée pour cette carte.', 'No recent transactions recorded for this card.')}
          </div>
        ) : (
          visibleRows.map((tx, idx) => {
            const Icon = idx === 0 ? ShoppingBag : idx === 1 ? GasPump : ArrowsLeftRight;
            const d = new Date(tx.createdAt);
            const isCredit = tx.direction === 'CREDIT';
            return (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full py-3 px-2 rounded-xl hover:bg-obsidian-800/45 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-full bg-obsidian-950 border border-obsidian-700/70 flex items-center justify-center text-platinum-200 shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="caption-3 font-semibold text-platinum-50 truncate">
                      {tx.counterpartyName}
                    </div>
                    <div className="caption-5 text-platinum-400">
                      {d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })} ·{' '}
                      {d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums caption-3 font-semibold ${
                      isCredit ? 'text-emerald-500' : 'text-crimson-500'
                    }`}
                  >
                    {isCredit ? '+' : '-'} {formatMinorToCurrency(tx.amountMinor)}
                  </span>
                  <CaretRight className="h-3.5 w-3.5 text-platinum-400" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </Card>
  );
}
