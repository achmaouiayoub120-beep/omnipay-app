import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  ShieldCheck,
  LockKey,
  Shield,
  PiggyBank,
  ArrowDownLeft,
  ArrowUpRight,
  ShoppingBag,
  CheckCircle,
  Wallet,
  CreditCard,
  WifiHigh,
  Gauge,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { formatMinorToCurrency } from '@/shared/lib/money';
import { Transaction } from '@/features/transactions/transactions.types';
import { MiniGoldCardArtwork, OmniPayPremiumPromoCard } from '@/shared/ui/illustrations/LuxuryBankIllustrations';
import authBackdropImg from '@/assets/auth-backdrop.jpg';

export interface DashboardPageProps {
  firstName: string;
  fullName: string;
  iban: string;
  balanceMinor: number;
  transactions: Transaction[];
  transfersAllowed: boolean;
  controlTowerAllowed: boolean;
  onNavigate: (tab: NavTab) => void;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenControlTower: () => void;
}

export function DashboardPage({
  firstName,
  fullName,
  iban,
  balanceMinor,
  transactions,
  onNavigate,
  onSelectTransaction,
  controlTowerAllowed,
  onOpenControlTower,
}: DashboardPageProps) {
  const { locale, t } = useI18n();
  const [chartDays, setChartDays] = useState<'7D' | '30D'>('7D');
  const [premiumOpen, setPremiumOpen] = useState(false);

  const recentThree = transactions.slice(0, 3);
  const savingsMinor = 245075; // 2 450,75 $

  const chartSeries = [
    { day: t('Lun 19', 'Mon 19'), val: 1120 },
    { day: t('Mar 20', 'Tue 20'), val: 1580 },
    { day: t('Mer 21', 'Wed 21'), val: 1320 },
    { day: t('Jeu 22', 'Thu 22'), val: 2420 },
    { day: t('Ven 23', 'Fri 23'), val: 2050 },
    { day: t('Sam 24', 'Sat 24'), val: 2850 },
    { day: t('Dim 25', 'Sun 25'), val: Math.max(1200, Math.round(balanceMinor / 100) + 1900) },
  ];

  const series30 = [
    { day: 'S1', val: 1450 },
    { day: 'S2', val: 1980 },
    { day: 'S3', val: 2540 },
    { day: 'S4', val: Math.max(1800, Math.round(balanceMinor / 100) + 2100) },
  ];

  const activeData = chartDays === '7D' ? chartSeries : series30;

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER (Architectural Atrium + 3D Card + 3 Floating Security Pills) */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 shadow-elevation-2 min-h-[218px]">
        {/* Architectural bank facade right backdrop */}
        <img
          src={authBackdropImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(var(--tw-obsidian-900), 0.96) 0%, rgba(var(--tw-obsidian-900), 0.85) 38%, rgba(var(--tw-obsidian-900), 0.22) 72%, rgba(var(--tw-obsidian-900), 0.45) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          {/* Welcome Text Left */}
          <div className="xl:col-span-5 space-y-3">
            <p className="title-3 text-gold-400 font-medium">
              {t('Bonjour', 'Hello')} {firstName} 👋
            </p>
            <h1 className="heading-4 sm:heading-3 text-platinum-50 leading-tight">
              {t('Bienvenue sur OmniPay', 'Welcome to OmniPay')}
            </h1>
            <p className="body-4 text-platinum-200 max-w-md">
              {t(
                'Une expérience bancaire premium, sécurisée par notre technologie Zero-Trust.',
                'A private banking experience protected by our Zero-Trust architecture.'
              )}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full champagne-button-surface caption-3 font-semibold shadow-elevation-1 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
              >
                <span>{t('Découvrir plus', 'Discover more')}</span>
                <span>→</span>
              </button>
              {controlTowerAllowed && (
                <button
                  type="button"
                  onClick={onOpenControlTower}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-obsidian-950/75 border border-[#C5A15A]/45 caption-4 text-gold-400 hover:bg-obsidian-800 transition-colors cursor-pointer"
                >
                  <Gauge className="h-4 w-4" />
                  <span>{t('Tour de Contrôle', 'Control Tower')}</span>
                </button>
              )}
            </div>
          </div>

          {/* Center 3D Tilted Bank Card */}
          <div className="xl:col-span-4 flex justify-center">
            <div className="w-[260px] sm:w-[290px] transform -rotate-3 hover:rotate-0 transition-transform duration-300">
              <MiniGoldCardArtwork
                holderName={fullName}
                cardNumber="4532  5678  9012  3456"
                tier="VISA"
              />
            </div>
          </div>

          {/* Right 3 Security Badges Stack */}
          <div className="xl:col-span-3 flex flex-col gap-2.5">
            {[
              {
                icon: ShieldCheck,
                title: 'Zero-Trust',
                sub: t('Sécurité maximale', 'Maximum security'),
              },
              {
                icon: LockKey,
                title: t('MFA Activée', 'MFA Enabled'),
                sub: t('Authentification forte', 'Strong authentication'),
              },
              {
                icon: Shield,
                title: t('Session Chiffrée', 'Encrypted Session'),
                sub: t('Protection totale', 'Total protection'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate('security')}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-[#C5A15A]/30 text-left hover:border-gold-400/60 transition-colors cursor-pointer"
                >
                  <div className="h-8 w-8 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400 shrink-0">
                    <Icon className="h-4 w-4" weight="fill" />
                  </div>
                  <div className="min-w-0">
                    <div className="caption-4 font-semibold text-platinum-50 truncate">{item.title}</div>
                    <div className="caption-5 text-platinum-400 truncate">{item.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. MIDDLE ROW: Mes comptes (7/12) + Transactions récentes (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Mes comptes */}
        <Card className="lg:col-span-7 p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
                <Wallet className="h-4 w-4" weight="duotone" />
              </div>
              <h2 className="title-2 text-platinum-50 font-semibold">
                {t('Mes comptes', 'My accounts')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('accounts')}
              className="caption-4 text-gold-400 hover:underline font-medium cursor-pointer"
            >
              {t('Voir tous →', 'View all →')}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Gold Gradient Main Account Card */}
            <div
              onClick={() => onNavigate('accounts')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNavigate('accounts')}
              className="rounded-2xl p-5 text-[#FFF9EC] flex flex-col justify-between min-h-[156px] shadow-elevation-2 cursor-pointer transition-transform hover:-translate-y-0.5"
              style={{
                background: 'linear-gradient(125deg, #9F7B32 0%, #C5A15A 55%, #DFC081 100%)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="title-3 font-semibold">{t('Compte Principal', 'Main Account')}</div>
                  <div className="text-[11px] font-mono text-[#FFF6DE]/85 mt-0.5 truncate max-w-[195px]">
                    IBAN : {iban}
                  </div>
                </div>
                <CreditCard className="h-6 w-6 text-[#FFF6DE]/80 shrink-0" />
              </div>

              <div className="flex items-end justify-between gap-2 pt-4">
                <span className="heading-4 font-bold tabular-nums tracking-tight">
                  {formatMinorToCurrency(balanceMinor)}
                </span>
                <span className="caption-4 font-semibold text-emerald-100 bg-black/20 px-2 py-0.5 rounded-full">
                  ↑ +2.5%
                </span>
              </div>
            </div>

            {/* Warm Ivory Savings Account Card */}
            <div
              onClick={() => onNavigate('accounts')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onNavigate('accounts')}
              className="rounded-2xl p-5 bg-obsidian-950/75 border border-obsidian-700/80 flex flex-col justify-between min-h-[156px] cursor-pointer transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="title-3 font-semibold text-platinum-50">
                  {t('Compte Épargne', 'Savings Account')}
                </div>
                <div className="h-11 w-11 rounded-2xl bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400 shrink-0">
                  <PiggyBank className="h-6 w-6" weight="duotone" />
                </div>
              </div>

              <div className="flex items-end justify-between gap-2 pt-4">
                <span className="heading-4 font-bold text-platinum-50 tabular-nums">
                  {formatMinorToCurrency(savingsMinor)}
                </span>
                <span className="caption-4 font-semibold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  ↑ +1.2%
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('accounts')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-obsidian-950 border border-obsidian-700/80 caption-4 font-medium text-platinum-200 hover:border-gold-400/50 hover:text-gold-400 transition-colors cursor-pointer"
            >
              <span>{t('Gérer mes comptes →', 'Manage accounts →')}</span>
            </button>
          </div>
        </Card>

        {/* Transactions récentes */}
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
                <WifiHigh className="h-4 w-4 rotate-90" />
              </div>
              <h2 className="title-2 text-platinum-50 font-semibold">
                {t('Transactions récentes', 'Recent transactions')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="caption-4 text-gold-400 hover:underline font-medium cursor-pointer"
            >
              {t('Voir toutes →', 'View all →')}
            </button>
          </div>

          <div className="space-y-3 flex-1 flex flex-col justify-center">
            {recentThree.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-obsidian-950/60 border border-obsidian-700/60 caption-4 text-platinum-400">
                {t('Aucune opération sur cette session.', 'No operations in this session.')}
              </div>
            ) : (
              recentThree.map((tx) => {
                const isCredit = tx.direction === 'CREDIT';
                const Icon = isCredit
                  ? ArrowDownLeft
                  : tx.category === 'shopping'
                  ? ShoppingBag
                  : ArrowUpRight;
                const timeStr = new Date(tx.createdAt).toLocaleTimeString(locale, {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onSelectTransaction(tx)}
                    className="w-full p-3 rounded-xl bg-obsidian-950/60 hover:bg-obsidian-800/70 border border-obsidian-700/60 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 ${
                          isCredit
                            ? 'bg-emerald-500/12 text-emerald-500'
                            : tx.category === 'shopping'
                            ? 'bg-sky-500/12 text-sky-400'
                            : 'bg-amber-500/12 text-amber-500'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="caption-3 font-semibold text-platinum-50 truncate">
                          {tx.counterpartyName}
                        </div>
                        <div className="caption-5 text-platinum-400 truncate">
                          {tx.reason} · {timeStr}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`font-mono tabular-nums caption-3 font-semibold shrink-0 ${
                        isCredit ? 'text-emerald-500' : 'text-crimson-500'
                      }`}
                    >
                      {isCredit ? '+' : '-'} {formatMinorToCurrency(tx.amountMinor)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* 3. BOTTOM ROW: Évolution solde (5/12) + Statut sécurité 100% (3/12) + OmniPay Premium (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Chart Card */}
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="title-3 text-platinum-50 font-semibold">
                {t('Évolution de votre solde', 'Balance evolution')}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="heading-4 font-bold text-platinum-50 tabular-nums">
                  {formatMinorToCurrency(balanceMinor + 385000)}
                </span>
                <span className="caption-4 font-semibold text-emerald-500">↑ +12.5%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setChartDays((d) => (d === '7D' ? '30D' : '7D'))}
              className="px-3 py-1 rounded-full bg-obsidian-950 border border-obsidian-700/80 caption-5 text-platinum-200 hover:border-gold-400/50 cursor-pointer"
            >
              {chartDays === '7D' ? t('7 derniers jours ⌄', 'Last 7 days ⌄') : t('30 derniers jours ⌄', 'Last 30 days ⌄')}
            </button>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activeData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashBalanceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5A15A" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border-subtle)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="var(--color-text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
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
                  fill="url(#dashBalanceGrad)"
                  dot={{ r: 3.5, fill: '#C5A15A', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Statut de sécurité Gauge 100% */}
        <Card className="lg:col-span-3 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" weight="fill" />
            <h3 className="title-3 text-platinum-50 font-semibold">
              {t('Statut de sécurité', 'Security status')}
            </h3>
          </div>

          {/* Radial Arc Gauge */}
          <div className="flex flex-col items-center justify-center py-1">
            <div className="relative w-36 h-20 flex items-end justify-center">
              <svg viewBox="0 0 120 68" className="w-full h-full">
                <path
                  d="M12 60 A48 48 0 0 1 108 60"
                  fill="none"
                  stroke="rgba(16, 185, 129, 0.16)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d="M12 60 A48 48 0 0 1 108 60"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute bottom-1 text-center">
                <div className="heading-5 font-bold text-platinum-50 leading-none">100%</div>
                <div className="caption-5 text-emerald-500 mt-1">{t('Compte sécurisé', 'Secured account')}</div>
              </div>
            </div>
          </div>

          <ul className="space-y-1.5 caption-5 text-platinum-200">
            <li className="flex items-center gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" weight="fill" />
              <span>{t('MFA active', 'MFA active')}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" weight="fill" />
              <span>{t('Surveillance en temps réel', 'Real-time monitoring')}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" weight="fill" />
              <span>{t('Conformité RGPD', 'GDPR compliant')}</span>
            </li>
          </ul>

          <button
            type="button"
            onClick={() => onNavigate('security')}
            className="w-full py-2 rounded-full bg-obsidian-950 border border-obsidian-700/80 caption-4 font-medium text-platinum-200 hover:border-gold-400/50 transition-colors cursor-pointer"
          >
            {t('Détails de la sécurité →', 'Security details →')}
          </button>
        </Card>

        {/* OmniPay Premium Card */}
        <div className="lg:col-span-4 flex flex-col">
          <OmniPayPremiumPromoCard
            subtitle={t('Plus qu’une banque, un partenaire de confiance.', 'More than a bank, a trusted wealth partner.')}
            ctaLabel={t('Explorer les avantages', 'Explore benefits')}
            onClick={() => {
              setPremiumOpen(true);
              onNavigate('settings');
            }}
            className="h-full"
          />
          {premiumOpen && null}
        </div>
      </div>
    </div>
  );
}
