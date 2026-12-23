import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Header } from './Header';
import { useAuthStore } from '@/features/auth/auth.store';
import { useTransferStore } from '@/features/transfers/transfers.store';
import { useI18nStore } from '@/shared/i18n/i18n.store';

describe('Header — Navigation Logo & Confirmation de Déconnexion Bancaire', () => {
  beforeEach(() => {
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
    useTransferStore.getState().resetWizard();
  });

  it('cliquer sur le logo ramène à la vue d’ensemble sans recharger la page ni fermer la session', () => {
    const onSelectTab = vi.fn();
    window.scrollTo = vi.fn();

    render(<Header activeTab="transfers" onSelectTab={onSelectTab} />);

    const logoButtons = screen.getAllByRole('button', { name: /OmniPay Zero-Trust — Accueil/i });
    fireEvent.click(logoButtons[0]);

    expect(onSelectTab).toHaveBeenCalledWith('dashboard');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().session?.username).toBe('alice');
  });

  it('demande une confirmation avant de déconnecter et purge les données sensibles après validation', () => {
    useTransferStore.getState().setAmountMinor(12500);
    render(<Header activeTab="dashboard" onSelectTab={vi.fn()} />);

    // 1. Clic sur Déconnexion -> ouvre la modale, session toujours active
    fireEvent.click(screen.getByRole('button', { name: 'Déconnexion' }));
    expect(screen.getByText('Voulez-vous vraiment fermer votre session bancaire sécurisée pour le compte', { exact: false })).toBeTruthy();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    // 2. Clic sur Rester connecté -> annule proprement
    fireEvent.click(screen.getByRole('button', { name: /Rester connecté/i }));
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    // 3. Clic sur Déconnexion puis Confirmer -> ferme la session et purge le brouillon de virement
    fireEvent.click(screen.getByRole('button', { name: 'Déconnexion' }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmer la déconnexion/i }));

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().session).toBeNull();
    expect(useTransferStore.getState().draft.amountMinor).toBe(0);
  });

  it('permet de basculer FR / EN à l’intérieur de l’application connectée', () => {
    render(<Header activeTab="dashboard" onSelectTab={vi.fn()} />);

    expect(screen.getByText('Accueil')).toBeTruthy();
    expect(screen.getByText('Virements')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByText('Home')).toBeTruthy();
    expect(screen.getByText('Transfers')).toBeTruthy();
    expect(screen.getByText('Security')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'FR' }));
    expect(screen.getByText('Accueil')).toBeTruthy();
  });
});
