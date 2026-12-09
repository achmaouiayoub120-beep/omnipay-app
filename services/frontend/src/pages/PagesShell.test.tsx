import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '@/App';
import { useAuthStore } from '@/features/auth/auth.store';
import { useI18nStore } from '@/shared/i18n/i18n.store';

describe('OmniPay Zero-Trust — All 9 Reference Banking Pages & Shell', () => {
  beforeEach(() => {
    localStorage.clear();
    useI18nStore.getState().setLang('fr');
    useAuthStore.setState({
      session: {
        username: 'alice',
        roles: ['ROLE_USER'],
        token: 'jwt-alice-test',
        expiresAt: Math.floor(Date.now() / 1000) + 1800,
      },
      isAuthenticated: true,
      requiresMfa: false,
      pendingUsername: null,
      pendingResponse: null,
      sessionRemainingSeconds: 1800,
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } }))
    );
  });

  it('navigue à travers les 9 pages de l’application et bascule FR / EN sur les pages connectées', async () => {
    render(<App />);

    // 1. Accueil
    expect(screen.getByText(/Bienvenue sur OmniPay/i)).toBeTruthy();

    // 2. Comptes
    fireEvent.click(screen.getByRole('button', { name: 'Comptes' }));
    expect(await screen.findByText(/Mes Comptes/i)).toBeTruthy();
    expect(screen.getByText(/Compte Investissement/i)).toBeTruthy();

    // 3. Transactions
    fireEvent.click(screen.getByRole('button', { name: 'Transactions' }));
    expect(await screen.findByText(/Gérez vos transactions en toute simplicité/i)).toBeTruthy();
    expect(screen.getByText(/Détails de la transaction/i)).toBeTruthy();

    // 4. Virements
    fireEvent.click(screen.getByRole('button', { name: 'Virements' }));
    expect(await screen.findByText(/Transférez votre argent/i)).toBeTruthy();
    expect(screen.getByText(/Résumé du virement/i)).toBeTruthy();

    // 5. Cartes (3D Interactive Carousel & dynamic card switching)
    fireEvent.click(screen.getByRole('button', { name: 'Cartes' }));
    expect(await screen.findByText(/Mes Cartes/i)).toBeTruthy();
    expect(screen.getByText(/Visa Platinum/i)).toBeTruthy();
    expect(screen.getByText(/Contrôles de la carte/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Carte suivante/i }));
    expect(await screen.findByText(/Mastercard World/i)).toBeTruthy();

    // Dynamic Collapsible Sidebar test
    const collapseBtn = screen.getByRole('button', { name: /Replier la barre latérale/i });
    fireEvent.click(collapseBtn);
    expect(screen.getByRole('button', { name: /Déplier la barre latérale/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Déplier la barre latérale/i }));

    // 6. Analyses
    fireEvent.click(screen.getByRole('button', { name: 'Analyses' }));
    expect(await screen.findByText(/Vos analyses financières/i)).toBeTruthy();
    expect(screen.getByText(/Répartition des dépenses/i)).toBeTruthy();

    // 7. Sécurité
    fireEvent.click(screen.getByRole('button', { name: 'Sécurité' }));
    expect(await screen.findByText(/Centre de Sécurité/i)).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Authentification Multi-Facteurs/i })).toBeTruthy();

    // 8. Paramètres + switch EN
    fireEvent.click(screen.getByRole('button', { name: 'Paramètres' }));
    expect(await screen.findByText(/Paramètres & Profil/i)).toBeTruthy();

    // 9. Support
    fireEvent.click(screen.getByRole('button', { name: 'Support' }));
    expect(await screen.findByText(/Votre confiance, notre priorité/i)).toBeTruthy();

    // Switch to English
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(await screen.findByText(/Your trust, our priority/i)).toBeTruthy();
  }, 15000);

  it('applique la garde RBAC pour ROLE_AUDITOR en retirant l’accès Virements de la barre latérale', () => {
    useAuthStore.setState({
      session: {
        username: 'auditor',
        roles: ['ROLE_AUDITOR'],
        token: 'jwt-auditor-test',
        expiresAt: Math.floor(Date.now() / 1000) + 1800,
      },
      isAuthenticated: true,
      requiresMfa: false,
      pendingUsername: null,
      pendingResponse: null,
      sessionRemainingSeconds: 1800,
    });

    render(<App />);
    expect(screen.queryByRole('button', { name: 'Virements' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Sécurité' })).toBeTruthy();
  });
});
