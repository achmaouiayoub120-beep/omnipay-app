/**
 * OmniPay Zero-Trust - Role-Based Access Control (RBAC) Guard Utilities
 * Strict client-side permission evaluation aligning with backend Spring Security.
 * Unauthorized elements are ABSENT from the DOM (never just disabled).
 */

import { Role, UserSession } from '../auth/auth.types';

export function hasRole(session: UserSession | null, role: Role): boolean {
  if (!session || !session.roles) return false;
  return session.roles.includes(role);
}

export function isAuditor(session: UserSession | null): boolean {
  return hasRole(session, 'ROLE_AUDITOR');
}

export function isAdmin(session: UserSession | null): boolean {
  return hasRole(session, 'ROLE_ADMIN');
}

/**
 * Checks if the current session has authority to create bank transfers.
 * ROLE_AUDITOR has strictly NO execution authority (read-only audit role).
 */
export function canPerformTransfers(session: UserSession | null): boolean {
  if (!session) return false;
  if (isAuditor(session)) return false;
  return hasRole(session, 'ROLE_USER') || hasRole(session, 'ROLE_ADMIN');
}

/**
 * Checks if the current session has authority to freeze, reveal, or manage payment cards.
 * ROLE_AUDITOR cannot freeze cards or alter card limits.
 */
export function canManageCards(session: UserSession | null): boolean {
  if (!session) return false;
  if (isAuditor(session)) return false;
  return hasRole(session, 'ROLE_USER') || hasRole(session, 'ROLE_ADMIN');
}

/**
 * Checks if the current session can access the DevSecOps Mode Jury / Control Tower.
 * Strictly reserved for ROLE_ADMIN (and demo mode evaluators).
 */
export function canAccessControlTower(session: UserSession | null): boolean {
  if (!session) return false;
  const isDemoMode =
    (import.meta as unknown as { env?: { VITE_DEMO_MODE?: string } }).env?.VITE_DEMO_MODE === 'true';
  return isAdmin(session) || isDemoMode;
}

import { AppLang } from '@/shared/i18n/i18n.store';

/**
 * Helper to display human-friendly role information.
 */
export function getRoleBadgeInfo(
  roles: Role[] = [],
  lang: AppLang = 'fr'
): {
  primaryRole: Role;
  label: string;
  badgeClass: string;
  description: string;
} {
  const en = lang === 'en';
  if (roles.includes('ROLE_ADMIN')) {
    return {
      primaryRole: 'ROLE_ADMIN',
      label: en ? 'System Administrator (DevSecOps)' : 'Administrateur Système (DevSecOps)',
      badgeClass: 'bg-gold-400/10 text-gold-400 border-gold-400/30',
      description: en
        ? 'Full access to the banking ledger, Control Tower, and canary fault injection.'
        : 'Accès complet au registre bancaire, Tour de Contrôle et injection de pannes canary.',
    };
  }

  if (roles.includes('ROLE_AUDITOR')) {
    return {
      primaryRole: 'ROLE_AUDITOR',
      label: en ? 'Security & Compliance Auditor' : 'Auditeur de Sécurité & Conformité',
      badgeClass: 'bg-sky-500/10 text-sky-500 border-sky-500/30',
      description: en
        ? 'Read-only access to flows and full traceability of eBPF/Vault audit logs.'
        : 'Accès en lecture seule aux flux et traçabilité intégrale du journal eBPF/Vault.',
    };
  }

  return {
    primaryRole: 'ROLE_USER',
    label: en ? 'Private Account Holder' : 'Client Titulaire de Compte',
    badgeClass: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
    description: en
      ? 'Personal account management, instant transfers, and physical/virtual cards.'
      : 'Gestion des comptes personnels, virements instantanés et cartes physiques/virtuelles.',
  };
}
