import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ChartPieSlice,
  ShieldCheck,
  ShoppingCart,
  ArrowsLeftRight,
  FilmSlate,
  ForkKnife,
  Car,
  ShoppingBag,
  House,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { Transaction } from '@/features/transactions/transactions.types';
import {
  AnalyticsGoldBarsArtwork,
  OmniPayPremiumPromoCard,
} from '@/shared/ui/illustrations/LuxuryBankIllustrations';

export interface AnalyticsPageProps {
  balanceMinor: number;
  monthlyInflowMinor: number;
  monthlyOutflowMinor: number;
  transactions: Transaction[];
  onNavigate: (tab: NavTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

const EXPENSE_COLORS = ['#94702D', '#C5A15A', '#DFC081', '#EBD7B6', '#D4CFC4'];

export function AnalyticsPage({
  balanceMinor,
  monthlyInflowMinor,
  monthlyOutflowMinor,
  transactions,
  onNavigate,
  onSelectTransaction,
}: AnalyticsPageProps) {
  const { locale, t } = useI18n();
  const [period, setPeriod] = useState<'1M' | '3M' | '6M' | '1A'>('6M');

  const remainingBudgetMinor = Math.max(0, 350000 - monthlyOutflowMinor);
  const budgetPct = Math.min(100, Math.round((remainingBudgetMinor / 350000) * 100));

  const financeSeries =
    period === '1M'
      ? [
          { m: 'S1', val: 1850 },
          { m: 'S2', val: 2320 },
          { m: 'S3', val: 2790 },
          { m: 'S4', val: 3140 },
        ]
      : [
          { m: t('Juin', 'Jun'), val: 720 },
          { m: t('Juil', 'Jul'), val: 1510 },
          { m: t('Août', 'Aug'), val: 1180 },
          { m: t('Sep', 'Sep'), val: 2360 },
          { m: t('Oct', 'Oct'), val: 1940 },
          { m: t('Nov', 'Nov'), val: 3420 },
        ];

  const categories = [
    { name: t('Alimentation', 'Groceries'), pct: 35, icon: ForkKnife },
    { name: t('Transport', 'Transport'), pct: 28, icon: Car },
    { name: t('Shopping', 'Shopping'), pct: 22, icon: ShoppingBag },
    { name: t('Logement', 'Housing'), pct: 15, icon: House },
    { name: t('Autres', 'Other'), pct: 10, icon: ChartPieSlice },
  ];

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900 p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 74% 50%, rgba(235,215,182,0.45) 0%, rgba(197,161,90,0.14) 45%, transparent 72%)',
          }}
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/18 border border-gold-400/35 caption-4 font-semibold text-gold-400 cursor-pointer"
            >
              <span>{t('Vue d’ensemble →', 'Overview →')}</span>
            </button>
            <h1 className="heading-4 sm:heading-3 text-platinum-50 leading-tight">
              {t('Vos analyses financières', 'Your financial analytics')}
            </h1>
            <p className="caption-2 text-platinum-300">
              {t(
                'Une vision claire et intelligente de votre activité bancaire.',
                'A clear and intelligent breakdown of your private banking activity.'
              )}
            </p>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <AnalyticsGoldBarsArtwork />
          </div>

          <div className="lg:col-span-3 flex justify-end">
            <div className="px-4 py-3 rounded-2xl champagne-button-surface flex items-center gap-2.5 shadow-elevation-1">
              <ShieldCheck className="h-5 w-5 shrink-0" weight="fill" />
              <div className="leading-tight">
                <div className="caption-3 font-bold">100%</div>
                <div className="caption-5">{t('Transactions sécurisées', 'Secured transactions')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4 KPI STRIP CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 caption-4 text-platinum-400">
            <Wallet className="h-4 w-4 text-gold-400" />
            <span>{t('Solde total', 'Total balance')}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="title-1 font-bold text-platinum-50 tabular-nums">{formatMinorToCurrency(balanceMinor)}</span>
            <span className="caption-5 text-emerald-500 font-semibold">↑ +12.5%</span>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 caption-4 text-platinum-400">
            <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            <span>{t('Revenus ce mois', 'Monthly income')}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="title-1 font-bold text-platinum-50 tabular-nums">+ {formatMinorToCurrency(monthlyInflowMinor)}</span>
            <span className="caption-5 text-emerald-500 font-semibold">↑ +15.7%</span>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 caption-4 text-platinum-400">
            <ArrowDownRight className="h-4 w-4 text-crimson-500" />
            <span>{t('Dépenses ce mois', 'Monthly expenses')}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="title-1 font-bold text-platinum-50 tabular-nums">- {formatMinorToCurrency(monthlyOutflowMinor)}</span>
            <span className="caption-5 text-crimson-500 font-semibold">↓ -8.2%</span>
          </div>
        </Card>

        <Card className="p-4 space-y-2.5">
          <div className="flex items-center gap-2 caption-4 text-platinum-400">
            <ChartPieSlice className="h-4 w-4 text-gold-400" />
            <span>{t('Budget restant', 'Remaining budget')}</span>
          </div>
          <div className="title-1 font-bold text-platinum-50 tabular-nums">{formatMinorToCurrency(remainingBudgetMinor)}</div>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full bg-obsidian-950 border border-obsidian-700/70 overflow-hidden">
              <div className="h-full rounded-full bg-gold-400" style={{ width: `${budgetPct}%` }} />
            </div>
            <span className="caption-5 font-semibold text-platinum-300 tabular-nums">{budgetPct}%</span>
          </div>
        </Card>
      </div>

      {/* 3. MIDDLE ROW: Évolution finances Area Chart (7/12) + Répartition dépenses Donut (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="title-3 font-semibold text-platinum-50">
              {t('Évolution de vos finances', 'Financial trajectory')}
            </h2>
            <div className="flex items-center gap-1 bg-obsidian-950 p-1 rounded-full border border-obsidian-700/80">
              {(['1M', '3M', '6M', '1A'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded-full caption-5 font-semibold cursor-pointer ${
                    period === p ? 'champagne-button-surface' : 'text-platinum-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financeSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5A15A" stopOpacity={0.38} />
                    <stop offset="100%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border-subtle)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="m" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#202124',
                    border: '1px solid #C5A15A',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="val"
                  stroke="#C5A15A"
                  strokeWidth={2.5}
                  fill="url(#analyticsAreaGrad)"
                  dot={{ r: 4, fill: '#C5A15A', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <h2 className="title-3 font-semibold text-platinum-50">
            {t('Répartition des dépenses', 'Expense breakdown')}
          </h2>

          <div className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-6 h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categories} dataKey="pct" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={2}>
                    {categories.map((_, idx) => (
                      <Cell key={idx} fill={EXPENSE_COLORS[idx % EXPENSE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="title-3 font-bold text-platinum-50">{formatMinorToCurrency(monthlyOutflowMinor)}</span>
                <span className="caption-5 text-platinum-400">Total</span>
              </div>
            </div>

            <ul className="col-span-6 space-y-2.5 caption-4">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <li key={cat.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-platinum-200 truncate">
                      <Icon className="h-4 w-4 text-gold-400 shrink-0" />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <strong className="text-platinum-50 tabular-nums">{cat.pct}%</strong>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>
      </div>

      {/* 4. BOTTOM ROW: Recent Transactions (8/12) + OmniPay Premium (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-8 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-3 font-semibold text-platinum-50">
              {t('Transactions récentes', 'Recent transactions')}
            </h3>
            <button type="button" onClick={() => onNavigate('transactions')} className="caption-4 text-gold-400 hover:underline cursor-pointer">
              {t('Voir toutes →', 'View all →')}
            </button>
          </div>
          <div className="space-y-2">
            {transactions.slice(0, 3).map((tx, idx) => {
              const Icon = idx === 0 ? ShoppingCart : idx === 1 ? ArrowsLeftRight : FilmSlate;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full p-3 rounded-xl bg-obsidian-950/60 hover:bg-obsidian-800/60 border border-obsidian-700/60 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-xl bg-gold-400/12 text-gold-400 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="caption-4 font-semibold text-platinum-50 truncate">{tx.counterpartyName}</div>
                      <div className="caption-5 text-platinum-400">{new Date(tx.createdAt).toLocaleDateString(locale)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-gold-400/12 text-gold-400 caption-5 hidden sm:inline">
                      {tx.category}
                    </span>
                    <span className={`font-mono caption-4 font-semibold ${tx.direction === 'CREDIT' ? 'text-emerald-500' : 'text-crimson-500'}`}>
                      {tx.direction === 'CREDIT' ? '+' : '-'} {formatMinorToCurrency(tx.amountMinor)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <div className="lg:col-span-4">
          <OmniPayPremiumPromoCard
            subtitle={t('Des outils avancés pour une gestion financière optimale.', 'Advanced tools for smarter private wealth management.')}
            ctaLabel={t('Découvrir', 'Discover')}
            onClick={() => onNavigate('settings')}
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
