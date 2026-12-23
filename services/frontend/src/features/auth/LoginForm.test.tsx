import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoginForm } from './LoginForm';
import { MfaModal } from './MfaModal';
import { useAuthStore } from './auth.store';
import { evaluatePasswordStrength } from './auth.schemas';
import { useI18nStore } from '@/shared/i18n/i18n.store';

describe('LoginForm, Inscription 3 Étapes & MfaModal (Luxury Private Banking)', () => {
  beforeEach(() => {
    localStorage.clear();
    useI18nStore.getState().setLang('fr');
    useAuthStore.getState().logout();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('conserve les comptes démo pour connexion rapide et masque/affiche le mot de passe sans fuite en localStorage', () => {
    render(<LoginForm />);

    // Sélection rapide Bob Martin
    fireEvent.click(screen.getByRole('button', { name: /Bob Martin/i }));
    const idInput = screen.getByLabelText(/Identifiant bancaire/i) as HTMLInputElement;
    const pwdInput = screen.getByLabelText(/^Mot de passe$/i) as HTMLInputElement;
    expect(idInput.value).toBe('bob');
    expect(pwdInput.value).toBe('bob-demo-pass');
    expect(pwdInput.type).toBe('password');

    // Toggle afficher / masquer mot de passe
    fireEvent.click(screen.getByRole('button', { name: /Afficher le mot de passe/i }));
    expect(pwdInput.type).toBe('text');

    // Se souvenir de mon identifiant stocke UNIQUEMENT le username, jamais le mot de passe
    fireEvent.click(screen.getByLabelText(/Se souvenir de mon identifiant/i));
    expect(localStorage.getItem('omnipay.remembered_username')).toBe('bob');
    expect(JSON.stringify(localStorage)).not.toContain('bob-demo-pass');
  });

  it('évalue correctement la jauge de force du mot de passe Zero-Trust', () => {
    expect(evaluatePasswordStrength('').score).toBe(0);
    expect(evaluatePasswordStrength('abc').score).toBe(1);
    expect(evaluatePasswordStrength('ZeroTrust!2026').score).toBe(4);
  });

  it('parcourt les 3 étapes d’inscription et échoue proprement si l’API rejette (sans inventer de succès)', async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ message: 'Cet identifiant bancaire est déjà utilisé.' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<LoginForm />);
    fireEvent.click(screen.getByRole('button', { name: /Créer un compte/i }));

    // Étape 01 (attend la fin de la transition AnimatePresence)
    const firstNameInput = await screen.findByLabelText(/^Prénom \*/i);
    fireEvent.change(firstNameInput, { target: { value: 'Salma' } });
    fireEvent.change(screen.getByLabelText(/^Nom \*/i), { target: { value: 'Bennani' } });
    fireEvent.change(screen.getByLabelText(/^Email \*/i), { target: { value: 'salma@omnipay.ma' } });
    fireEvent.change(screen.getByLabelText(/^Téléphone \*/i), { target: { value: '+212 6 12 34 56 78' } });
    fireEvent.click(screen.getByRole('button', { name: /Continuer/i }));

    // Étape 02
    await waitFor(() => expect(screen.getByLabelText(/Identifiant bancaire souhaité \*/i)).toBeTruthy());
    fireEvent.change(screen.getByLabelText(/Identifiant bancaire souhaité \*/i), { target: { value: 'salma.bennani' } });
    fireEvent.change(screen.getByLabelText(/Mot de passe privé \*/i), { target: { value: 'ZeroTrust!2026' } });
    fireEvent.change(screen.getByLabelText(/Confirmer le mot de passe \*/i), { target: { value: 'ZeroTrust!2026' } });
    fireEvent.click(screen.getByRole('button', { name: /Continuer/i }));

    // Étape 03
    await waitFor(() => expect(screen.getByText(/ROLE_USER/i)).toBeTruthy());
    fireEvent.click(screen.getByText(/J’accepte les conditions générales/i));
    fireEvent.click(screen.getByText(/J’accepte la politique de confidentialité/i));
    fireEvent.click(screen.getByRole('button', { name: /Créer mon compte/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Cet identifiant bancaire est déjà utilisé.');
    });
  });

  it('accepte le collage d’un code à 6 chiffres dans MfaModal et valide la session via Telegram', async () => {
    useAuthStore.setState({
      requiresMfa: true,
      pendingUsername: 'alice',
      pendingResponse: {
        token: 'jwt-test',
        type: 'Bearer',
        status: 'SUCCESS',
        username: 'alice',
        roles: ['ROLE_USER'],
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
      },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/notifications/sca/request')) {
          return new Response(
            JSON.stringify({
              challengeId: 'SCA-mfa-1',
              channel: 'TELEGRAM',
              telegramConfigured: true,
              expiresInSeconds: 180,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (url.endsWith('/api/notifications/sca/verify')) {
          return new Response(JSON.stringify({ verified: true, remainingAttempts: 0 }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({ status: 'SENT' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );

    render(<MfaModal />);
    await waitFor(() => expect(screen.getByText(/Code envoyé sur votre bot Telegram/i)).toBeTruthy());

    const firstDigit = screen.getByLabelText(/Chiffre MFA 1 sur 6/i);
    fireEvent.paste(firstDigit, {
      clipboardData: { getData: () => '482910' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Valider la connexion/i }));
    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });
  });

  it('bascule intégralement l’authentification en anglais et n’affiche aucun nom personnel sur la carte 3D', () => {
    render(<LoginForm />);

    // Vérifier qu'aucun nom personnel n'est gravé sur la carte 3D
    expect(screen.queryByText(/AYOUB ACHMAOUI/i)).toBeNull();
    expect(screen.getByText(/CARTE PRIVÉE • OMNIPAY/i)).toBeTruthy();

    // Basculer en anglais via le bouton EN
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByText(/Your wealth deserves/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Sign in/i })).toBeTruthy();
    expect(screen.getByText(/PRIVATE RESERVE • OMNIPAY/i)).toBeTruthy();

    // Revenir en français
    fireEvent.click(screen.getByRole('button', { name: 'FR' }));
    expect(screen.getByText(/Votre patrimoine mérite/i)).toBeTruthy();
  });
});
