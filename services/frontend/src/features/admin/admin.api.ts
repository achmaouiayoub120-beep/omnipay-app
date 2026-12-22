import { API_BASE_URL } from '@/shared/lib/api';
import { MicroserviceHealthItem } from './admin.types';

interface ProbeConfig {
  id: MicroserviceHealthItem['id'];
  labelFr: string;
  labelEn: string;
  endpoint: string;
}

const PROBES: ProbeConfig[] = [
  {
    id: 'auth-service',
    labelFr: 'Base & Auth Service',
    labelEn: 'Identity & Auth Service',
    endpoint: '/api/auth/health',
  },
  {
    id: 'transaction-service',
    labelFr: 'API Banque & Virements',
    labelEn: 'Banking & Ledger API',
    endpoint: '/api/transactions/health',
  },
  {
    id: 'notification-service',
    labelFr: 'Passerelle Telegram & SCA',
    labelEn: 'Telegram & SCA Gateway',
    endpoint: '/api/notifications/health',
  },
];

async function probeEndpoint(cfg: ProbeConfig): Promise<MicroserviceHealthItem> {
  const started = performance.now();
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 2200) : null;

  try {
    const res = await fetch(`${API_BASE_URL}${cfg.endpoint}`, {
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });
    const elapsed = Math.max(1, Math.round(performance.now() - started));
    if (!res.ok) {
      return {
        ...cfg,
        status: 'DEGRADED',
        latencyMs: elapsed,
        detail: `HTTP ${res.status}`,
        checkedAt: new Date().toISOString(),
      };
    }
    const body = (await res.json().catch(() => ({}))) as {
      status?: string;
      telegramConfigured?: boolean;
    };
    const isUp = body.status === 'UP';
    const extra =
      cfg.id === 'notification-service'
        ? body.telegramConfigured
          ? 'Telegram Bot OK'
          : 'Telegram non configuré'
        : 'mTLS / JWT HS256';
    return {
      ...cfg,
      status: isUp ? 'UP' : 'DEGRADED',
      latencyMs: elapsed,
      detail: `${elapsed} ms · ${extra}`,
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return {
      ...cfg,
      status: 'OFFLINE',
      latencyMs: null,
      detail: 'Hors ligne / Non joignable',
      checkedAt: new Date().toISOString(),
    };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

/**
 * Exécute de véritables sondes /health sur les 3 microservices Spring Boot existants.
 * Ne prétend jamais qu'un service est « En ligne » s'il est injoignable.
 */
export async function fetchPlatformHealthSnapshots(): Promise<MicroserviceHealthItem[]> {
  const results = await Promise.all(PROBES.map(probeEndpoint));
  const upCount = results.filter((r) => r.status === 'UP').length;
  const gatewayStatus: MicroserviceHealthItem = {
    id: 'gateway',
    labelFr: 'Passerelle Edge & CSP',
    labelEn: 'Edge Gateway & CSP',
    endpoint: '/health',
    status: upCount === results.length ? 'UP' : upCount > 0 ? 'DEGRADED' : 'OFFLINE',
    latencyMs: results[0]?.latencyMs ?? null,
    detail: upCount === results.length ? '3/3 backends actifs' : `${upCount}/3 services actifs`,
    checkedAt: new Date().toISOString(),
  };
  return [results[0], results[1], results[2], gatewayStatus];
}

/**
 * Inventaire honnête des intégrations backend Admin encore manquantes
 * (Auth / Transaction / Notification exposent déjà /login, /register, /validate, /transactions, /accounts/me, /notifications/*).
 */
export const MISSING_ADMIN_BACKEND_CONTRACTS = [
  'GET/POST/PATCH /api/admin/users (annuaire IAM complet dans auth-service)',
  'GET/PATCH /api/admin/accounts (vue multi-clients dans transaction-service)',
  'PUT /api/admin/roles (persistance matrice RBAC dans auth-service)',
  'PUT /api/admin/settings (configuration runtime plateforme / maintenance)',
] as const;
