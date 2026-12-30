import React from 'react';
import { ArrowLeft, ShieldCheck, Lightning, Lock, Key, Buildings } from '@phosphor-icons/react';
import { useTransferStore } from '../transfers.store';
import { formatMinorToCurrency } from '../../../shared/lib/money';
import { maskIban, INTERNAL_ACCOUNTS, accountIdForUsername } from '../../../shared/lib/iban';
import { useAuthStore } from '../../auth/auth.store';
import { Button } from '@/shared/ui';
import { useI18n } from '@/shared/i18n/i18n.store';

export const StepReview: React.FC = () => {
  const { t } = useI18n();
  const { draft, idempotencyKey, setStep } = useTransferStore();
  const username = useAuthStore((s) => s.session?.username);
  const userAccount = INTERNAL_ACCOUNTS[accountIdForUsername(username)] || INTERNAL_ACCOUNTS['ACC-USER-003'];

  if (!draft.beneficiary) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Review Card */}
      <div className="bg-obsidian-950/70 border border-obsidian-700/80 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-obsidian-700/60">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-gold-400 shrink-0" />
            <h4 className="title-4 text-platinum-50 font-semibold">
              {t('Récapitulatif avant authentification forte', 'Review before strong authentication')}
            </h4>
          </div>
          <span className="caption-4 font-mono text-emerald-500 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/25">
            {t('Contrat SEPA vérifié', 'Verified SEPA contract')}
          </span>
        </div>

        {/* Amount banner */}
        <div className="text-center py-5 bg-obsidian-900 rounded-lg border border-obsidian-700/70 space-y-1">
          <span className="caption-4 text-platinum-400 block">{t('Montant à transférer', 'Amount to transfer')}</span>
          <span className="heading-3 font-mono tabular-nums text-gold-400 block">
            {formatMinorToCurrency(draft.amountMinor)}
          </span>
          <span className="caption-5 text-platinum-400 block">
            {t('Frais bancaires :', 'Bank fees:')} <strong className="text-emerald-500">0,00 $</strong>{' '}
            {t('(Inclus Ultra Platinum)', '(Included Ultra Platinum)')}
          </span>
        </div>

        {/* Flow: Emetteur -> Beneficiaire */}
        <div className="space-y-3">
          <div className="p-3.5 bg-obsidian-900 rounded-lg border border-obsidian-700/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="caption-5 text-platinum-400 block">{t('Compte à débiter', 'Source account')}</span>
              <span className="caption-3 text-platinum-50 block mt-0.5">{userAccount.holderName}</span>
              <span className="caption-5 font-mono tabular-nums text-platinum-400 block">{maskIban(userAccount.iban)}</span>
            </div>
            <div className="sm:text-right">
              <span className="caption-5 text-platinum-400 block">{t('Banque émettrice', 'Issuing bank')}</span>
              <span className="caption-4 text-platinum-200">OmniPay Zero-Trust</span>
            </div>
          </div>

          <div className="p-3.5 bg-obsidian-900 rounded-lg border border-gold-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="caption-5 text-gold-400 block">{t('Compte bénéficiaire', 'Beneficiary account')}</span>
              <span className="caption-3 text-platinum-50 block mt-0.5">{draft.beneficiary.name}</span>
              <span className="caption-5 font-mono tabular-nums text-platinum-400 block">{draft.beneficiary.iban}</span>
            </div>
            <div className="sm:text-right">
              <span className="caption-5 text-platinum-400 block">{t('Établissement', 'Institution')}</span>
              <span className="caption-4 text-platinum-200 inline-flex items-center gap-1">
                <Buildings className="w-3.5 h-3.5 text-platinum-400" />
                {draft.beneficiary.bankName}
              </span>
            </div>
          </div>
        </div>

        {/* Operational details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-obsidian-900 rounded-lg border border-obsidian-700/70">
            <span className="text-platinum-400 block caption-5">{t('Type d’exécution', 'Execution speed')}</span>
            <span className="caption-3 text-platinum-50 flex items-center gap-1.5 mt-0.5">
              <Lightning className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              {draft.instant
                ? t('Virement instantané SEPA (10s)', 'SEPA Instant transfer (10s)')
                : t('Virement SEPA standard (J+1)', 'SEPA Standard transfer (D+1)')}
            </span>
          </div>

          <div className="p-3 bg-obsidian-900 rounded-lg border border-obsidian-700/70">
            <span className="text-platinum-400 block caption-5">{t('Motif du virement', 'Transfer reason')}</span>
            <span className="caption-3 text-platinum-50 truncate block mt-0.5">
              {draft.reason || t('Virement ponctuel SEPA', 'One-time SEPA transfer')}
            </span>
          </div>
        </div>

        {/* Idempotency Note */}
        <div className="p-3.5 bg-obsidian-900 border border-obsidian-700/70 rounded-lg flex items-start gap-2.5 caption-5 text-platinum-400">
          <Key className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-platinum-200">{t('Garantie d’idempotence Zero-Trust : ', 'Zero-Trust Idempotency Guarantee: ')}</span>
            <span>{t('Clé unique ', 'Unique key ')}</span>
            <code className="text-gold-400 font-mono">{idempotencyKey.slice(0, 18)}...</code>
            <span>
              {' '}
              {t(
                'générée pour prévenir toute double exécution en cas de coupure réseau.',
                'generated to prevent duplicate execution on network drops.'
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setStep('amount')}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>{t('Modifier le montant', 'Edit amount')}</span>
        </Button>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => setStep('mfa')}
        >
          <Lock className="w-4 h-4 shrink-0" />
          <span>{t('Authentifier le virement', 'Authenticate transfer')}</span>
        </Button>
      </div>
    </div>
  );
};
