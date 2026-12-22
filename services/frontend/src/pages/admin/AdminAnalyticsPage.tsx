import { useState, useMemo } from 'react';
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
  ChartLineUp,
  Coins,
  ArrowsLeftRight,
  Users,
  ShieldCheck,
  CalendarBlank,
  DownloadSimple,
  Trophy,
  ClockCounterClockwise,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useAdminStore } from '@/features/admin/admin.store';
import { AdminTab } from '@/features/admin/admin.types';
import { AdminKpiCard } from '@/features/admin/components/AdminKpiCard';
import { AdminPremiumBanner } from '@/features/admin/components/AdminPremiumBanner';
import { Transaction } from '@/features/transactions/transactions.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { toast } from '@/shared/ui/toast/toast.store';
import analyticsBarsImg from '@/assets/admin/admin-analytics-bars.jpg';

export interface AdminAnalyticsPageProps {
  transactions: Transaction[];
  onNavigate: (tab: AdminTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

const DONUT_COLORS = ['#C5A15A', '#DFC081', '#94702D', '#EFE3C8', '#A78BFA'];

export function AdminAnalyticsPage({
  transactions,
  onNavigate,
  onSelectTransaction,
}: AdminAnalyticsPageProps) {
  const { locale, t } = useI18n();
  const { users, policies } = useAdminStore();
  const [dateWindow, setDateWindow] = useState<'7D' | '30D' | '90D'>('30D');
  const [chartHorizon, setChartHorizon] = useState<'7J' | '30J' | '3M' | '1M' | '1A'>('1M');

  const scopedTx = useMemo(() => {
    const days = dateWindow === '7D' ? 7 : dateWindow === '30D' ? 30 : 90;
    const cutoff = Date.now() - days * 86400_000;
    return transactions.filter((x) => new Date(x.createdAt).getTime() >= cutoff);
  }, [transactions, dateWindow]);

  const totalVolumeMinor = scopedTx.reduce((s, x) => s + x.amountMinor, 0);
  const activeUsersCount = users.filter((u) => u.status === 'ACTIVE').length;
  const securityRate = policies.length
    ? Math.round((policies.filter((p) => p.enabled).length / policies.length) * 10000) / 100
    : 100;

  const globalSeries = useMemo(() => {
    if (chartHorizon === '7J') {
      return [
        { d: t('Lun', 'Mon'), tx: 420, amount: 280 },
        { d: t('Mar', 'Tue'), tx: 510, amount: 340 },
        { d: t('Mer', 'Wed'), tx: 480, amount: 310 },
        { d: t('Jeu', 'Thu'), tx: 610, amount: 420 },
        { d: t('Ven', 'Fri'), tx: 650, amount: 445 },
        { d: t('Sam', 'Sat'), tx: 590, amount: 395 },
        { d: t('Dim', 'Sun'), tx: 685, amount: 470 },
      ];
    }
    return [
      { d: 'Nov 1', tx: 480, amount: 285 },
      { d: 'Nov 7', tx: 520, amount: 325 },
      { d: 'Nov 14', tx: 625, amount: 430 },
      { d: 'Nov 21', tx: 645, amount: 415 },
      { d: 'Nov 30', tx: 675, amount: 465 },
    ];
  }, [chartHorizon, t]);

  const topCategories = [
    { name: 'Shopping', pct: 34.2, color: DONUT_COLORS[0] },
    { name: t('Alimentation', 'Food'), pct: 28.7, color: DONUT_COLORS[1] },
    { name: 'Transport', pct: 18.5, color: DONUT_COLORS[2] },
    { name: t('Logement', 'Housing'), pct: 12.6, color: DONUT_COLORS[3] },
    { name: t('Autres', 'Other'), pct: 6.0, color: DONUT_COLORS[4] },
  ];

  const handleExportReport = (format: 'CSV' | 'PDF') => {
    if (format === 'CSV') {
      const csv = [
        'metric,value',
        `period,${dateWindow}`,
        `transactions_count,${scopedTx.length}`,
        `total_volume_usd,${(totalVolumeMinor / 100).toFixed(2)}`,
        `active_users,${activeUsersCount}`,
        `security_rate_pct,${securityRate}`,
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `omnipay-analytics-${dateWindow}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t('Export Excel/CSV prêt', 'Excel/CSV export ready'), dateWindow);
    } else {
      window.print?.();
      toast.info(t('Export PDF déclenché', 'PDF print dialog triggered'), 'OmniPay Analytics Report');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="caption-5 text-platinum-400 mb-1">
            <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
              {t('Accueil', 'Home')}
            </button>
            <span className="mx-1.5">&gt;</span>
            <span className="text-platinum-50 font-medium">{t('Analyses', 'Analytics')}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
              <ChartLineUp className="h-5 w-5" weight="bold" />
            </span>
            <div>
              <h1 className="heading-4 text-platinum-50 leading-tight">{t('Analyses', 'Analytics')}</h1>
              <p className="caption-3 text-platinum-300">
                {t('Analysez les données et obtenez des insights financiers en temps réel.', 'Analyze platform telemetry and financial flows in real time.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-obsidian-700/70 bg-obsidian-900 caption-4 text-platinum-100">
            <CalendarBlank className="h-4 w-4 text-gold-400" />
            <select
              value={dateWindow}
              onChange={(e) => setDateWindow(e.target.value as '7D' | '30D' | '90D')}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="7D">{t('7 derniers jours', 'Last 7 days')}</option>
              <option value="30D">{t('30 derniers jours', 'Last 30 days')}</option>
              <option value="90D">{t('90 derniers jours', 'Last 90 days')}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => handleExportReport('CSV')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer"
          >
            <DownloadSimple className="h-4 w-4" />
            <span>Excel / CSV</span>
          </button>

          <button
            type="button"
            onClick={() => handleExportReport('PDF')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-obsidian-700/70 bg-obsidian-900 caption-4 font-semibold text-platinum-100 hover:border-gold-400 cursor-pointer"
          >
            <DownloadSimple className="h-4 w-4 text-gold-400" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* 2. FOUR KPI SPARKLINE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label={t('Volume Total des Transactions', 'Total Transaction Volume')}
          value={formatMinorToCurrency(totalVolumeMinor)}
          trend={`↑ ${scopedTx.length} ${t('opérations', 'ops')}`}
          tone="gold"
          icon={<Coins className="h-5 w-5" weight="fill" />}
          sparkData={[1200, 1850, 2400, 2900, Math.round(totalVolumeMinor / 100)]}
        />
        <AdminKpiCard
          label={t('Nombre de Transactions', 'Number of Transactions')}
          value={String(scopedTx.length)}
          trend="↑ +8.7%"
          tone="emerald"
          icon={<ArrowsLeftRight className="h-5 w-5" weight="bold" />}
          sparkData={[3, 5, 4, 6, scopedTx.length]}
        />
        <AdminKpiCard
          label={t('Utilisateurs Actifs', 'Active Users')}
          value={String(activeUsersCount)}
          trend={`↑ ${users.length} ${t('inscrits', 'registered')}`}
          tone="gold"
          icon={<Users className="h-5 w-5" weight="fill" />}
          sparkData={[2, 3, 4, 5, activeUsersCount]}
        />
        <AdminKpiCard
          label={t('Taux de Sécurité', 'Security Rate')}
          value={`${securityRate}%`}
          trend="Zero-Trust Verified"
          tone="emerald"
          icon={<ShieldCheck className="h-5 w-5" weight="fill" />}
          sparkData={[95, 97, 98, 99, securityRate]}
        />
      </div>

      {/* 3. ÉVOLUTION GLOBALE (8/12) + RÉPARTITION PAR CATÉGORIE (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="title-3 font-semibold text-platinum-50">
              {t('Évolution Globale', 'Global Evolution')}
            </h2>
            <div className="flex items-center gap-1.5">
              {(['7J', '30J', '3M', '1M', '1A'] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setChartHorizon(h)}
                  className={`px-3 py-1 rounded-full caption-5 font-semibold cursor-pointer ${
                    chartHorizon === h ? 'champagne-button-surface' : 'border border-obsidian-700/70 text-platinum-400'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={globalSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="anaGoldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A15A" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,112,45,0.12)" />
                <XAxis dataKey="d" tick={{ fontSize: 11, fill: '#8B8579' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8B8579' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="tx" stroke="#C5A15A" strokeWidth={2.5} fill="url(#anaGoldGrad)" />
                <Area type="monotone" dataKey="amount" stroke="#6A4E1A" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between space-y-4">
          <h2 className="title-3 font-semibold text-platinum-50">
            {t('Répartition par Catégorie', 'Category Distribution')}
          </h2>

          <div className="flex items-center justify-between gap-3">
            <div className="relative h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={topCategories} dataKey="pct" innerRadius={42} outerRadius={64} stroke="none">
                    {topCategories.map((c, idx) => (
                      <Cell key={idx} fill={c.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="caption-3 font-bold text-platinum-50 tabular-nums">
                  {formatMinorToCurrency(totalVolumeMinor)}
                </span>
                <span className="text-[10px] text-platinum-400">Volume</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 caption-5">
              {topCategories.map((c) => (
                <div key={c.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-platinum-200 truncate">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: c.color }} />
                    <span className="truncate">{c.name}</span>
                  </span>
                  <strong className="font-mono text-platinum-50">{c.pct}%</strong>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 4. TOP 5 CATEGORIES (4/12) + ACTIVITÉ RÉCENTE (4/12) + OMNIPAY PREMIUM BARS (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-4 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50 flex items-center gap-2">
              <Trophy className="h-4 w-4 text-gold-400" weight="fill" />
              <span>{t('Top 5 des Catégories', 'Top 5 Categories')}</span>
            </h3>
            <button type="button" onClick={() => onNavigate('admin-transactions')} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              {t('Voir plus →', 'See more →')}
            </button>
          </div>
          <div className="space-y-3">
            {topCategories.map((cat) => (
              <div key={cat.name} className="space-y-1">
                <div className="flex justify-between caption-5">
                  <span className="text-platinum-200 font-medium">{cat.name}</span>
                  <strong className="font-mono text-platinum-50">{cat.pct}%</strong>
                </div>
                <div className="h-2 w-full rounded-full bg-obsidian-950 overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${cat.pct * 2.4}%`, background: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50 flex items-center gap-2">
              <ClockCounterClockwise className="h-4 w-4 text-gold-400" />
              <span>{t('Activité Récente', 'Recent Activity')}</span>
            </h3>
            <button type="button" onClick={() => onNavigate('admin-transactions')} className="caption-5 text-gold-400 hover:underline cursor-pointer">
              {t('Voir plus →', 'See more →')}
            </button>
          </div>
          <div className="space-y-2">
            {scopedTx.slice(0, 4).map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full p-2 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 hover:border-gold-400/50 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="caption-4 font-medium text-platinum-50 truncate">{tx.counterpartyName}</div>
                  <div className="text-[10px] text-platinum-400">
                    {new Date(tx.createdAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <strong
                  className={`font-mono caption-5 shrink-0 ${
                    tx.direction === 'DEBIT' ? 'text-crimson-500' : 'text-emerald-500'
                  }`}
                >
                  {tx.direction === 'DEBIT' ? '-' : '+'}
                  {formatMinorToCurrency(tx.amountMinor)}
                </strong>
              </button>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-4 flex">
          <AdminPremiumBanner
            badgeText="Premium BI"
            subtitle={t('Une intelligence financière d’exception et exports exécutifs instantanés.', 'Executive private banking intelligence and instant compliance reports.')}
            ctaLabel={t('Explorer Audit & Logs', 'Explore Audit Center')}
            artworkSrc={analyticsBarsImg}
            onAction={() => onNavigate('admin-audit')}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
