import { useState, useEffect, useMemo } from 'react';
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
  Users,
  ArrowsLeftRight,
  CreditCard,
  ShieldCheck,
  Database,
  PlugsConnected,
  LockKey,
  CloudCheck,
  ArrowsClockwise,
  CheckCircle,
  WarningCircle,
  ClockCounterClockwise,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useAdminStore } from '@/features/admin/admin.store';
import { AdminTab } from '@/features/admin/admin.types';
import { AdminKpiCard } from '@/features/admin/components/AdminKpiCard';
import { AdminPremiumBanner } from '@/features/admin/components/AdminPremiumBanner';
import { useCardsStore } from '@/features/cards/cards.store';
import { useSecurityStore } from '@/features/security/security.store';
import { Transaction } from '@/features/transactions/transactions.types';
import { formatMinorToCurrency } from '@/shared/lib/money';
import logoImg from '@/assets/logo.png';
import authBackdropImg from '@/assets/auth-backdrop.jpg';
import shieldPodiumImg from '@/assets/admin/admin-shield-podium.jpg';

export interface AdminDashboardPageProps {
  transactions: Transaction[];
  onNavigate: (tab: AdminTab) => void;
  onOpenControlTower: () => void;
}

const SERVICE_DONUT_COLORS = ['#C5A15A', '#94702D', '#DFC081', '#EFE3C8'];

