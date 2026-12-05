import { API_BASE_URL } from './api';
import { useJuryStore } from '@/features/jury/jury.store';

export type ScaChannelMode = 'REQUESTING' | 'TELEGRAM' | 'SIMULATED' | 'OFFLINE';

export interface ScaChallengeRequestPayload {
  purpose: 'TRANSFER' | 'LOGIN_MFA';
  recipient: string;
  amount?: string;
  beneficiary?: string;
  reason?: string;
}

export interface ScaChallengeResult {
  mode: Exclude<ScaChannelMode, 'REQUESTING'>;
  challengeId?: string;
  expiresInSeconds: number;
  simulatedCode?: string;
}

export async function requestScaChallenge(
  payload: ScaChallengeRequestPayload
): Promise<ScaChallengeResult> {
  if (useJuryStore.getState().notificationOutage) {
    return { mode: 'OFFLINE', expiresInSeconds: 60 };
  }

  try {
    const res = await fetch(`${API_BASE_URL}/api/notifications/sca/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { mode: 'OFFLINE', expiresInSeconds: 60 };
    }
    const data = await res.json();
    const isRealTelegram = Boolean(data?.telegramConfigured) || data?.channel === 'TELEGRAM';
    return {
      mode: isRealTelegram ? 'TELEGRAM' : 'SIMULATED',
      challengeId: typeof data?.challengeId === 'string' ? data.challengeId : undefined,
      expiresInSeconds: typeof data?.expiresInSeconds === 'number' ? data.expiresInSeconds : 180,
      simulatedCode: typeof data?.simulatedCode === 'string' ? data.simulatedCode : undefined,
    };
  } catch {
    return { mode: 'OFFLINE', expiresInSeconds: 60 };
  }
}

export async function verifyScaChallenge(
  challengeId: string,
  code: string
): Promise<{ verified: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/notifications/sca/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, code }),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.verified) {
      return { verified: true, message: data?.message };
    }
    return {
      verified: false,
      message: data?.message || 'Code SCA invalide ou expiré. Vérifiez votre message Telegram.',
    };
  } catch {
    return {
      verified: false,
      message: 'Impossible de joindre le service de vérification SCA.',
    };
  }
}

export async function notifyTelegram(
  recipient: string,
  message: string,
  category = 'NOTIFICATION'
): Promise<void> {
  if (useJuryStore.getState().notificationOutage) {
    return;
  }
  try {
    await fetch(`${API_BASE_URL}/api/notifications/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient, message, category }),
    });
  } catch {
    // Non-bloquant : notification-service reste découplé de l'interface utilisateur.
  }
}
