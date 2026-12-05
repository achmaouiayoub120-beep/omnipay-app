import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { StepMfa } from './StepMfa';
import { useTransferStore } from '../transfers.store';
import { useAuthStore } from '../../auth/auth.store';
import { useJuryStore } from '../../jury/jury.store';

function enterOtpDigits(code: string) {
  for (let i = 0; i < 6; i++) {
    const input = screen.getByLabelText(`Chiffre ${i + 1} sur 6`);
    fireEvent.change(input, { target: { value: code[i] } });
  }
}

describe('StepMfa — Authentification Forte du Virement (SCA Telegram)', () => {
  beforeEach(() => {
    useTransferStore.getState().resetWizard();
    const ben = useTransferStore.getState().beneficiaries[0];
    useTransferStore.getState().selectBeneficiary(ben);
    useTransferStore.getState().setAmountMinor(25000);
    useTransferStore.getState().setStep('mfa');
    useJuryStore.setState({ notificationOutage: false });
    useAuthStore.setState({
      session: {
        username: 'alice',
        roles: ['ROLE_USER'],
        token: 'jwt-test',
        expiresAt: Math.floor(Date.now() / 1000) + 3600,
      },
      isAuthenticated: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('envoie un défi SCA vers Telegram, bloque un mauvais code puis valide le virement avec le vrai code', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/notifications/sca/request')) {
        return new Response(
          JSON.stringify({
            challengeId: 'SCA-tg-1',
            channel: 'TELEGRAM',
            telegramConfigured: true,
            expiresInSeconds: 180,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/notifications/sca/verify')) {
        const body = JSON.parse(String(init?.body || '{}'));
        if (body.code === '654321') {
          return new Response(JSON.stringify({ verified: true, remainingAttempts: 0 }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(
          JSON.stringify({ verified: false, message: 'Code SCA incorrect (4 tentatives restantes).' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.endsWith('/api/transactions') && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ transactionId: 'tx-sca-ok', status: 'SUCCESS', amount: 250 }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<StepMfa />);

    await waitFor(() => {
      expect(screen.getByText(/Code SCA envoyé sur votre Telegram/i)).toBeTruthy();
    });

    // Mauvais code : bloque l'envoi du virement
    enterOtpDigits('000000');
    fireEvent.click(screen.getByRole('button', { name: /Confirmer le virement/i }));

    await waitFor(() => {
      expect(screen.getByText(/Code SCA incorrect/i)).toBeTruthy();
    });
    expect(
      fetchMock.mock.calls.some(([u, init]) => String(u).endsWith('/api/transactions') && init?.method === 'POST')
    ).toBe(false);

    // Bon code reçu sur Telegram : valide et exécute le virement
    enterOtpDigits('654321');
    fireEvent.click(screen.getByRole('button', { name: /Confirmer le virement/i }));

    await waitFor(() => {
      expect(useTransferStore.getState().currentStep).toBe('success');
    });
    expect(useTransferStore.getState().lastReceipt?.transactionId).toBe('tx-sca-ok');
  });

  it('bascule en mode résilient hors-ligne quand notification-service est coupé en Mode Jury', async () => {
    useJuryStore.setState({ notificationOutage: true });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/transactions') && init?.method === 'POST') {
        return new Response(
          JSON.stringify({ transactionId: 'tx-offline-ok', status: 'SUCCESS', amount: 250 }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<StepMfa />);

    await waitFor(() => {
      expect(screen.getByText(/Mode autonome/i)).toBeTruthy();
    });

    enterOtpDigits('123456');
    fireEvent.click(screen.getByRole('button', { name: /Confirmer le virement/i }));

    await waitFor(() => {
      expect(useTransferStore.getState().currentStep).toBe('success');
    });
  });
});
