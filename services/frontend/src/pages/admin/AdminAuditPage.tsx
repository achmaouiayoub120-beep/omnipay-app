import { useState, useMemo } from 'react';
import {
  FileText,
  MagnifyingGlass,
  DownloadSimple,
  ShieldCheck,
  Eye,
  LockKey,
  WarningCircle,
  CheckCircle,
} from '@phosphor-icons/react';
import {
  Card,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useSecurityStore } from '@/features/security/security.store';
import { AuditSeverity, SecurityAuditEvent } from '@/features/security/security.types';
import { AdminTab } from '@/features/admin/admin.types';
import { AdminKpiCard } from '@/features/admin/components/AdminKpiCard';
import { toast } from '@/shared/ui/toast/toast.store';
import cloudVaultImg from '@/assets/admin/admin-cloud-vault.jpg';

export interface AdminAuditPageProps {
  onNavigate: (tab: AdminTab) => void;
}

export function AdminAuditPage({ onNavigate }: AdminAuditPageProps) {
  const { locale, t } = useI18n();
  const { auditLogs } = useSecurityStore();

  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState<'ALL' | AuditSeverity>('ALL');
  const [inspectEvent, setInspectEvent] = useState<SecurityAuditEvent | null>(null);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((ev) => {
      if (severity !== 'ALL' && ev.severity !== severity) return false;
      if (!q) return true;
      return (
        ev.eventType.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q) ||
        ev.details.toLowerCase().includes(q) ||
        ev.ipAddress.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, query, severity]);

  const exportAuditCsv = () => {
    const csv = [
      'id,timestamp,eventType,severity,actor,ipAddress,status,details',
      ...filteredLogs.map((e) =>
        `${e.id},${e.timestamp},${e.eventType},${e.severity},"${e.actor}",${e.ipAddress},${e.status},"${e.details}"`
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnipay-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Rapport d’audit exporté', 'Audit report exported'), `${filteredLogs.length} ${t('événements', 'events')}`);
  };

  return (
    <div className="space-y-6">
      {/* 1. IMMUTABLE AUDIT HEADER */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/30 bg-obsidian-900 p-6 sm:p-7 shadow-elevation-2">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-6 space-y-2">
            <div className="caption-5 text-platinum-400">
              <button type="button" onClick={() => onNavigate('admin-dashboard')} className="hover:text-gold-400 cursor-pointer">
                {t('Accueil', 'Home')}
              </button>
              <span className="mx-1.5">&gt;</span>
              <span className="text-platinum-50 font-medium">{t('Logs & Audit', 'Logs & Audit')}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-gold-400/20 border border-gold-400/40 flex items-center justify-center text-gold-400">
                <FileText className="h-5 w-5" weight="fill" />
              </span>
              <div>
                <h1 className="heading-4 text-platinum-50 leading-tight">
                  {t('Centre Logs & Audit Immuable', 'Immutable Logs & Audit Center')}
                </h1>
                <p className="caption-3 text-platinum-300">
                  {t('Traçabilité complète des connexions, actions admin et événements de sécurité Zero-Trust.', 'Complete traceability across logins, admin actions, and Zero-Trust events.')}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <img src={cloudVaultImg} alt="Immutable Audit Vault" className="h-28 w-auto rounded-2xl object-cover border border-[#C5A15A]/35" />
          </div>

          <div className="lg:col-span-3 flex lg:justify-end">
            <div className="px-4 py-3 rounded-2xl bg-obsidian-950/75 border border-gold-400/35 text-right caption-5 space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-gold-400 font-semibold">
                <LockKey className="h-3.5 w-3.5" />
                <span>{t('Journal Immuable (Append-Only)', 'Append-Only Ledger')}</span>
              </div>
              <div className="text-platinum-300">{t('Aucune suppression silencieuse', 'Tamper-proof trace')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. KPI SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AdminKpiCard
          label={t('Total Événements Tracés', 'Total Audited Events')}
          value={String(auditLogs.length)}
          trend="100% Append-Only"
          tone="gold"
          icon={<FileText className="h-5 w-5" weight="fill" />}
        />
        <AdminKpiCard
          label={t('Authentifications Bloquées', 'Blocked Auth Attempts')}
          value={String(auditLogs.filter((l) => l.status === 'BLOCKED').length)}
          trend={t('Protection Brute-Force', 'Brute-force guard')}
          tone="crimson"
          icon={<WarningCircle className="h-5 w-5" weight="fill" />}
        />
        <AdminKpiCard
          label={t('Intégrité eBPF / Vault', 'eBPF / Vault Integrity')}
          value={t('Vérifiée', 'Verified')}
          trend="SHA-256 Trail"
          tone="emerald"
          icon={<CheckCircle className="h-5 w-5" weight="fill" />}
        />
      </div>

      {/* 3. FILTERABLE AUDIT LOG TABLE */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {(['ALL', 'INFO', 'WARNING', 'CRITICAL'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverity(sev)}
                className={`px-3.5 py-1.5 rounded-full caption-5 font-semibold cursor-pointer ${
                  severity === sev
                    ? 'champagne-button-surface'
                    : 'border border-obsidian-700/70 bg-obsidian-950/60 text-platinum-300'
                }`}
              >
                {sev === 'ALL' ? t('Tous', 'All') : sev}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex items-center">
              <MagnifyingGlass className="h-4 w-4 text-platinum-400 absolute left-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('Rechercher acteur, IP, événement...', 'Search actor, IP, event...')}
                className="h-9 pl-9 pr-3 rounded-full border border-obsidian-700/70 bg-obsidian-950/70 caption-4 text-platinum-50 placeholder-platinum-500 w-56"
              />
            </div>

            <button
              type="button"
              onClick={exportAuditCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full champagne-button-surface caption-4 font-semibold cursor-pointer"
            >
              <DownloadSimple className="h-4 w-4" />
              <span>{t('Exporter Audit CSV', 'Export Audit CSV')}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-obsidian-700/60 caption-5 text-platinum-400">
                <th className="py-2.5 pr-3">{t('Horodatage', 'Timestamp')}</th>
                <th className="py-2.5 px-3">{t('Événement', 'Event Type')}</th>
                <th className="py-2.5 px-3">{t('Acteur', 'Actor')}</th>
                <th className="py-2.5 px-3">IP / Cluster</th>
                <th className="py-2.5 px-3">{t('Sévérité', 'Severity')}</th>
                <th className="py-2.5 pl-3 text-right">{t('Inspecter', 'Inspect')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-700/40 caption-4">
              {filteredLogs.map((ev) => (
                <tr key={ev.id} className="hover:bg-obsidian-950/40 transition-colors">
                  <td className="py-2.5 pr-3 font-mono text-xs text-platinum-400 whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleString(locale)}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-xs font-semibold text-platinum-50">
                    {ev.eventType}
                  </td>
                  <td className="py-2.5 px-3 text-platinum-200">{ev.actor}</td>
                  <td className="py-2.5 px-3 font-mono text-xs text-platinum-300">{ev.ipAddress}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        ev.severity === 'CRITICAL'
                          ? 'bg-crimson-500/15 text-crimson-500'
                          : ev.severity === 'WARNING'
                          ? 'bg-amber-500/15 text-amber-500'
                          : 'bg-emerald-500/15 text-emerald-500'
                      }`}
                    >
                      {ev.severity}
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => setInspectEvent(ev)}
                      className="h-7 w-7 rounded-full border border-obsidian-700/60 inline-flex items-center justify-center text-gold-400 hover:border-gold-400 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={inspectEvent !== null} onOpenChange={(o) => !o && setInspectEvent(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-gold-400" />
              <span>{inspectEvent?.eventType}</span>
            </DialogTitle>
            <DialogDescription>ID : {inspectEvent?.id} · {inspectEvent?.status}</DialogDescription>
          </DialogHeader>
          {inspectEvent && (
            <div className="space-y-2.5 py-2 caption-4">
              <div className="p-3 rounded-xl bg-obsidian-950/60 border border-obsidian-700/70 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-platinum-400">{t('Acteur :', 'Actor:')}</span>
                  <strong className="text-platinum-50">{inspectEvent.actor}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-platinum-400">IP :</span>
                  <span className="font-mono text-platinum-50">{inspectEvent.ipAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-platinum-400">{t('Sévérité :', 'Severity:')}</span>
                  <strong>{inspectEvent.severity}</strong>
                </div>
              </div>
              <p className="p-3 rounded-xl border border-gold-400/25 bg-gold-400/5 text-platinum-200">
                {inspectEvent.details}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="primary" size="sm" onClick={() => setInspectEvent(null)}>
              {t('Fermer', 'Close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
