import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  ArrowsClockwise,
  WarningCircle,
  CircleNotch,
  PaperPlaneTilt,
} from '@phosphor-icons/react';
import { useTransferStore } from '../transfers.store';
import { useAuthStore } from '../../auth/auth.store';
import { formatMinorToCurrency } from '../../../shared/lib/money';
import {
  requestScaChallenge,
  verifyScaChallenge,
  ScaChannelMode,
} from '../../../shared/lib/notifications.api';
import { Button } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';

export const StepMfa: React.FC = () => {
  const { t } = useI18n();
  const { draft, setStep, submitTransfer, isLoading, pendingCount, errorMessage } = useTransferStore();
  const username = useAuthStore((s) => s.session?.username);
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(180);
  const [scaMode, setScaMode] = useState<ScaChannelMode>('REQUESTING');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);
  const [scaError, setScaError] = useState<string | null>(null);
  const [isVerifyingSca, setIsVerifyingSca] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const amountLabel = formatMinorToCurrency(draft.amountMinor);
  const beneficiaryName = draft.beneficiary?.name || 'Bénéficiaire';

  const triggerScaChallenge = useCallback(async () => {
    setScaMode('REQUESTING');
    setScaError(null);
    setSimulatedCode(null);
    setChallengeId(null);

    const res = await requestScaChallenge({
      purpose: 'TRANSFER',
      recipient: username || 'client-omnipay',
      amount: amountLabel,
      beneficiary: beneficiaryName,
      reason: draft.reason || undefined,
    });

    setScaMode(res.mode);
    setChallengeId(res.challengeId || null);
    setSimulatedCode(res.simulatedCode || null);
    setCountdown(res.expiresInSeconds || 60);
  }, [username, amountLabel, beneficiaryName, draft.reason]);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await requestScaChallenge({
        purpose: 'TRANSFER',
        recipient: username || 'client-omnipay',
        amount: amountLabel,
        beneficiary: beneficiaryName,
        reason: draft.reason || undefined,
      });
      if (!active) return;
      setScaMode(res.mode);
      setChallengeId(res.challengeId || null);
      setSimulatedCode(res.simulatedCode || null);
      setCountdown(res.expiresInSeconds || 60);
    })();
    return () => {
      active = false;
    };
  }, [username, amountLabel, beneficiaryName, draft.reason]);

  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const handleDigitChange = (index: number, val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = cleaned;
    setDigits(newDigits);
    setScaError(null);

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
    const newDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || '';
    }
    setDigits(newDigits);
    setScaError(null);
    inputRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  };

  const code = digits.join('');
  const isComplete = code.length === 6;

  const handleSubmit = async () => {
    if (!isComplete || isVerifyingSca) return;
    setScaError(null);

    if (challengeId) {
      setIsVerifyingSca(true);
      const check = await verifyScaChallenge(challengeId, code);
      setIsVerifyingSca(false);
      if (!check.verified) {
        setScaError(check.message || 'Code SCA incorrect ou expiré.');
        return;
      }
      setChallengeId(null);
    }

    // Pas de blocage pendant l'envoi : des clics répétés envoient la MÊME clé d'idempotence et le serveur dédoublonne.
    await submitTransfer();
  };

  const combinedError = scaError || errorMessage;
  const busy = isLoading || isVerifyingSca;

  return (
    <div className="space-y-6">
      <div className="bg-obsidian-950/70 border border-gold-400/35 rounded-xl p-6 text-center space-y-5">
        <div className="w-12 h-12 mx-auto rounded-lg bg-gold-400/10 text-gold-400 border border-gold-400/30 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <div className="space-y-1.5">
          <h4 className="title-2 text-platinum-50 font-semibold">
            {t('Authentification Forte du Virement (SCA)', 'Strong Transfer Authentication (SCA)')}
          </h4>
          <p className="caption-2 text-platinum-400 max-w-md mx-auto">
            {t('Pour valider le transfert de', 'To authorize the transfer of')}{' '}
            <strong className="text-gold-400 font-mono tabular-nums">{amountLabel}</strong>{' '}
            {t('vers', 'to')} <strong className="text-platinum-50">{beneficiaryName}</strong>,{' '}
            {t('saisissez le code sécurisé à 6 chiffres.', 'enter the 6-digit security code.')}
          </p>
        </div>

        {/* Statut d'expédition Telegram */}
        <div className="max-w-md mx-auto">
          {scaMode === 'REQUESTING' && (
            <div className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 caption-4 text-platinum-300 flex items-center justify-center gap-2">
              <CircleNotch className="w-4 h-4 animate-spin text-gold-400 shrink-0" />
              <span>{t('Envoi du code SCA vers votre bot Telegram…', 'Sending SCA code to your Telegram bot…')}</span>
            </div>
          )}
          {scaMode === 'TELEGRAM' && (
            <div className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 caption-4 text-emerald-400 flex items-center justify-center gap-2">
              <PaperPlaneTilt className="w-4 h-4 shrink-0" />
              <span>{t('Code SCA envoyé sur votre Telegram. Saisissez les 6 chiffres reçus dans votre chat.', 'SCA code sent to your Telegram. Enter the 6 digits from your chat.')}</span>
            </div>
          )}
          {scaMode === 'SIMULATED' && (
            <div className="px-3 py-2 rounded-lg bg-gold-400/10 border border-gold-400/30 caption-4 text-gold-300">
              <span>{t('Telegram non configuré dans .env — code de test simulé : ', 'Telegram not configured in .env — simulated test code: ')}</span>
              <strong className="font-mono text-gold-400 tracking-widest">{simulatedCode}</strong>
            </div>
          )}
          {scaMode === 'OFFLINE' && (
            <div className="px-3 py-2 rounded-lg bg-obsidian-900 border border-obsidian-700 caption-4 text-platinum-400">
              <span>{t('Mode autonome (notification-service hors-ligne) : saisissez un code démo à 6 chiffres (ex. 123456).', 'Standalone mode (notification-service offline): enter any 6-digit demo code (e.g. 123456).')}</span>
            </div>
          )}
        </div>

        {/* 6 Digit Input Group */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 py-2">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputRefs.current[idx] = el)}
              type="text"
              inputMode="numeric"
              aria-label={t(`Chiffre ${idx + 1} sur 6`, `Digit ${idx + 1} of 6`)}
              maxLength={1}
              value={digit}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className={`w-10 h-12 sm:w-12 sm:h-14 text-center font-mono text-xl font-semibold bg-obsidian-900 border rounded-lg text-platinum-50 focus:outline-none transition-colors ${
                digit
                  ? 'border-gold-400'
                  : 'border-obsidian-700 focus:border-gold-400 focus:ring-1 focus:ring-gold-400'
              }`}
              autoFocus={idx === 0}
            />
          ))}
        </div>

        {/* Countdown timer & Resend */}
        <div className="flex flex-wrap items-center justify-center gap-2 caption-4 text-platinum-400">
          <span>{t('Code valide pendant encore :', 'Code valid for:')}</span>
          <span className="font-mono tabular-nums font-semibold text-gold-400">
            {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => {
              setDigits(['', '', '', '', '', '']);
              triggerScaChallenge();
            }}
            className="inline-flex items-center gap-1 text-gold-400 hover:underline ml-2 cursor-pointer"
          >
            <ArrowsClockwise className="w-3.5 h-3.5" />
            <span>{t('Renvoyer un code', 'Resend code')}</span>
          </button>
        </div>

        {/* Error message */}
        {combinedError && (
          <div className="p-3 bg-crimson-500/10 border border-crimson-500/30 rounded-lg flex items-center gap-2 caption-4 text-crimson-500 text-left">
            <WarningCircle className="w-4 h-4 shrink-0" />
            <span>{combinedError}</span>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setStep('review')}
          disabled={busy}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>{t('Retour au récapitulatif', 'Back to review')}</span>
        </Button>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={handleSubmit}
          disabled={!isComplete || isVerifyingSca}
          aria-busy={busy}
        >
          {busy ? (
            <>
              <CircleNotch className="h-4 w-4 animate-spin shrink-0" />
              <span>
                {isVerifyingSca
                  ? t('Vérification SCA Telegram…', 'Verifying Telegram SCA…')
                  : t(
                      `Compensation en cours… (${pendingCount} requête${pendingCount > 1 ? 's' : ''}, même clé)`,
                      `Clearing in progress… (${pendingCount} request${pendingCount > 1 ? 's' : ''}, same key)`
                    )}
              </span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4 shrink-0" />
              <span>{t('Confirmer le virement', 'Confirm transfer')}</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