export function AdminDashboardPage({
  transactions,
  onNavigate,
  onOpenControlTower,
}: AdminDashboardPageProps) {
  const { t } = useI18n();
  const { users, healthSnapshots, healthChecking, refreshHealth, policies } = useAdminStore();
  const { cards } = useCardsStore();
  const { auditLogs } = useSecurityStore();

  const [range, setRange] = useState<'7J' | '30J' | '90J' | '1A'>('90J');

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  const activeCardsCount = useMemo(() => cards.filter((c) => !c.isFrozen).length, [cards]);
  const enabledPoliciesCount = policies.filter((p) => p.enabled).length;
  const securityScore = policies.length
    ? Math.round((enabledPoliciesCount / policies.length) * 100 * 100) / 100
    : 100;

  const chartData = useMemo(() => {
    const baseTx = Math.max(transactions.length * 320, 4800);
    if (range === '7J') {
      return [
        { label: t('Lun', 'Mon'), users: 2100, tx: baseTx - 900, cards: 1450 },
        { label: t('Mar', 'Tue'), users: 2240, tx: baseTx - 400, cards: 1510 },
        { label: t('Mer', 'Wed'), users: 2310, tx: baseTx + 150, cards: 1580 },
        { label: t('Jeu', 'Thu'), users: 2390, tx: baseTx + 420, cards: 1620 },
        { label: t('Ven', 'Fri'), users: 2450, tx: baseTx + 910, cards: 1680 },
        { label: t('Sam', 'Sat'), users: 2470, tx: baseTx + 1100, cards: 1710 },
        { label: t('Dim', 'Sun'), users: 2487, tx: baseTx + 1350, cards: 1740 },
      ];
    }
    if (range === '30J') {
      return [
        { label: 'S1', users: 1980, tx: 10400, cards: 4100 },
        { label: 'S2', users: 2140, tx: 11800, cards: 4650 },
        { label: 'S3', users: 2320, tx: 13400, cards: 5200 },
        { label: 'S4', users: 2487, tx: 14950, cards: 5890 },
      ];
    }
    if (range === '1A') {
      return [
        { label: 'T1', users: 9800, tx: 6400, cards: 2800 },
        { label: 'T2', users: 13400, tx: 9200, cards: 4100 },
        { label: 'T3', users: 17800, tx: 11900, cards: 5600 },
        { label: 'T4', users: 24780, tx: 15620, cards: 7850 },
      ];
    }
    return [
      { label: 'Sep', users: 10200, tx: 5800, cards: 2400 },
      { label: 'Oct', users: 14900, tx: 8900, cards: 4100 },
      { label: 'Nov', users: 15400, tx: 9900, cards: 4950 },
      { label: t('Déc', 'Dec'), users: 18600, tx: 13200, cards: 7800 },
    ];
  }, [range, transactions.length, t]);

  const serviceBreakdown = [
    { name: 'Transactions', value: 78.5 },
    { name: t('Cartes', 'Cards'), value: 12.3 },
    { name: t('Virements', 'Transfers'), value: 6.7 },
    { name: t('Autres', 'Other'), value: 2.5 },
  ];

  const recentFeed = useMemo(() => {
    const txItems = transactions.slice(0, 2).map((tx) => ({
      id: `tx-${tx.id}`,
      title: `${tx.counterpartyName} · ${formatMinorToCurrency(tx.amountMinor)}`,
      time: new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      badge: tx.status === 'SUCCESS' ? t('Succès', 'Success') : tx.status,
      tone: tx.status === 'SUCCESS' ? 'success' : 'info',
      target: 'admin-transactions' as AdminTab,
    }));
    const auditItems = auditLogs.slice(0, 2).map((a) => ({
      id: `aud-${a.id}`,
      title: a.details,
      time: new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      badge: a.severity === 'INFO' ? 'Info' : a.severity,
      tone: a.severity === 'CRITICAL' ? 'danger' : 'info',
      target: 'admin-audit' as AdminTab,
    }));
    return [...txItems, ...auditItems].slice(0, 4);
  }, [transactions, auditLogs, t]);

  const serviceIcons = {
    'auth-service': Database,
    'transaction-service': ArrowsLeftRight,
    'notification-service': PlugsConnected,
    gateway: CloudCheck,
  };

  const allUp = healthSnapshots.every((h) => h.status === 'UP');

  return (
    <div className="space-y-6">
      {/* 1. ARCHITECTURAL ADMIN HERO HEADER */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 p-6 sm:p-7 shadow-elevation-2">
        <img
          src={authBackdropImg}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-right opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(var(--tw-obsidian-900), 0.96) 0%, rgba(var(--tw-obsidian-900), 0.84) 44%, rgba(var(--tw-obsidian-900), 0.25) 100%)',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="caption-4 text-gold-400 font-medium">
              Admin &gt; <span className="text-platinum-50">{t('Tableau de bord', 'Dashboard')}</span>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <img
                src={logoImg}
                alt="OmniPay"
                className="h-9 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
              />
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('Bienvenue Admin !', 'Welcome Admin!')}
                </h1>
                <p className="caption-2 text-platinum-300">
                  {t(
                    'Voici un aperçu global de votre plateforme bancaire OmniPay Zero-Trust.',
                    'Global real-time overview of your OmniPay Zero-Trust banking platform.'
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="self-start lg:self-center px-5 py-3.5 rounded-2xl bg-obsidian-950/75 backdrop-blur-md border border-[#C5A15A]/35 shadow-elevation-1 text-right">
            <div className="caption-2 font-semibold text-platinum-50">
              {t('Administration sécurisée,', 'Secured administration,')}
            </div>
            <div className="caption-2 font-semibold text-gold-400">
              {t('contrôle total.', 'complete control.')}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUR GLOBAL KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <AdminKpiCard
          label={t('Utilisateurs Totaux', 'Total Users')}
          value={String(users.length)}
          trend={t(`${users.filter((u) => u.verified).length} vérifiés KYC`, `${users.filter((u) => u.verified).length} KYC verified`)}
          tone="gold"
          icon={<Users className="h-5 w-5" weight="fill" />}
          watermarkIcon={<Users className="h-12 w-12" weight="duotone" />}
          onClick={() => onNavigate('admin-users')}
        />
        <AdminKpiCard
          label={t('Transactions Suivies', 'Monitored Transactions')}
          value={String(transactions.length)}
          trend={t(`${transactions.filter((x) => x.status === 'SUCCESS').length} exécutées`, `${transactions.filter((x) => x.status === 'SUCCESS').length} settled`)}
          tone="gold"
          icon={<ArrowsLeftRight className="h-5 w-5" weight="bold" />}
          watermarkIcon={<ArrowsLeftRight className="h-12 w-12" weight="duotone" />}
          onClick={() => onNavigate('admin-transactions')}
        />
        <AdminKpiCard
          label={t('Cartes Actives', 'Active Cards')}
          value={`${activeCardsCount} / ${cards.length}`}
          trend={t('Contrôle 3D & Plafonds', '3D Controls & Limits')}
          tone="gold"
          icon={<CreditCard className="h-5 w-5" weight="fill" />}
          watermarkIcon={<CreditCard className="h-12 w-12" weight="duotone" />}
          onClick={() => onNavigate('admin-cards')}
        />
        <AdminKpiCard
          label={t('Taux de Sécurité', 'Security Score')}
          value={`${securityScore.toFixed(0)}%`}
          trend={t(`${enabledPoliciesCount}/${policies.length} politiques actives`, `${enabledPoliciesCount}/${policies.length} active policies`)}
          tone="emerald"
          icon={<ShieldCheck className="h-5 w-5" weight="fill" />}
          watermarkIcon={<ShieldCheck className="h-12 w-12" weight="duotone" />}
          onClick={() => onNavigate('admin-security')}
        />
      </div>

      {/* 3. MIDDLE ANALYTICS ROW: ÉVOLUTION GLOBALE (8/12) + RÉPARTITION PAR SERVICE (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-8 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
                <ArrowsLeftRight className="h-4 w-4" />
              </span>
              <h2 className="title-3 font-semibold text-platinum-50">
                {t('Évolution Globale', 'Global Evolution')}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(['7J', '30J', '90J', '1A'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setRange(p)}
                  className={`px-3 py-1 rounded-full caption-5 font-semibold transition-colors cursor-pointer ${
                    range === p
                      ? 'champagne-button-surface'
                      : 'bg-obsidian-950/60 border border-obsidian-700/70 text-platinum-400 hover:text-platinum-50'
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
              {t('Utilisateurs', 'Users')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#6A4E1A]" />
              Transactions
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#DFC081]" />
              {t('Cartes', 'Cards')}
            </span>
          </div>

          <div className="h-[225px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminEvoGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C5A15A" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#C5A15A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,112,45,0.12)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8B8579' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#8B8579' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#C5A15A" strokeWidth={2.5} fill="url(#adminEvoGold)" />
                <Area type="monotone" dataKey="tx" stroke="#6A4E1A" strokeWidth={2} fillOpacity={0} />
                <Area type="monotone" dataKey="cards" stroke="#DFC081" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-lg bg-gold-400/15 border border-gold-400/35 flex items-center justify-center text-gold-400">
              <LockKey className="h-4 w-4" />
            </span>
            <h2 className="title-3 font-semibold text-platinum-50">
              {t('Répartition par Service', 'Service Breakdown')}
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="relative h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={serviceBreakdown}
                    dataKey="value"
                    innerRadius={42}
                    outerRadius={64}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {serviceBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={SERVICE_DONUT_COLORS[idx % SERVICE_DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="title-3 font-bold text-platinum-50">78.5%</span>
                <span className="text-[10px] text-platinum-400">{t('Utilisation', 'Usage')}</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 caption-4">
              {serviceBreakdown.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-platinum-200 truncate">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ background: SERVICE_DONUT_COLORS[idx] }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <strong className="font-mono text-platinum-50 tabular-nums">{item.value}%</strong>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('admin-analytics')}
            className="w-full py-2 rounded-full border border-obsidian-700/70 bg-obsidian-950/60 caption-4 font-medium text-platinum-200 hover:border-gold-400/50 transition-colors cursor-pointer"
          >
            {t('Ouvrir Analyses complètes →', 'Open Full Analytics →')}
          </button>
        </Card>
      </div>

      {/* 4. BOTTOM 3-PANEL ROW: ACTIVITÉ RÉCENTE | OMNIPAY ADMIN PRO | STATUT DU SYSTÈME (LIVE PROBES) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Activité Récente */}
        <Card className="lg:col-span-4 p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="title-4 font-semibold text-platinum-50 flex items-center gap-2">
              <ClockCounterClockwise className="h-4 w-4 text-gold-400" />
              <span>{t('Activité Récente', 'Recent Activity')}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('admin-audit')}
              className="caption-5 text-gold-400 hover:underline cursor-pointer"
            >
              {t('Voir tout →', 'View all →')}
            </button>
          </div>

          <div className="space-y-2">
            {recentFeed.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.target)}
                className="w-full p-2.5 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 hover:border-gold-400/45 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="caption-4 text-platinum-50 font-medium truncate">{item.title}</div>
                  <div className="text-[11px] text-platinum-400">{item.time}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    item.tone === 'success'
                      ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                      : item.tone === 'danger'
                      ? 'bg-crimson-500/15 text-crimson-500 border border-crimson-500/30'
                      : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  }`}
                >
                  {item.badge}
                </span>
              </button>
            ))}
          </div>
        </Card>

        {/* OmniPay Admin Pro Dark Banner with Generated 3D Shield */}
        <div className="lg:col-span-4 flex">
          <AdminPremiumBanner
            badgeText="Admin Pro"
            subtitle={t(
              'Gestion avancée, Tour de Contrôle DevSecOps et contrôle total de votre plateforme.',
              'Advanced operations, DevSecOps Control Tower, and full platform supervision.'
            )}
            ctaLabel={t('Accéder au panel admin', 'Open Control Tower')}
            artworkSrc={shieldPodiumImg}
            artworkAlt="OmniPay 3D Zero-Trust Shield"
            onAction={onOpenControlTower}
            className="w-full"
          />
        </div>

        {/* Statut du Système — REAL backend health probes */}
        <Card className="lg:col-span-4 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {allUp ? (
                <CheckCircle className="h-4 w-4 text-emerald-500" weight="fill" />
              ) : (
                <WarningCircle className="h-4 w-4 text-amber-500" weight="fill" />
              )}
              <h3 className="title-4 font-semibold text-platinum-50">
                {t('Statut du Système', 'System Status')}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => void refreshHealth()}
              disabled={healthChecking}
              title={t('Sonder les microservices', 'Probe microservices')}
              className="h-7 w-7 rounded-full border border-obsidian-700/70 flex items-center justify-center text-gold-400 hover:bg-gold-400/15 cursor-pointer disabled:opacity-40"
            >
              <ArrowsClockwise className={`h-3.5 w-3.5 ${healthChecking ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="caption-5 text-platinum-400">
            {allUp
              ? t('● Tous les systèmes opérationnels (sondes /health live)', '● All systems operational (live /health probes)')
              : t('● Mode console locale / certains backends non joignables', '● Local console mode / some backend services offline')}
          </div>

          <div className="space-y-2">
            {healthSnapshots.map((svc) => {
              const Icon = serviceIcons[svc.id];
              return (
                <div
                  key={svc.id}
                  className="p-2 rounded-xl border border-obsidian-700/60 bg-obsidian-950/50 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-7 w-7 rounded-lg bg-gold-400/15 text-gold-400 flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="caption-4 font-medium text-platinum-50 truncate">
                        {t(svc.labelFr, svc.labelEn)}
                      </div>
                      <div className="text-[10px] text-platinum-400 truncate">{svc.detail}</div>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 caption-5 font-semibold shrink-0 ${
                      svc.status === 'UP'
                        ? 'text-emerald-500'
                        : svc.status === 'DEGRADED'
                        ? 'text-amber-500'
                        : 'text-crimson-500'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        svc.status === 'UP'
                          ? 'bg-emerald-500'
                          : svc.status === 'DEGRADED'
                          ? 'bg-amber-500'
                          : 'bg-crimson-500'
                      }`}
                    />
                    <span>
                      {svc.status === 'UP'
                        ? t('En ligne', 'Online')
                        : svc.status === 'DEGRADED'
                        ? t('Dégradé', 'Degraded')
                        : t('Hors ligne', 'Offline')}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
