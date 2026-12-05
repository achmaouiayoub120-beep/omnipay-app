import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
} from '@/shared/ui';
import { useAuthStore } from './auth.store';
import {
  requestScaChallenge,
  verifyScaChallenge,
  notifyTelegram,
  ScaChannelMode,
} from '@/shared/lib/notifications.api';
import { ShieldCheck, Lock, PaperPlaneTilt, ArrowsClockwise } from '@phosphor-icons/react';

export function MfaModal() {
  const { requiresMfa, pendingUsername, verifyMfa, logout } = useAuthStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [scaMode, setScaMode] = useState<ScaChannelMode>('REQUESTING');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);

  const loadOtp = useCallback(async () => {
    if (!requiresMfa) return;
    setScaMode('REQUESTING');
    setChallengeId(null);
    setSimulatedCode(null);
    setError(null);
    const res = await requestScaChallenge({
      purpose: 'LOGIN_MFA',
      recipient: pendingUsername || 'client-omnipay',
    });
    setScaMode(res.mode);
    setChallengeId(res.challengeId || null);
    setSimulatedCode(res.simulatedCode || null);
  }, [requiresMfa, pendingUsername]);

  useEffect(() => {
    if (!requiresMfa) {
      setCode('');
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
    })();
    return () => {
      active = false;
    };
  }, [requiresMfa, pendingUsername]);

  if (!requiresMfa) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (code.length !== 6 || !/^\d+$/.test(code)) {
      setError('Veuillez saisir un code à 6 chiffres valide.');
      return;
    }

    try {
      setIsVerifying(true);
      if (challengeId) {
        const check = await verifyScaChallenge(challengeId, code);
        if (!check.verified) {
          setError(check.message || 'Code MFA incorrect ou expiré.');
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
      setError(err instanceof Error ? err.message : 'Échec de la validation MFA.');
    } finally {
      setIsVerifying(false);
    }
  };

  const helperText =
    scaMode === 'TELEGRAM'
      ? 'Code envoyé sur votre Telegram — saisissez les 6 chiffres reçus.'
      : scaMode === 'SIMULATED' && simulatedCode
      ? `Telegram non configuré (.env) — code simulé : ${simulatedCode}`
      : scaMode === 'REQUESTING'
      ? 'Envoi du code MFA vers votre Telegram…'
      : "Mode autonome : saisissez n'importe quel code à 6 chiffres.";

  return (
    <Dialog open={requiresMfa}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 text-gold-400 mb-1">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <span className="caption-3 tracking-wide">
              Double authentification MFA
            </span>
          </div>
          <DialogTitle className="heading-6 text-platinum-50">
            Validation forte de session
          </DialogTitle>
          <DialogDescription>
            Un code de sécurité à 6 chiffres est requis pour le compte{' '}
            <strong className="text-platinum-50">{pendingUsername}</strong>.
          </DialogDescription>
        </DialogHeader>

        {scaMode === 'TELEGRAM' && (
          <div className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 caption-4 text-emerald-400 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <PaperPlaneTilt className="h-4 w-4 shrink-0" />
              <span>Code envoyé sur Telegram</span>
            </span>
            <button
              type="button"
              onClick={loadOtp}
              className="inline-flex items-center gap-1 text-gold-400 hover:underline cursor-pointer"
            >
              <ArrowsClockwise className="h-3.5 w-3.5" />
              <span>Renvoyer</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <Input
            label="Code de vérification TOTP"
            placeholder="Ex : 482910"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            error={error || undefined}
            leftIcon={<Lock className="h-4 w-4" />}
            autoFocus
            helperText={helperText}
          />

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={logout}
              disabled={isVerifying}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isVerifying}
              disabled={code.length !== 6}
            >
              Valider la connexion
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
