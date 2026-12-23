import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { App } from '@/App';
import { useAuthStore } from '@/features/auth/auth.store';
import { useI18nStore } from '@/shared/i18n/i18n.store';

describe('OmniPay Zero-Trust — Dedicated Super Admin Experience (ROLE_ADMIN only)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
    useI18nStore.getState().setLang('fr');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ status: 'UP', telegramConfigured: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  });

  it(
    'affiche l’espace Admin dédié sur /admin/dashboard et navigue à travers les 11 pages Admin',
    { timeout: 45000 },
    async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      session: {
        username: 'admin',
        roles: ['ROLE_ADMIN', 'ROLE_USER'],
        token: 'fake-admin-jwt',
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
      },
      requiresMfa: false,
      pendingUsername: null,
      pendingResponse: null,
      sessionRemainingSeconds: 3600,
    });

    render(<App />);

    expect(screen.getByText(/Bienvenue Admin !/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/dashboard');

    // Utilisateurs
    fireEvent.click(screen.getByRole('button', { name: /^Utilisateurs$/i }));
    expect(await screen.findByText(/Gestion des Utilisateurs/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/users');

    // Comptes
    fireEvent.click(screen.getByRole('button', { name: /^Comptes$/i }));
    expect(await screen.findByText(/Gestion des Comptes Bancaires/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/accounts');

    // Transactions
    fireEvent.click(screen.getByRole('button', { name: /^Transactions$/i }));
    expect(await screen.findByText(/Gestion des Transactions/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/transactions');

    // Cartes
    fireEvent.click(screen.getByRole('button', { name: /^Cartes$/i }));
    expect(await screen.findByText(/Supervision des Cartes 3D/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/cards');

    // Analyses
    fireEvent.click(screen.getByRole('button', { name: /^Analyses$/i }));
    expect(await screen.findByText(/Répartition par Catégorie/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/analytics');

    // Sécurité
    fireEvent.click(screen.getByRole('button', { name: /^Sécurité$/i }));
    expect(await screen.findByText(/Sécurité & Protection Zero-Trust/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/security');

    // Rôles & RBAC
    fireEvent.click(screen.getByRole('button', { name: /^Rôles & RBAC$/i }));
    expect(await screen.findByText(/RBAC & Matrice des Permissions/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/roles');

    // Paramètres
    fireEvent.click(screen.getByRole('button', { name: /^Paramètres$/i }));
    expect(await screen.findByText(/Paramètres Administrateur/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/settings');

    // Logs & Audit
    fireEvent.click(screen.getByRole('button', { name: /^Logs & Audit$/i }));
    expect(await screen.findByText(/Centre Logs & Audit Immuable/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/audit');

    // Support
    fireEvent.click(screen.getByRole('button', { name: /^Support$/i }));
    expect(await screen.findByText(/Centre d’Assistance OmniPay/i)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin/support');
    }
  );

  it('maintient les comptes clients standards (ROLE_USER) hors de l’interface Admin', async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      session: {
        username: 'alice',
        roles: ['ROLE_USER'],
        token: 'fake-alice-jwt',
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
      },
      requiresMfa: false,
      pendingUsername: null,
      pendingResponse: null,
      sessionRemainingSeconds: 3600,
    });

    render(<App />);

    expect(screen.queryByText(/Bienvenue Admin !/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Bienvenue sur OmniPay/i)).toBeInTheDocument();
  });
});
