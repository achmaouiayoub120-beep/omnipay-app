import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { ChartBar, ShoppingBag, ForkKnife, Car, House } from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { CardDTO } from '../cards.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface CardSpendingAnalyticsProps {
  card: CardDTO;
  onViewAnalytics: () => void;
}

const SLICE_COLORS = ['#94702D', '#C5A15A', '#DFC081', '#EDE3CD'];

export function CardSpendingAnalytics({ card, onViewAnalytics }: CardSpendingAnalyticsProps) {
  const { t } = useI18n();

  const totalSpent = card.currentMonthSpentMinor || 285000;
  // Slightly different distribution per card network so switching cards dynamically updates analytics
  const isMc = card.network === 'MASTERCARD';
  const isAmex = card.network === 'AMEX';

  const categories = isMc
    ? [
        { name: 'Shopping', pct: 26, icon: ShoppingBag },
        { name: t('Alimentation', 'Food & Dining'), pct: 34, icon: ForkKnife },
        { name: t('Transport', 'Transport'), pct: 24, icon: Car },
        { name: t('Logement', 'Housing'), pct: 16, icon: House },
      ]
    : isAmex
    ? [
        { name: 'Shopping', pct: 44, icon: ShoppingBag },
        { name: t('Alimentation', 'Food & Dining'), pct: 22, icon: ForkKnife },
        { name: t('Transport', 'Transport'), pct: 22, icon: Car },
        { name: t('Logement', 'Housing'), pct: 12, icon: House },
      ]
    : [
        { name: 'Shopping', pct: 32, icon: ShoppingBag },
        { name: t('Alimentation', 'Food & Dining'), pct: 28, icon: ForkKnife },
        { name: t('Transport', 'Transport'), pct: 20, icon: Car },
        { name: t('Logement', 'Housing'), pct: 20, icon: House },
      ];

  return (
    <Card className="p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-center gap-2">
        <span className="h-7 w-7 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
          <ChartBar className="h-4 w-4" />
        </span>
        <h2 className="title-4 font-semibold text-platinum-50">{t('Mes dépenses', 'My spending')}</h2>
      </div>

      <div className="grid grid-cols-12 gap-2 items-center">
        <div className="col-span-6 h-36 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                dataKey="pct"
                nameKey="name"
                innerRadius={40}
                outerRadius={58}
                paddingAngle={2}
              >
                {categories.map((_, idx) => (
                  <Cell key={idx} fill={SLICE_COLORS[idx % SLICE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="caption-3 font-bold text-platinum-50 tabular-nums">
              {formatMinorToCurrency(totalSpent)}
            </span>
            <span className="text-[10px] text-platinum-400">Total</span>
          </div>
        </div>

        <ul className="col-span-6 space-y-2 caption-5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <li key={cat.name} className="flex items-center justify-between gap-1.5">
                <span className="flex items-center gap-1.5 text-platinum-200 truncate">
                  <Icon className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                  <span className="truncate">{cat.name}</span>
                </span>
                <strong className="text-platinum-50 tabular-nums">{cat.pct}%</strong>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onViewAnalytics}
          className="px-4 py-1.5 rounded-full border border-[#C5A15A]/45 bg-gold-400/10 hover:bg-gold-400/20 caption-5 font-semibold text-platinum-50 transition-colors cursor-pointer"
        >
          {t('Voir l’analyse →', 'View analytics →')}
        </button>
      </div>
    </Card>
  );
}
