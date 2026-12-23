import { useState } from 'react';
import {
  PaperPlaneTilt,
  Users,
  Plus,
  Star,
  ShieldCheck,
  Lock,
  Headset,
  ArrowLeft,
  ArrowRight,
  FileText,
} from '@phosphor-icons/react';
import { Card } from '@/shared/ui';
import { NavTab } from '@/shared/layout/Header';
import { useI18n } from '@/shared/i18n/i18n.store';
import { useTransferStore } from '@/features/transfers/transfers.store';
import { useSettingsStore } from '@/features/settings/settings.store';
import { StepBeneficiary } from '@/features/transfers/components/StepBeneficiary';
import { StepAmount } from '@/features/transfers/components/StepAmount';
import { StepReview } from '@/features/transfers/components/StepReview';
import { StepMfa } from '@/features/transfers/components/StepMfa';
import { StepSuccess } from '@/features/transfers/components/StepSuccess';
import { formatMinorToCurrency } from '@/shared/lib/money';
import {
  TransferTemplesArtwork,
  OmniPayPremiumPromoCard,
} from '@/shared/ui/illustrations/LuxuryBankIllustrations';

export interface TransfersPageProps {
  onNavigate: (tab: NavTab) => void;
}

export function TransfersPage({ onNavigate }: TransfersPageProps) {
  const { t } = useI18n();
  const {
    currentStep,
    draft,
    beneficiaries,
    selectBeneficiary,
    setStep,
  } = useTransferStore();
  const { favoriteBeneficiaryIds, toggleFavoriteBeneficiary } = useSettingsStore();

  const [benFilterTab, setBenFilterTab] = useState<'list' | 'new' | 'favorites'>('list');

  // Map 5 real internal transfer steps to the 3 visual reference stages (1 Bénéficiaire, 2 Détails, 3 Confirmation)
  const stageNum =
    currentStep === 'beneficiary'
      ? 1
      : currentStep === 'amount'
      ? 2
      : 3;

  const displayedBeneficiaries =
    benFilterTab === 'favorites'
      ? beneficiaries.filter((b) => favoriteBeneficiaryIds.includes(b.id))
      : beneficiaries;

  return (
    <div className="space-y-6">
      {/* 1. HERO BANNER WITH TWIN BANK TEMPLES */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C5A15A]/25 bg-obsidian-900 p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            background:
              'radial-gradient(circle at 76% 42%, rgba(235,215,182,0.42) 0%, rgba(197,161,90,0.12) 45%, transparent 72%)',
          }}
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/20 border border-gold-400/40 caption-4 font-semibold text-gold-400">
              <PaperPlaneTilt className="h-3.5 w-3.5" weight="fill" />
              <span>{t('Virement bancaire', 'Bank transfer')}</span>
            </span>
            <h1 className="heading-4 sm:heading-3 text-platinum-50 leading-tight">
              {t('Transférez votre argent', 'Transfer your money')}{' '}
              <span className="text-gold-400">{t('en toute sécurité', 'with total security')}</span>
            </h1>
            <p className="caption-2 text-platinum-300 max-w-lg">
              {t(
                'Effectuez vos virements rapidement et en toute confiance avec la technologie Zero-Trust d’OmniPay.',
                'Send instant transfers confidently using OmniPay Zero-Trust protection and Telegram SCA.'
              )}
            </p>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <TransferTemplesArtwork />
          </div>
        </div>
      </section>

      {/* 2. MAIN WORKSPACE: Transfer Wizard (7/12) + Live Summary & Guarantees (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Transfer Card */}
        <Card className="lg:col-span-7 p-6 space-y-6">
          {/* 3-Stage Visual Stepper */}
          <div className="grid grid-cols-3 gap-4 pb-2">
            {[
              { n: 1, label: t('Bénéficiaire', 'Beneficiary') },
              { n: 2, label: t('Détails', 'Details') },
              { n: 3, label: t('Confirmation', 'Confirmation') },
            ].map((st) => {
              const active = stageNum === st.n;
              const done = stageNum > st.n || currentStep === 'success';
              return (
                <div key={st.n} className="flex flex-col items-center gap-1.5 text-center">
                  <span
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      done
                        ? 'bg-emerald-500 text-white'
                        : active
                        ? 'champagne-button-surface shadow-sm'
                        : 'bg-obsidian-950 border border-obsidian-700 text-platinum-400'
                    }`}
                  >
                    {done ? '✓' : st.n}
                  </span>
                  <span
                    className={`caption-4 ${
                      active ? 'font-semibold text-platinum-50' : 'text-platinum-400'
                    }`}
                  >
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Stage 1 Custom Luxury Selector OR Native Form when "Nouveau bénéficiaire" */}
          {currentStep === 'beneficiary' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 caption-3 font-semibold text-platinum-50">
                <Users className="h-4 w-4 text-gold-400" />
                <span>{t('Choisissez un bénéficiaire', 'Choose a beneficiary')}</span>
              </div>

              {/* 3 Pill Segment Tabs */}
              <div className="grid grid-cols-3 gap-2 p-1 rounded-full bg-obsidian-950/70 border border-obsidian-700/70">
                <button
                  type="button"
                  onClick={() => setBenFilterTab('list')}
                  className={`py-2 px-3 rounded-full caption-4 font-medium transition-colors cursor-pointer ${
                    benFilterTab === 'list' ? 'champagne-button-surface font-semibold' : 'text-platinum-300'
                  }`}
                >
                  {t('Mes bénéficiaires', 'My beneficiaries')}
                </button>
                <button
                  type="button"
                  onClick={() => setBenFilterTab('new')}
                  className={`py-2 px-3 rounded-full caption-4 font-medium transition-colors cursor-pointer ${
                    benFilterTab === 'new' ? 'champagne-button-surface font-semibold' : 'text-platinum-300'
                  }`}
                >
                  {t('Nouveau bénéficiaire', 'New beneficiary')}
                </button>
                <button
                  type="button"
                  onClick={() => setBenFilterTab('favorites')}
                  className={`py-2 px-3 rounded-full caption-4 font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                    benFilterTab === 'favorites' ? 'champagne-button-surface font-semibold' : 'text-platinum-300'
                  }`}
                >
                  <Star className="h-3.5 w-3.5 text-gold-400" weight="fill" />
                  <span>{t('Favoris', 'Favorites')}</span>
                </button>
              </div>

              {benFilterTab === 'new' ? (
                <StepBeneficiary />
              ) : (
                <div className="space-y-3">
                  {displayedBeneficiaries.map((b) => {
                    const selected = draft.beneficiary?.id === b.id;
                    const isFav = favoriteBeneficiaryIds.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        onClick={() => selectBeneficiary(b)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && selectBeneficiary(b)}
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                          selected
                            ? 'bg-gold-400/10 border-[#C5A15A] shadow-sm'
                            : 'bg-obsidian-950/60 border-obsidian-700/70 hover:border-gold-400/45'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="h-10 w-10 rounded-full bg-gold-400/15 border border-gold-400/35 text-gold-400 font-semibold caption-3 flex items-center justify-center shrink-0">
                            {b.avatarInitials}
                          </div>
                          <div className="min-w-0">
                            <div className="caption-3 font-semibold text-platinum-50 truncate">{b.name}</div>
                            <div className="caption-5 font-mono text-platinum-400 truncate">IBAN : {b.iban}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavoriteBeneficiary(b.id);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full caption-5 border cursor-pointer ${
                              isFav
                                ? 'bg-gold-400/15 border-gold-400/40 text-gold-400'
                                : 'bg-obsidian-900 border-obsidian-700 text-platinum-400'
                            }`}
                          >
                            <Star className="h-3 w-3" weight={isFav ? 'fill' : 'regular'} />
                            <span>{t('Favori', 'Favorite')}</span>
                          </button>

                          <span
                            className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                              selected ? 'border-gold-400' : 'border-obsidian-600'
                            }`}
                          >
                            {selected && <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setBenFilterTab('new')}
                    className="w-full py-3 rounded-2xl border border-dashed border-obsidian-600 hover:border-gold-400/60 caption-3 text-platinum-200 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4 text-gold-400" />
                    <span>{t('Ajouter un nouveau bénéficiaire', 'Add a new beneficiary')}</span>
                  </button>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-obsidian-700 caption-3 text-platinum-200 hover:bg-obsidian-800 cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>{t('Annuler', 'Cancel')}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!draft.beneficiary}
                      onClick={() => draft.beneficiary && setStep('amount')}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full champagne-button-surface caption-3 font-semibold disabled:opacity-45 cursor-pointer"
                    >
                      <span>{t('Continuer', 'Continue')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div>
              {currentStep === 'amount' && <StepAmount />}
              {currentStep === 'review' && <StepReview />}
              {currentStep === 'mfa' && <StepMfa />}
              {currentStep === 'success' && <StepSuccess onGoToHistory={() => onNavigate('transactions')} />}
            </div>
          )}
        </Card>

        {/* Right Column: Résumé du virement + OmniPay Premium + Nos garanties */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-gold-400" />
              <h2 className="title-3 text-platinum-50 font-semibold">
                {t('Résumé du virement', 'Transfer summary')}
              </h2>
            </div>

            <div className="heading-3 font-bold font-mono tabular-nums text-platinum-50">
              {formatMinorToCurrency(draft.amountMinor)}
            </div>

            <div className="p-3.5 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70 caption-4 text-platinum-300">
              {draft.beneficiary ? (
                <div className="space-y-1">
                  <div className="font-semibold text-platinum-50">{draft.beneficiary.name}</div>
                  <div className="font-mono caption-5 text-platinum-400">{draft.beneficiary.iban}</div>
                </div>
              ) : (
                <span>{t('Sélectionnez un bénéficiaire pour voir le résumé', 'Select a beneficiary to see summary')}</span>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-500/8 border border-emerald-500/25 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4" weight="fill" />
              </div>
              <div className="caption-5">
                <strong className="text-platinum-50 block">{t('Virement sécurisé', 'Secured transfer')}</strong>
                <span className="text-platinum-400">{t('Protégé par notre système Zero-Trust', 'Protected by our Zero-Trust engine')}</span>
              </div>
            </div>
          </Card>

          <OmniPayPremiumPromoCard
            subtitle={t('Des limites plus élevées, plus de privilèges.', 'Higher limits, exclusive privileges.')}
            ctaLabel={t('Découvrir', 'Discover')}
            onClick={() => onNavigate('cards')}
          />

          <Card className="p-5 space-y-3">
            <h3 className="caption-3 font-semibold text-platinum-50">{t('Nos garanties', 'Our guarantees')}</h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { icon: ShieldCheck, line1: t('Sécurité', 'Security'), line2: 'Zero-Trust' },
                { icon: Lock, line1: t('Chiffrement', 'Encryption'), line2: t('Avancé', 'Advanced') },
                { icon: Headset, line1: t('Assistance', 'Support'), line2: '24/7' },
              ].map((g) => {
                const Icon = g.icon;
                return (
                  <div key={g.line1} className="p-2.5 rounded-xl bg-obsidian-950/60 border border-obsidian-700/60 flex flex-col items-center gap-1">
                    <Icon className="h-4 w-4 text-gold-400" />
                    <span className="caption-5 font-semibold text-platinum-50">{g.line1}</span>
                    <span className="text-[10px] text-platinum-400">{g.line2}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
