import { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Wallet,
  PaperPlaneTilt,
  Plus,
  DownloadSimple,
  CreditCard,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
  PiggyBank,
  TrendUp,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { Transaction } from '@/features/transactions/transactions.types';
import { MiniGoldCardArtwork, OmniPayPremiumPromoCard } from '@/shared/ui/illustrations/LuxuryBankIllustrations';
import { toast } from '@/shared/ui/toast/toast.store';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface AccountsPageProps {
  fullName: string;
  iban: string;
  balanceMinor: number;
  transactions: Transaction[];
  transfersAllowed: boolean;
  onNavigate: (tab: NavTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export function AccountsPage({
  fullName,
  iban,
  balanceMinor,
  transactions,
  transfersAllowed,
  onNavigate,
  onSelectTransaction,
}: AccountsPageProps) {
  const { locale, t } = useI18n();
  const [range, setRange] = useState<'1M' | '3M' | '6M' | '1A'>('6M');

  const savingsMinor = 1250000; // 12 500,00 $
  const investmentMinor = 4520000; // 45 200,00 $

  const evolutionSeries =
    range === '1M'
      ? [
          { m: 'S1', main: 21500, savings: 11200 },
          { m: 'S2', main: 22800, savings: 11600 },
          { m: 'S3', main: 23400, savings: 12100 },
          { m: 'S4', main: 24850, savings: 12500 },
        ]
      : [
          { m: t('Juin', 'Jun'), main: 15000, savings: 5000 },
          { m: t('Juil', 'Jul'), main: 24500, savings: 9000 },
          { m: t('Août', 'Aug'), main: 20500, savings: 9800 },
          { m: t('Sep', 'Sep'), main: 29500, savings: 12000 },
          { m: t('Oct', 'Oct'), main: 27800, savings: 11500 },
          { m: t('Nov', 'Nov'), main: 35000, savings: 25000 },
        ];

  const downloadRib = () => {
    const content = [
      'OMNIPAY ZERO-TRUST PRIVATE BANKING — RIB / IBAN STATEMENT',
      `Titulaire / Holder : ${fullName}`,
      `IBAN               : ${iban}`,
      'BIC / SWIFT        : OMNIUS33XXX',
      `Solde / Balance    : ${formatMinorToCurrency(balanceMinor)}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'omnipay-rib-iban.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(t('RIB téléchargé', 'Bank statement downloaded'), t('Attestation IBAN exportée.', 'IBAN certificate exported.'));
  };

  return (
    <div className="space-y-6">
      {/* 1. ARCHITECTURAL HERO */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900 p-6 sm:p-7">
        <img src={authBackdropImg} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-65" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(var(--tw-obsidian-900), 0.96) 0%, rgba(var(--tw-obsidian-900), 0.85) 45%, rgba(var(--tw-obsidian-900), 0.35) 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="caption-4 text-platinum-400">
              <button type="button" onClick={() => onNavigate('dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Comptes', 'Accounts')}</span>
            </div>
            <h1 className="heading-4 text-platinum-50 flex items-center gap-3">
              <span className="h-9 w-9 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <Wallet className="h-5 w-5" weight="duotone" />
              </span>
              <span>{t('Mes Comptes', 'My Accounts')}</span>
            </h1>
            <p className="caption-2 text-platinum-300">
              {t('Gérez tous vos comptes bancaires en un seul endroit.', 'Manage all your private accounts in one place.')}
            </p>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-[#C5A15A]/30 text-right italic title-4 text-platinum-50 self-start sm:self-center">
            {t('Votre patrimoine, notre priorité.', 'Your wealth, our priority.')}
          </div>
        </div>
      </section>

      {/* 2. TOP 3 ACCOUNT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            title: t('Compte Principal', 'Main Account'),
            tag: t('Compte courant', 'Checking'),
            amount: balanceMinor,
            delta: '+12.5%',
            last4: '4587',
            icon: Wallet,
            action: () => onNavigate('transactions'),
          },
          {
            title: t('Compte Épargne', 'Savings Account'),
            tag: t('Épargne', 'Savings'),
            amount: savingsMinor,
            delta: '+8.3%',
            last4: '7321',
            icon: PiggyBank,
            action: () => onNavigate('analytics'),
          },
          {
            title: t('Compte Investissement', 'Investment Account'),
            tag: t('Investissement', 'Investment'),
            amount: investmentMinor,
            delta: '+15.7%',
            last4: '9102',
            icon: TrendUp,
            action: () => onNavigate('analytics'),
          },
        ].map((acc) => {
          const Icon = acc.icon;
          return (
            <Card key={acc.title} className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-gold-400" weight="duotone" />
                  <span className="title-4 font-semibold text-platinum-50">{acc.title}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-gold-400/12 border border-gold-400/30 caption-5 text-gold-400">
                  {acc.tag}
                </span>
              </div>

              <div className="grid grid-cols-12 gap-3 items-center">
                <div className="col-span-5">
                  <MiniGoldCardArtwork holderName="" cardNumber={`•••• ${acc.last4}`} tier="" />
                </div>
                <div className="col-span-7 space-y-2 text-right">
                  <div className="title-1 font-bold text-platinum-50 tabular-nums">
                    {formatMinorToCurrency(acc.amount)}
                  </div>
                  <div className="caption-4 text-emerald-500 font-semibold">↑ {acc.delta}</div>
                  <button
                    type="button"
                    onClick={acc.action}
                    className="w-full py-1.5 px-3 rounded-full border border-obsidian-700 bg-obsidian-950/70 caption-5 text-platinum-200 hover:border-gold-400/50 transition-colors cursor-pointer"
                  >
                    {t('Voir les détails →', 'View details →')}
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 3. MIDDLE: Multi-account Chart (7/12) + Quick Actions (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TrendUp className="h-5 w-5 text-gold-400" />
              <h2 className="title-3 text-platinum-50 font-semibold">
                {t('Évolution de vos comptes', 'Account balances over time')}
              </h2>
            </div>

            <div className="flex items-center gap-1 bg-obsidian-950 p-1 rounded-full border border-obsidian-700/80">
              {(['1M', '3M', '6M', '1A'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded-full caption-5 font-semibold transition-colors cursor-pointer ${
                    range === r ? 'champagne-button-surface' : 'text-platinum-400 hover:text-platinum-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={evolutionSeries} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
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
                <Line type="monotone" dataKey="main" name={t('Compte Principal', 'Main Account')} stroke="#C5A15A" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="savings" name={t('Compte Épargne', 'Savings Account')} stroke="#3F3523" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-gold-400" />
            <h2 className="title-3 text-platinum-50 font-semibold">
              {t('Actions rapides', 'Quick actions')}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {transfersAllowed && (
              <button
                type="button"
                onClick={() => onNavigate('transfers')}
                className="p-4 rounded-2xl bg-obsidian-950/70 border border-obsidian-700/80 hover:border-gold-400/50 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <PaperPlaneTilt className="h-5 w-5 text-gold-400" />
                <span className="caption-3 text-platinum-50">{t('Effectuer un virement', 'Make a transfer')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => toast.info(t('Sous-compte vérifié', 'Verified sub-account'), t('Vos 3 compartiments bancaires sont déjà actifs.', 'All 3 account compartments are active.'))}
              className="p-4 rounded-2xl bg-obsidian-950/70 border border-obsidian-700/80 hover:border-gold-400/50 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
            >
              <Plus className="h-5 w-5 text-gold-400" />
              <span className="caption-3 text-platinum-50">{t('Ajouter un compte', 'Open sub-account')}</span>
            </button>
            <button
              type="button"
              onClick={downloadRib}
              className="p-4 rounded-2xl bg-obsidian-950/70 border border-obsidian-700/80 hover:border-gold-400/50 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
            >
              <DownloadSimple className="h-5 w-5 text-gold-400" />
              <span className="caption-3 text-platinum-50">{t('Télécharger un RIB', 'Download IBAN')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('cards')}
              className="p-4 rounded-2xl bg-obsidian-950/70 border border-obsidian-700/80 hover:border-gold-400/50 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
            >
              <CreditCard className="h-5 w-5 text-gold-400" />
              <span className="caption-3 text-platinum-50">{t('Voir mes cartes', 'View my cards')}</span>
            </button>
          </div>
        </Card>
      </div>

      {/* 4. BOTTOM: OmniPay Premium Wide (7/12) + Activité récente (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <OmniPayPremiumPromoCard
            subtitle={t('Profitez d’avantages exclusifs pour une expérience bancaire supérieure.', 'Enjoy exclusive benefits for a superior private banking experience.')}
            ctaLabel={t('Découvrir', 'Discover')}
            onClick={() => onNavigate('settings')}
            className="h-full"
          />
        </div>

        <Card className="lg:col-span-5 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="title-3 text-platinum-50 font-semibold">{t('Activité récente', 'Recent activity')}</h3>
            <button type="button" onClick={() => onNavigate('transactions')} className="caption-4 text-gold-400 hover:underline cursor-pointer">
              {t('Voir tout →', 'View all →')}
            </button>
          </div>

          <div className="space-y-2.5">
            {transactions.slice(0, 3).map((tx) => {
              const isCredit = tx.direction === 'CREDIT';
              const Icon = isCredit ? ArrowDownLeft : tx.category === 'shopping' ? ShoppingBag : ArrowUpRight;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onSelectTransaction(tx)}
                  className="w-full p-2.5 rounded-xl bg-obsidian-950/60 hover:bg-obsidian-800/70 border border-obsidian-700/60 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${isCredit ? 'bg-emerald-500/12 text-emerald-500' : 'bg-crimson-500/12 text-crimson-500'}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="caption-4 font-semibold text-platinum-50 truncate">{tx.counterpartyName}</div>
                      <div className="caption-5 text-platinum-400">
                        {new Date(tx.createdAt).toLocaleDateString(locale)}
                      </div>
                    </div>
                  </div>
                  <span className={`font-mono caption-4 font-semibold shrink-0 ${isCredit ? 'text-emerald-500' : 'text-crimson-500'}`}>
                    {isCredit ? '+' : '-'} {formatMinorToCurrency(tx.amountMinor)}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
