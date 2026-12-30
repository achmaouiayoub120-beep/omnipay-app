import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
} from '@/shared/ui';
import { useAuthStore } from './auth.store';
import {
  requestScaChallenge,
  verifyScaChallenge,
  notifyTelegram,
  ScaChannelMode,
} from '@/shared/lib/notifications.api';
import { useI18n } from '@/shared/i18n/i18n.store';
import {
  ShieldCheck,
  Lock,
  PaperPlaneTilt,
  ArrowsClockwise,
  CircleNotch,
  WarningCircle,
  Fingerprint,
} from '@phosphor-icons/react';

export function MfaModal() {
  const { requiresMfa, pendingUsername, verifyMfa, logout } = useAuthStore();
  const { t } = useI18n();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scaMode, setScaMode] = useState<ScaChannelMode>('REQUESTING');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(180);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const loadOtp = useCallback(async () => {
    if (!requiresMfa) return;
    setScaMode('REQUESTING');
    setChallengeId(null);
    setSimulatedCode(null);
    setError(null);
    setDigits(['', '', '', '', '', '']);
    const res = await requestScaChallenge({
      purpose: 'LOGIN_MFA',
      recipient: pendingUsername || 'client-omnipay',
    });
    setScaMode(res.mode);
    setChallengeId(res.challengeId || null);
    setSimulatedCode(res.simulatedCode || null);
    setCountdown(res.expiresInSeconds || 180);
  }, [requiresMfa, pendingUsername]);

  useEffect(() => {
    if (!requiresMfa) {
      setDigits(['', '', '', '', '', '']);
      setError(null);
      setChallengeId(null);
      setSimulatedCode(null);
      return;
    }
    let active = true;
    (async () => {
      setScaMode('REQUESTING');
      const res = await requestScaChallenge({
        purpose: 'LOGIN_MFA',
        recipient: pendingUsername || 'client-omnipay',
      });
      if (!active) return;
      setScaMode(res.mode);
      setChallengeId(res.challengeId || null);
      setSimulatedCode(res.simulatedCode || null);
      setCountdown(res.expiresInSeconds || 180);
    })();
    return () => {
      active = false;
    };
  }, [requiresMfa, pendingUsername]);

  useEffect(() => {
    if (!requiresMfa || countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [requiresMfa, countdown]);

  if (!requiresMfa) return null;

  const code = digits.join('');
  const isComplete = code.length === 6 && /^\d{6}$/.test(code);

  const handleDigitChange = (index: number, val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setError(null);
    if (cleaned && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < 6; i++) {
      next[i] = pasted[i] || '';
    }
    setDigits(next);
    setError(null);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isComplete) {
      setError(t('Veuillez saisir un code à 6 chiffres valide.', 'Please enter a valid 6-digit code.'));
      return;
    }

    try {
      setIsVerifying(true);
      if (challengeId) {
        const check = await verifyScaChallenge(challengeId, code);
        if (!check.verified) {
          setError(check.message || t('Code MFA incorrect ou expiré.', 'Incorrect or expired MFA code.'));
          return;
        }
        setChallengeId(null);
      }

      await verifyMfa(code);
      void notifyTelegram(
        pendingUsername || 'client-omnipay',
        'Connexion MFA validée avec succès sur OmniPay Zero-Trust.',
        'AUTHENTIFICATION MFA'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('Échec de la validation MFA.', 'MFA validation failed.'));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <Dialog open={requiresMfa}>
      <DialogContent className="max-w-md overflow-hidden">
        <div
          aria-hidden="true"
          className="h-1 -mx-6 -mt-6 mb-4"
          style={{
            background: 'linear-gradient(90deg, #94702D 0%, #C5A15A 50%, #94702D 100%)',
          }}
        />

        <DialogHeader className="text-center sm:text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#C5A15A]/15 border border-[#C5A15A]/40 flex items-center justify-center text-gold-400 shadow-elevation-1">
            <Fingerprint className="h-7 w-7" />
          </div>

          <div className="flex items-center justify-center gap-1.5 text-gold-400">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="caption-3 tracking-wide uppercase">
              {t('Double Authentification MFA', 'Two-Factor MFA Authentication')}
            </span>
          </div>
          <DialogTitle className="heading-6 text-platinum-50">
            {t('Validation forte de session', 'Strong session validation')}
          </DialogTitle>
          <DialogDescription>
            {t(
              'Saisissez le code à 6 chiffres pour déverrouiller le compte',
              'Enter the 6-digit verification code to unlock account'
            )}{' '}
            <strong className="text-platinum-50 font-mono">{pendingUsername}</strong>.
          </DialogDescription>
        </DialogHeader>

        {/* Statut d'expédition Telegram */}
        <div className="mt-2">
          {scaMode === 'REQUESTING' && (
            <div className="px-3 py-2 rounded-xl bg-obsidian-950/70 border border-obsidian-700 caption-4 text-platinum-300 flex items-center justify-center gap-2">
              <CircleNotch className="w-4 h-4 animate-spin text-gold-400 shrink-0" />
              <span>{t('Envoi du code MFA vers votre Telegram…', 'Sending MFA code to your Telegram…')}</span>
            </div>
          )}
          {scaMode === 'TELEGRAM' && (
            <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 caption-4 text-emerald-500 flex items-center justify-center gap-2">
              <PaperPlaneTilt className="h-4 w-4 shrink-0" />
              <span>{t('Code envoyé sur votre bot Telegram', 'Code sent to your Telegram bot')}</span>
            </div>
          )}
          {scaMode === 'SIMULATED' && simulatedCode && (
            <div className="px-3 py-2 rounded-xl bg-[#C5A15A]/12 border border-[#C5A15A]/35 caption-4 text-platinum-200 text-center">
              <span>{t('Mode simulation (.env sans token) — code : ', 'Simulation mode (.env without token) — code: ')}</span>
              <strong className="font-mono text-gold-400 tracking-widest">{simulatedCode}</strong>
            </div>
          )}
          {scaMode === 'OFFLINE' && (
            <div className="px-3 py-2 rounded-xl bg-obsidian-950/70 border border-obsidian-700 caption-4 text-platinum-400 text-center">
              <span>
                {t(
                  'Mode autonome : saisissez un code de démonstration à 6 chiffres (ex. 123456).',
                  'Standalone mode: enter any 6-digit demo code (e.g. 123456).'
                )}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 py-2">
          {/* 6-Digit OTP Boxes */}
          <div className="flex items-center justify-center gap-2 sm:gap-2.5">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                aria-label={t(`Chiffre MFA ${idx + 1} sur 6`, `MFA digit ${idx + 1} of 6`)}
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                autoFocus={idx === 0}
                className={`w-10 h-12 sm:w-12 sm:h-14 text-center font-mono text-xl font-semibold bg-obsidian-950/70 border rounded-xl text-platinum-50 focus:outline-none transition-all ${
                  digit
                    ? 'border-[#C5A15A] ring-1 ring-[#C5A15A]/40'
                    : 'border-obsidian-700 focus:border-[#C5A15A] focus:ring-1 focus:ring-[#C5A15A]'
                }`}
              />
            ))}
          </div>

          {/* Countdown & Resend */}
          <div className="flex items-center justify-center gap-2 caption-4 text-platinum-400">
            <span>{t('Valide pendant :', 'Valid for:')}</span>
            <span className="font-mono tabular-nums font-semibold text-gold-400">
              {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={loadOtp}
              className="inline-flex items-center gap-1 text-gold-400 hover:underline ml-2 cursor-pointer"
            >
              <ArrowsClockwise className="h-3.5 w-3.5" />
              <span>{t('Renvoyer', 'Resend')}</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-crimson-500/10 border border-crimson-500/30 caption-4 text-crimson-500 flex items-center gap-2"
            >
              <WarningCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={logout}
              disabled={isVerifying}
            >
              {t('Annuler', 'Cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isVerifying}
              disabled={!isComplete}
              className="champagne-button-surface border-0"
            >
              <Lock className="h-4 w-4 shrink-0" />
              <span>{t('Valider la connexion', 'Verify sign in')}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
