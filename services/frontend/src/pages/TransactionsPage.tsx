import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
  Calendar,
  Hash,
  FileText,
  DownloadSimple,
  CaretLeft,
  CaretRight,
  Wallet,
  CreditCard,
  TrendUp,
  ArrowsClockwise,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { useTransactionsStore } from '@/features/transactions/transactions.store';
import { Transaction } from '@/features/transactions/transactions.types';
import { CsvExportButton } from '@/features/transactions/components/CsvExportButton';
import {
  MiniGoldCardArtwork,
  GoldShieldPadlockArtwork,
  OmniPayPremiumPromoCard,
} from '@/shared/ui/illustrations/LuxuryBankIllustrations';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface TransactionsPageProps {
  fullName: string;
  balanceMinor: number;
  monthlyInflowMinor: number;
  monthlyOutflowMinor: number;
  transfersAllowed: boolean;
  onNavigate: (tab: NavTab) => void;
}

export function TransactionsPage({
  fullName,
  balanceMinor,
  monthlyInflowMinor,
  monthlyOutflowMinor,
  transfersAllowed,
  onNavigate,
}: TransactionsPageProps) {
  const { locale, t } = useI18n();
  const { transactions, isLoading, loadTransactions } = useTransactionsStore();
  const [periodFilter, setPeriodFilter] = useState<'30D' | '7D' | 'ALL'>('30D');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pageSize = 5;

  const filtered = useMemo(() => {
    const now = Date.now();
    const cutoff =
      periodFilter === '7D'
        ? now - 7 * 86400_000
        : periodFilter === '30D'
        ? now - 30 * 86400_000
        : 0;
    return transactions.filter((tx) => new Date(tx.createdAt).getTime() >= cutoff);
  }, [transactions, periodFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedTx: Transaction | undefined =
    transactions.find((tItem) => tItem.id === selectedId) || paginated[0] || transactions[0];

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900 p-6 sm:p-7">
        <img src={authBackdropImg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(var(--tw-obsidian-900), 0.96) 0%, rgba(var(--tw-obsidian-900), 0.85) 42%, rgba(var(--tw-obsidian-900), 0.30) 100%)',
          }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <span className="caption-3 text-gold-400 font-semibold flex items-center gap-2">
              <span>{t('Transactions', 'Transactions')}</span>
              <span className="h-px w-8 bg-gold-400/60" />
            </span>
            <h1 className="heading-4 text-platinum-50 leading-tight">
              {t('Gérez vos transactions en toute simplicité', 'Manage your transactions effortlessly')}
            </h1>
            <p className="caption-2 text-platinum-300">
              {t(
                'Suivez, analysez et gérez toutes vos opérations bancaires en temps réel et en toute sécurité.',
                'Track, analyze, and manage all your banking operations in real time with Zero-Trust security.'
              )}
            </p>
            {transfersAllowed && (
              <button
                type="button"
                onClick={() => onNavigate('transfers')}
                className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-full champagne-button-surface caption-3 font-semibold shadow-elevation-1 hover:scale-[1.02] cursor-pointer"
              >
                <span>{t('Nouvelle transaction →', 'New transaction →')}</span>
              </button>
            )}
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="w-[245px] transform -rotate-3">
              <MiniGoldCardArtwork holderName={fullName} cardNumber="4532  5678  9012  3456" tier="VISA" />
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-[#C5A15A]/30 flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-gold-400/20 flex items-center justify-center text-gold-400 shrink-0">
                <ShieldCheck className="h-4 w-4" weight="fill" />
              </div>
              <div className="caption-4 text-platinum-50 leading-tight">
                <strong>{t('Transactions sécurisées', 'Secured transactions')}</strong>
                <span className="block caption-5 text-platinum-400">{t('par Zero-Trust', 'by Zero-Trust')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MAIN TABLE (8/12) + SIDE DETAIL CARD (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Historique de transactions */}
        <Card className="lg:col-span-8 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
                <ShieldCheck className="h-4 w-4" weight="fill" />
              </div>
              <h2 className="title-3 text-platinum-50 font-semibold">
                {t('Historique de transactions', 'Transaction history')}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => loadTransactions(true)}
                className="h-9 w-9 rounded-full border border-obsidian-700 bg-obsidian-950/70 flex items-center justify-center text-platinum-300 hover:border-gold-400/50 cursor-pointer"
                aria-label={t('Actualiser', 'Refresh')}
              >
                <ArrowsClockwise className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setPeriodFilter((p) => (p === '30D' ? '7D' : p === '7D' ? 'ALL' : '30D'))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-obsidian-700 bg-obsidian-950/70 caption-4 text-platinum-200 hover:border-gold-400/50 cursor-pointer"
              >
                <Calendar className="h-3.5 w-3.5 text-gold-400" />
                <span>
                  {periodFilter === '30D'
                    ? t('30 derniers jours ⌄', 'Last 30 days ⌄')
                    : periodFilter === '7D'
                    ? t('7 derniers jours ⌄', 'Last 7 days ⌄')
                    : t('Tout l’historique ⌄', 'All history ⌄')}
                </span>
              </button>
              <CsvExportButton transactions={filtered} />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-obsidian-700/70 caption-5 text-platinum-400">
                  <th className="py-2.5 pr-3">{t('Date & Heure', 'Date & Time')}</th>
                  <th className="py-2.5 px-2">{t('Type', 'Type')}</th>
                  <th className="py-2.5 px-2">{t('Détails', 'Details')}</th>
                  <th className="py-2.5 px-2 text-right">{t('Montant', 'Amount')}</th>
                  <th className="py-2.5 pl-2 text-right">{t('Statut', 'Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-obsidian-700/40">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center caption-3 text-platinum-400">
                      {t('Aucune transaction trouvée sur cette période.', 'No transactions found for this period.')}
                    </td>
                  </tr>
                ) : (
                  paginated.map((tx) => {
                    const isCredit = tx.direction === 'CREDIT';
                    const isSelected = selectedTx?.id === tx.id;
                    const Icon = isCredit ? ArrowDownLeft : tx.category === 'shopping' ? ShoppingBag : ArrowUpRight;
                    const d = new Date(tx.createdAt);

                    return (
                      <tr
                        key={tx.id}
                        onClick={() => setSelectedId(tx.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-gold-400/8' : 'hover:bg-obsidian-800/45'
                        }`}
                      >
                        <td className="py-3 pr-3 caption-5 text-platinum-400 whitespace-nowrap">
                          {d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })} ·{' '}
                          {d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`h-8 w-8 rounded-full inline-flex items-center justify-center ${
                              isCredit
                                ? 'bg-emerald-500/12 text-emerald-500'
                                : tx.category === 'shopping'
                                ? 'bg-amber-500/12 text-amber-500'
                                : 'bg-sky-500/12 text-sky-400'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                        </td>
                        <td className="py-3 px-2 min-w-[160px]">
                          <div className="caption-4 font-semibold text-platinum-50">{tx.counterpartyName}</div>
                          <div className="caption-5 text-platinum-400 truncate max-w-[200px]">{tx.reason}</div>
                        </td>
                        <td
                          className={`py-3 px-2 text-right font-mono tabular-nums caption-4 font-semibold whitespace-nowrap ${
                            isCredit ? 'text-emerald-500' : 'text-crimson-500'
                          }`}
                        >
                          {isCredit ? '+' : '-'} {formatMinorToCurrency(tx.amountMinor)}
                        </td>
                        <td className="py-3 pl-2 text-right whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-500/30 text-[11px] font-medium text-emerald-500">
                            ✓ {t('Réussi', 'Success')}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-obsidian-700/50 caption-5 text-platinum-400">
            <span>
              {t('Affichage de', 'Showing')} {(safePage - 1) * pageSize + (paginated.length > 0 ? 1 : 0)}{' '}
              {t('à', 'to')} {(safePage - 1) * pageSize + paginated.length} {t('sur', 'of')} {filtered.length}{' '}
              {t('transactions', 'transactions')}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-7 w-7 rounded-lg border border-obsidian-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label={t('Page précédente', 'Previous page')}
              >
                <CaretLeft className="h-3.5 w-3.5" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 4).map((pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={`h-7 min-w-[28px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                    safePage === pNum ? 'champagne-button-surface' : 'border border-obsidian-700 text-platinum-300'
                  }`}
                >
                  {pNum}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-7 w-7 rounded-lg border border-obsidian-700 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label={t('Page suivante', 'Next page')}
              >
                <CaretRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Card>

        {/* Embedded Transaction Details Card */}
        <Card className="lg:col-span-4 p-6 space-y-5">
          <h3 className="title-3 text-platinum-50 font-semibold">
            {t('Détails de la transaction', 'Transaction details')}
          </h3>

          {selectedTx ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/30 caption-5 font-semibold text-emerald-500">
                    ✓ {t('Transaction réussie', 'Transaction succeeded')}
                  </span>
                  <div
                    className={`heading-4 font-bold font-mono tabular-nums ${
                      selectedTx.direction === 'CREDIT' ? 'text-emerald-500' : 'text-platinum-50'
                    }`}
                  >
                    {selectedTx.direction === 'CREDIT' ? '+' : '-'}{' '}
                    {formatMinorToCurrency(selectedTx.amountMinor)}
                  </div>
                  <div className="caption-3 font-semibold text-platinum-50">{selectedTx.counterpartyName}</div>
                  <div className="caption-5 text-platinum-400">{selectedTx.reason}</div>
                </div>

                <GoldShieldPadlockArtwork size="sm" />
              </div>

              <div className="space-y-3 pt-3 border-t border-obsidian-700/60 caption-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-platinum-400">
                    <Calendar className="h-4 w-4" />
                    {t('Date', 'Date')}
                  </span>
                  <span className="text-platinum-50 font-medium">
                    {new Date(selectedTx.createdAt).toLocaleString(locale, {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-platinum-400">
                    <Hash className="h-4 w-4" />
                    {t('Référence', 'Reference')}
                  </span>
                  <span className="font-mono text-platinum-50">{selectedTx.id}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-platinum-400">
                    <FileText className="h-4 w-4" />
                    {t('Description', 'Description')}
                  </span>
                  <span className="text-platinum-200 truncate max-w-[165px]">{selectedTx.reason}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-full border border-obsidian-700 bg-obsidian-950/70 hover:border-gold-400/50 caption-3 font-medium text-platinum-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <DownloadSimple className="h-4 w-4 text-gold-400" />
                <span>{t('Télécharger le reçu', 'Download receipt')}</span>
              </button>
            </>
          ) : (
            <p className="caption-3 text-platinum-400">{t('Sélectionnez une ligne.', 'Select a row.')}</p>
          )}
        </Card>
      </div>

      {/* 3. BOTTOM 4 CARDS: Solde total + Dépenses + Revenus + OmniPay Premium */}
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
            <CreditCard className="h-4 w-4 text-crimson-500" />
            <span>{t('Dépenses ce mois', 'Expenses this month')}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="title-1 font-bold text-platinum-50 tabular-nums">- {formatMinorToCurrency(monthlyOutflowMinor)}</span>
            <span className="caption-5 text-crimson-500 font-semibold">↓ -8.2%</span>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center gap-2 caption-4 text-platinum-400">
            <TrendUp className="h-4 w-4 text-emerald-500" />
            <span>{t('Revenus ce mois', 'Income this month')}</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="title-1 font-bold text-platinum-50 tabular-nums">+ {formatMinorToCurrency(monthlyInflowMinor)}</span>
            <span className="caption-5 text-emerald-500 font-semibold">↑ +15.7%</span>
          </div>
        </Card>

        <OmniPayPremiumPromoCard
          compact
          subtitle={t('Une expérience bancaire encore plus exclusive', 'An even more exclusive banking experience')}
          ctaLabel={t('Découvrir', 'Discover')}
          onClick={() => onNavigate('settings')}
        />
      </div>
    </div>
  );
}
