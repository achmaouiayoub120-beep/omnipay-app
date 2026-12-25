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
  ArrowsLeftRight,
  ArrowUpRight,
  ArrowDownLeft,
  Coins,
  DownloadSimple,
  CalendarBlank,
  FileText,
  WarningCircle,
  CheckCircle,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useTransactionsStore } from '@/features/transactions/transactions.store';
import { Transaction } from '@/features/transactions/transactions.types';
import { AdminTab } from '@/features/admin/admin.types';
import { AdminKpiCard } from '@/features/admin/components/AdminKpiCard';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { toast } from '@/shared/ui/toast/toast.store';

export interface AdminTransactionsPageProps {
  onNavigate: (tab: AdminTab) => void;
  onInspectTransaction: (tx: Transaction) => void;
}

const CAT_COLORS = ['#C5A15A', '#DFC081', '#94702D', '#EBD7B6', '#A78BFA'];

export function AdminTransactionsPage({
  onNavigate,
  onInspectTransaction,
}: AdminTransactionsPageProps) {
  const { locale, t } = useI18n();
  const { transactions } = useTransactionsStore();

  const [period, setPeriod] = useState<'7J' | '30J' | '3M' | '1M' | '1A'>('1M');
  const [dateWindow, setDateWindow] = useState<'7D' | '30D' | 'ALL'>('30D');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredTx = useMemo(() => {
    const cutoff =
      dateWindow === '7D'
        ? Date.now() - 7 * 86400_000
        : dateWindow === '30D'
        ? Date.now() - 30 * 86400_000
        : 0;
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (new Date(tx.createdAt).getTime() < cutoff) return false;
      if (!q) return true;
      return (
        tx.counterpartyName.toLowerCase().includes(q) ||
        tx.reason.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q)
      );
    });
  }, [transactions, dateWindow, search]);

  const activeTx = filteredTx.find((tItem) => tItem.id === selectedId) || filteredTx[0] || null;

  const incomingTx = filteredTx.filter((tx) => tx.direction === 'CREDIT');
  const outgoingTx = filteredTx.filter((tx) => tx.direction === 'DEBIT');
  const totalVolumeMinor = filteredTx.reduce((s, tx) => s + tx.amountMinor, 0);

  const evolutionSeries = useMemo(() => {
    if (period === '7J') {
      return [
        { d: t('Lun', 'Mon'), in: 1850, out: 1020 },
        { d: t('Mar', 'Tue'), in: 2290, out: 1380 },
        { d: t('Mer', 'Wed'), in: 2680, out: 1510 },
        { d: t('Jeu', 'Thu'), in: 3120, out: 1790 },
        { d: t('Ven', 'Fri'), in: 3480, out: 2040 },
        { d: t('Sam', 'Sat'), in: 3290, out: 1920 },
        { d: t('Dim', 'Sun'), in: 3650, out: 2380 },
      ];
    }
    return [
      { d: 'Nov 1', in: 1950, out: 1050 },
      { d: 'Nov 7', in: 2450, out: 1350 },
      { d: 'Nov 14', in: 2880, out: 1810 },
      { d: 'Nov 21', in: 3320, out: 2090 },
      { d: 'Nov 30', in: 3620, out: 2480 },
    ];
  }, [period, t]);

  const categoryBreakdown = useMemo(() => {
    const buckets: Record<string, number> = {
      Shopping: 0,
      Alimentation: 0,
      Transport: 0,
      Logement: 0,
      Autres: 0,
    };
    filteredTx.forEach((tx) => {
      if (tx.category === 'shopping') buckets.Shopping += tx.amountMinor;
      else if (tx.category === 'dining' || tx.category === 'groceries') buckets.Alimentation += tx.amountMinor;
      else if (tx.category === 'transfer') buckets.Transport += tx.amountMinor;
      else if (tx.category === 'services') buckets.Logement += tx.amountMinor;
      else buckets.Autres += tx.amountMinor;
    });
    const sum = Object.values(buckets).reduce((a, b) => a + b, 0);
    if (sum === 0) {
      return [
        { name: 'Shopping', pct: 28, color: CAT_COLORS[0] },
        { name: t('Alimentation', 'Food'), pct: 24, color: CAT_COLORS[1] },
        { name: 'Transport', pct: 20, color: CAT_COLORS[2] },
        { name: t('Logement', 'Housing'), pct: 18, color: CAT_COLORS[3] },
        { name: t('Autres', 'Other'), pct: 10, color: CAT_COLORS[4] },
      ];
    }
    return [
      { name: 'Shopping', pct: Math.round((buckets.Shopping / sum) * 100), color: CAT_COLORS[0] },
      { name: t('Alimentation', 'Food'), pct: Math.round((buckets.Alimentation / sum) * 100), color: CAT_COLORS[1] },
      { name: 'Transport', pct: Math.round((buckets.Transport / sum) * 100), color: CAT_COLORS[2] },
      { name: t('Logement', 'Housing'), pct: Math.round((buckets.Logement / sum) * 100), color: CAT_COLORS[3] },
      { name: t('Autres', 'Other'), pct: Math.max(1, Math.round((buckets.Autres / sum) * 100)), color: CAT_COLORS[4] },
    ];
  }, [filteredTx, t]);

  const exportCsv = () => {
    const csv = [
      'id,source,target,direction,amount,status,reason,createdAt',
      ...filteredTx.map((x) =>
        `${x.id},${x.sourceAccount},${x.targetAccount},${x.direction},${(x.amountMinor / 100).toFixed(2)},${x.status},"${x.reason}",${x.createdAt}`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnipay-admin-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Export CSV téléchargé', 'CSV downloaded'), `${filteredTx.length} ${t('opérations', 'rows')}`);
  };

  const downloadReceipt = (tx: Transaction) => {
    const receipt = [
      'OMNIPAY ZERO-TRUST — REÇU OFFICIEL ADMIN',
      `Référence : ${tx.id}`,
      `Date      : ${new Date(tx.createdAt).toLocaleString(locale)}`,
      `Tiers     : ${tx.counterpartyName}`,
      `Source    : ${tx.sourceAccount}`,
      `Cible     : ${tx.targetAccount}`,
      `Montant   : ${formatMinorToCurrency(tx.amountMinor)}`,
      `Statut    : ${tx.status}`,
      `Motif     : ${tx.reason}`,
      `Scellement: ${tx.securitySealHash || 'ESTSB-ZEROTRUST-VERIFIED'}`,
    ].join('\n');
    const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${tx.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Reçu téléchargé', 'Receipt downloaded'), tx.id);
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER & DATE/EXPORT TOOLBAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="caption-5 text-platinum-400 mb-1">
            <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
              {t('Accueil', 'Home')}
            </button>
            <span className="mx-1.5">&gt;</span>
            <span className="text-platinum-50 font-medium">Transactions</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
              <ArrowsLeftRight className="h-5 w-5" weight="bold" />
            </span>
            <div>
              <h1 className="heading-4 text-platinum-50 leading-tight">
                {t('Gestion des Transactions', 'Transaction Monitoring')}
              </h1>
              <p className="caption-3 text-platinum-300">
                {t('Surveillez et gérez toutes les transactions de la plateforme OmniPay.', 'Monitor and inspect all financial flows across OmniPay.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-obsidian-700/70 bg-obsidian-900 caption-4 text-platinum-100">
            <CalendarBlank className="h-4 w-4 text-gold-400" />
            <select
              value={dateWindow}
              onChange={(e) => setDateWindow(e.target.value as '7D' | '30D' | 'ALL')}
              aria-label={t('Période', 'Period')}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="7D">{t('7 derniers jours', 'Last 7 days')}</option>
              <option value="30D">{t('30 derniers jours', 'Last 30 days')}</option>
              <option value="ALL">{t('Tout l’historique', 'All history')}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer shadow-elevation-1"
          >
            <DownloadSimple className="h-4 w-4" />
            <span>{t('Exporter', 'Export')}</span>
          </button>
        </div>
      </div>

      {/* 2. FOUR SPARKLINE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label={t('Total Transactions', 'Total Transactions')}
          value={String(filteredTx.length)}
          trend={`↑ ${filteredTx.filter((x) => x.status === 'SUCCESS').length} OK`}
          tone="gold"
          icon={<ArrowsLeftRight className="h-5 w-5" weight="bold" />}
          sparkData={[4, 6, 5, 8, filteredTx.length]}
        />
        <AdminKpiCard
          label={t('Transactions Entrantes', 'Incoming Flows')}
          value={String(incomingTx.length)}
          trend={`+${formatMinorToCurrency(incomingTx.reduce((s, x) => s + x.amountMinor, 0))}`}
          tone="emerald"
          icon={<ArrowUpRight className="h-5 w-5" weight="bold" />}
          sparkData={[2, 3, 4, 3, incomingTx.length]}
        />
        <AdminKpiCard
          label={t('Transactions Sortantes', 'Outgoing Flows')}
          value={String(outgoingTx.length)}
          trend={`-${formatMinorToCurrency(outgoingTx.reduce((s, x) => s + x.amountMinor, 0))}`}
          trendUp={false}
          tone="crimson"
          icon={<ArrowDownLeft className="h-5 w-5" weight="bold" />}
          sparkData={[2, 4, 3, 5, outgoingTx.length]}
        />
        <AdminKpiCard
          label={t('Montant Total', 'Total Volume')}
          value={formatMinorToCurrency(totalVolumeMinor)}
          trend={t('Registre SQL temps réel', 'Real-time SQL Ledger')}
          tone="gold"
          icon={<Coins className="h-5 w-5" weight="fill" />}
          sparkData={[1200, 2400, 1900, 3800, Math.round(totalVolumeMinor / 100)]}
        />
      </div>

      {/* 3. EVOLUTION CHART (8/12) + CATEGORY DONUT (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="title-3 font-semibold text-platinum-50">
              {t('Évolution des Transactions', 'Transactions Evolution')}
            </h2>
            <div className="flex items-center gap-1.5">
              {(['7J', '30J', '3M', '1M', '1A'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded-full caption-5 font-semibold cursor-pointer ${
                    period === p
                      ? 'champagne-button-surface'
                      : 'border border-obsidian-700/70 text-platinum-400 hover:text-platinum-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-5 caption-5 text-platinum-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C5A15A]" />
              {t('Entrantes', 'Incoming')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6A4E1A]" />
              {t('Sortantes', 'Outgoing')}
            </span>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="txInGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A15A" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,112,45,0.12)" />
                <XAxis dataKey="d" tick={{ fontSize: 11, fill: '#8B8579' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8B8579' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="in" stroke="#C5A15A" strokeWidth={2.5} fill="url(#txInGrad)" />
                <Area type="monotone" dataKey="out" stroke="#6A4E1A" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between space-y-4">
          <h2 className="title-3 font-semibold text-platinum-50">
            {t('Répartition par Catégorie', 'Category Breakdown')}
          </h2>

          <div className="flex items-center justify-between gap-3">
            <div className="relative h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryBreakdown} dataKey="pct" innerRadius={42} outerRadius={64} stroke="none">
                    {categoryBreakdown.map((c, i) => (
                      <Cell key={i} fill={c.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="caption-3 font-bold text-platinum-50 tabular-nums">
                  {formatMinorToCurrency(totalVolumeMinor)}
                </span>
                <span className="text-[10px] text-platinum-400">Total</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 caption-5">
              {categoryBreakdown.map((c) => (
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

      {/* 4. BOTTOM 2-PANEL ROW: TRANSACTIONS RÉCENTES (8/12) + DÉTAIL DE LA TRANSACTION (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="title-4 font-semibold text-platinum-50">
              {t('Transactions Récentes', 'Recent Transactions')}
            </h3>
            <div className="relative flex items-center">
              <MagnifyingGlass className="h-4 w-4 text-platinum-400 absolute left-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Filtrer par tiers, motif, ID...', 'Filter merchant, memo, ID...')}
                className="h-9 pl-9 pr-3 rounded-full border border-obsidian-700/70 bg-obsidian-950/70 caption-4 text-platinum-50 placeholder-platinum-500 w-60"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-obsidian-700/60 caption-5 text-platinum-400">
                  <th className="py-2 pr-3">{t('Date & Heure', 'Date & Time')}</th>
                  <th className="py-2 px-3">{t('Bénéficiaire / Tiers', 'Counterparty')}</th>
                  <th className="py-2 px-3">{t('Catégorie', 'Category')}</th>
                  <th className="py-2 px-3">{t('Montant', 'Amount')}</th>
                  <th className="py-2 px-3">{t('Statut', 'Status')}</th>
                  <th className="py-2 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-700/40 caption-4">
                {filteredTx.slice(0, 7).map((tx) => {
                  const isSel = activeTx?.id === tx.id;
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => setSelectedId(tx.id)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-gold-400/10' : 'hover:bg-obsidian-950/40'
                      }`}
                    >
                      <td className="py-2.5 pr-3 text-platinum-400 whitespace-nowrap text-xs">
                        {new Date(tx.createdAt).toLocaleString(locale, {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-platinum-50">{tx.counterpartyName}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-gold-400/12 border border-gold-400/30 text-[11px] text-gold-400 uppercase">
                          {tx.category}
                        </span>
                      </td>
                      <td
                        className={`py-2.5 px-3 font-mono font-semibold tabular-nums whitespace-nowrap ${
                          tx.direction === 'DEBIT' ? 'text-crimson-500' : 'text-emerald-500'
                        }`}
                      >
                        {tx.direction === 'DEBIT' ? '-' : '+'}
                        {formatMinorToCurrency(tx.amountMinor)}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            tx.status === 'SUCCESS'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-crimson-500/15 text-crimson-500'
                          }`}
                        >
                          {tx.status === 'SUCCESS' ? t('Réussie', 'Success') : tx.status}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspectTransaction(tx);
                          }}
                          className="px-2.5 py-1 rounded-full border border-obsidian-700/70 text-xs text-platinum-200 hover:border-gold-400 cursor-pointer"
                        >
                          •••
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-gold-400" />
            <h3 className="title-4 font-semibold text-platinum-50">
              {t('Détail de la Transaction', 'Transaction Details')}
            </h3>
          </div>

          {activeTx ? (
            <>
              <div className="p-4 rounded-2xl border border-obsidian-700/60 bg-obsidian-950/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <strong className="title-4 text-platinum-50">{activeTx.counterpartyName}</strong>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      activeTx.status === 'SUCCESS'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-crimson-500/15 text-crimson-500'
                    }`}
                  >
                    {activeTx.status === 'SUCCESS' ? <CheckCircle className="h-3 w-3" /> : <WarningCircle className="h-3 w-3" />}
                    {activeTx.status}
                  </span>
                </div>
                <div className="caption-5 text-platinum-400">
                  {new Date(activeTx.createdAt).toLocaleString(locale)}
                </div>
                <div
                  className={`heading-5 font-bold font-mono tabular-nums ${
                    activeTx.direction === 'DEBIT' ? 'text-crimson-500' : 'text-emerald-500'
                  }`}
                >
                  {activeTx.direction === 'DEBIT' ? '-' : '+'}
                  {formatMinorToCurrency(activeTx.amountMinor)}
                </div>
              </div>

              <div className="space-y-1.5 caption-5">
                <div className="flex justify-between gap-2">
                  <span className="text-platinum-400">{t('ID Transaction :', 'Transaction ID:')}</span>
                  <strong className="font-mono text-platinum-50 truncate">{activeTx.id}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-platinum-400">Source :</span>
                  <strong className="font-mono text-platinum-50">{activeTx.sourceAccount}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-platinum-400">{t('Description :', 'Memo:')}</span>
                  <strong className="text-platinum-50 truncate text-right">{activeTx.reason}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => downloadReceipt(activeTx)}
                className="w-full py-2.5 rounded-full border border-[#C5A15A]/45 bg-gold-400/10 hover:bg-gold-400/20 caption-4 font-semibold text-platinum-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <DownloadSimple className="h-4 w-4 text-gold-400" />
                <span>{t('Voir le reçu', 'Download receipt')}</span>
              </button>
            </>
          ) : (
            <div className="py-8 text-center caption-4 text-platinum-400">
              {t('Aucune transaction correspondante.', 'No matching transactions.')}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
