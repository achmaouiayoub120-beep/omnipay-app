import { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  User,
  EnvelopeSimple,
  Phone,
  Lock,
  Eye,
  EyeSlash,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  ShieldCheck,
  Check,
  WarningCircle,
} from '@phosphor-icons/react';
import { Button, Input } from '@/shared/ui';
import {
  createRegisterStep1Schema,
  createRegisterStep2Schema,
  createRegisterStep3Schema,
  RegisterStep1Values,
  RegisterStep2Values,
  RegisterStep3Values,
  evaluatePasswordStrength,
} from './auth.schemas';
import { registerApi } from './auth.api';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { toast } from '@/shared/ui/toast/toast.store';
import { useI18n } from '@/shared/i18n/i18n.store';

export interface RegisterWizardProps {
  onSwitchToLogin: (prefillUsername?: string) => void;
  onStepChange?: (step: 1 | 2 | 3 | 4) => void;
  onHolderPreviewChange?: (name: string) => void;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function RegisterWizard({
  onSwitchToLogin,
  onStepChange,
  onHolderPreviewChange,
}: RegisterWizardProps) {
  const { lang, t } = useI18n();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [step1Data, setStep1Data] = useState<RegisterStep1Values>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });
  const [step2Data, setStep2Data] = useState<RegisterStep2Values>({
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdUsername, setCreatedUsername] = useState<string>('');

  useEffect(() => {
    onStepChange?.(step);
  }, [step, onStepChange]);

  const step1Schema = useMemo(() => createRegisterStep1Schema(lang), [lang]);
  const step2Schema = useMemo(() => createRegisterStep2Schema(lang), [lang]);
  const step3Schema = useMemo(() => createRegisterStep3Schema(lang), [lang]);

  const form1 = useForm<RegisterStep1Values>({
    resolver: zodResolver(step1Schema),
    defaultValues: step1Data,
    mode: 'onChange',
  });

  const form2 = useForm<RegisterStep2Values>({
    resolver: zodResolver(step2Schema),
    defaultValues: step2Data,
    mode: 'onChange',
  });

  const form3 = useForm<RegisterStep3Values>({
    resolver: zodResolver(step3Schema),
    defaultValues: { acceptTerms: undefined, acceptPrivacy: undefined },
  });

  const watchedFirstName = form1.watch('firstName') || '';
  const watchedLastName = form1.watch('lastName') || '';
  useEffect(() => {
    const combined = `${watchedFirstName} ${watchedLastName}`.trim();
    onHolderPreviewChange?.(combined);
  }, [watchedFirstName, watchedLastName, onHolderPreviewChange]);

  const watchedPassword = form2.watch('password') || '';
  const strength = evaluatePasswordStrength(watchedPassword, lang);

  const handleNextStep1 = form1.handleSubmit((values) => {
    setStep1Data(values);
    setApiError(null);
    setStep(2);
  });

  const handleNextStep2 = form2.handleSubmit((values) => {
    setStep2Data(values);
    setApiError(null);
    setStep(3);
  });

  const handleFinalSubmit = form3.handleSubmit(async () => {
    setApiError(null);
    setIsSubmitting(true);
    try {
      const created = await registerApi({
        firstName: step1Data.firstName,
        lastName: step1Data.lastName,
        email: step1Data.email,
        phone: step1Data.phone,
        username: step2Data.username,
        password: step2Data.password,
      });

      setCreatedUsername(created.username);
      setStep(4);
      toast.success(
        t('Compte privé créé', 'Private account created'),
        t(
          `L’identifiant ${created.username} est prêt. Connectez-vous pour ouvrir votre session MFA.`,
          `Identifier ${created.username} is ready. Sign in to start your MFA session.`
        )
      );
      void notifyTelegram(
        created.username,
        `Nouvelle ouverture de compte privé : ${created.firstName} ${created.lastName} (${created.username}, rôle ROLE_USER).`,
        'NOUVELLE INSCRIPTION'
      );
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : t(
              'L’ouverture du compte a été refusée par le serveur.',
              'Account opening was declined by the server.'
            )
      );
    } finally {
      setIsSubmitting(false);
    }
  });

  const strengthColors = [
    'bg-obsidian-700',
    'bg-crimson-500',
    'bg-amber-500',
    'bg-[#C5A15A]',
    'bg-emerald-500',
  ];

  const checklistItems = [
    { ok: strength.checks.minLength, label: t('10 caractères minimum', 'At least 10 characters') },
    { ok: strength.checks.hasUpper, label: t('Une majuscule (A-Z)', 'One uppercase (A-Z)') },
    { ok: strength.checks.hasLower, label: t('Une minuscule (a-z)', 'One lowercase (a-z)') },
    { ok: strength.checks.hasDigit, label: t('Un chiffre (0-9)', 'One digit (0-9)') },
    { ok: strength.checks.hasSpecial, label: t('Un caractère spécial (!@#...)', 'One special char (!@#...)') },
  ];

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form
            key="reg-step-1"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            onSubmit={handleNextStep1}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 caption-3 text-platinum-50">
              <span className="h-6 w-6 rounded-md bg-[#C5A15A]/15 border border-[#C5A15A]/30 flex items-center justify-center text-gold-400">
                <User className="h-3.5 w-3.5" />
              </span>
              <span>{t('Informations personnelles', 'Personal information')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label={t('Prénom *', 'First name *')}
                placeholder={t('Entrez votre prénom', 'Enter your first name')}
                leftIcon={<User className="h-4 w-4" />}
                className="rounded-xl bg-obsidian-950/60"
                error={form1.formState.errors.firstName?.message}
                {...form1.register('firstName')}
              />
              <Input
                label={t('Nom *', 'Last name *')}
                placeholder={t('Entrez votre nom', 'Enter your last name')}
                leftIcon={<User className="h-4 w-4" />}
                className="rounded-xl bg-obsidian-950/60"
                error={form1.formState.errors.lastName?.message}
                {...form1.register('lastName')}
              />
              <Input
                label={t('Email *', 'Email *')}
                type="email"
                placeholder={t('vous@exemple.com', 'you@example.com')}
                leftIcon={<EnvelopeSimple className="h-4 w-4" />}
                className="rounded-xl bg-obsidian-950/60"
                error={form1.formState.errors.email?.message}
                {...form1.register('email')}
              />
              <Input
                label={t('Téléphone *', 'Phone *')}
                type="tel"
                placeholder="+212 6 12 34 56 78"
                leftIcon={<Phone className="h-4 w-4" />}
                className="rounded-xl bg-obsidian-950/60"
                error={form1.formState.errors.phone?.message}
                {...form1.register('phone')}
              />
            </div>

            {/* Soft beige-gold privacy reassurance banner */}
            <div className="p-3.5 rounded-xl bg-[#C5A15A]/10 border border-[#C5A15A]/25 flex items-center gap-3 caption-4 text-platinum-200">
              <div className="h-8 w-8 rounded-lg bg-[#C5A15A]/20 flex items-center justify-center text-gold-400 shrink-0">
                <ShieldCheck className="h-4 w-4" weight="fill" />
              </div>
              <span>
                {t(
                  'Vos informations sont protégées et ne seront jamais partagées avec des tiers.',
                  'Your information is protected and will never be shared with third parties.'
                )}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => onSwitchToLogin()}
                className="rounded-full px-5"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>{t('Annuler', 'Cancel')}</span>
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="flex-1 rounded-full champagne-button-surface border-0"
              >
                <span>{t('Continuer', 'Continue')}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Button>
            </div>
          </motion.form>
        )}

        {step === 2 && (
          <motion.form
            key="reg-step-2"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            onSubmit={handleNextStep2}
            className="space-y-3.5"
          >
            <div className="flex items-center gap-2 caption-3 text-platinum-50">
              <span className="h-6 w-6 rounded-md bg-[#C5A15A]/15 border border-[#C5A15A]/30 flex items-center justify-center text-gold-400">
                <Lock className="h-3.5 w-3.5" />
              </span>
              <span>{t('Identifiants de connexion', 'Account credentials')}</span>
            </div>

            <Input
              label={t('Identifiant bancaire souhaité *', 'Preferred banking identifier *')}
              placeholder={t('ex : salma.bennani', 'e.g. salma.bennani')}
              leftIcon={<User className="h-4 w-4" />}
              className="rounded-xl bg-obsidian-950/60"
              helperText={t(
                '3 à 32 caractères (lettres, chiffres, ".", "_" ou "-")',
                '3 to 32 characters (letters, digits, ".", "_" or "-")'
              )}
              error={form2.formState.errors.username?.message}
              {...form2.register('username')}
            />

            <Input
              label={t('Mot de passe privé *', 'Private password *')}
              type={showPwd ? 'text' : 'password'}
              placeholder="••••••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              className="rounded-xl bg-obsidian-950/60"
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={
                    showPwd
                      ? t('Masquer le mot de passe', 'Hide password')
                      : t('Afficher le mot de passe', 'Show password')
                  }
                  className="text-platinum-400 hover:text-platinum-50 cursor-pointer"
                >
                  {showPwd ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              error={form2.formState.errors.password?.message}
              {...form2.register('password')}
            />

            {/* Real-time Password Strength Meter + Checklist */}
            <div className="p-3 rounded-xl bg-obsidian-950/70 border border-obsidian-700/70 space-y-2.5">
              <div className="flex items-center justify-between caption-5">
                <span className="text-platinum-400">{t('Robustesse Zero-Trust', 'Zero-Trust strength')}</span>
                <span className="font-semibold text-gold-400">{strength.label}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      strength.score >= level ? strengthColors[strength.score] : 'bg-obsidian-800'
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                {checklistItems.map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-1.5 caption-5 ${
                      item.ok ? 'text-emerald-500' : 'text-platinum-400'
                    }`}
                  >
                    <Check className={`h-3 w-3 shrink-0 ${item.ok ? 'opacity-100' : 'opacity-35'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <Input
              label={t('Confirmer le mot de passe *', 'Confirm password *')}
              type={showConfirmPwd ? 'text' : 'password'}
              placeholder="••••••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              className="rounded-xl bg-obsidian-950/60"
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((v) => !v)}
                  aria-label={
                    showConfirmPwd
                      ? t('Masquer la confirmation', 'Hide confirmation')
                      : t('Afficher la confirmation', 'Show confirmation')
                  }
                  className="text-platinum-400 hover:text-platinum-50 cursor-pointer"
                >
                  {showConfirmPwd ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              error={form2.formState.errors.confirmPassword?.message}
              {...form2.register('confirmPassword')}
            />

            <div className="flex items-center justify-between gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  setStep2Data(form2.getValues());
                  setStep(1);
                }}
                className="rounded-full px-5"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>{t('Précédent', 'Back')}</span>
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="flex-1 rounded-full champagne-button-surface border-0"
              >
                <span>{t('Continuer', 'Continue')}</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Button>
            </div>
          </motion.form>
        )}

        {step === 3 && (
          <motion.form
            key="reg-step-3"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            onSubmit={handleFinalSubmit}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 caption-3 text-platinum-50">
              <span className="h-6 w-6 rounded-md bg-[#C5A15A]/15 border border-[#C5A15A]/30 flex items-center justify-center text-gold-400">
                <ShieldCheck className="h-3.5 w-3.5" />
              </span>
              <span>{t('Sécurité & confirmation finale', 'Security & final confirmation')}</span>
            </div>

            <div className="p-4 rounded-xl bg-obsidian-950/70 border border-obsidian-700/80 space-y-2 caption-4">
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                <span className="text-platinum-400">{t('Titulaire', 'Account holder')}</span>
                <span className="font-semibold text-platinum-50">
                  {step1Data.firstName} {step1Data.lastName}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                <span className="text-platinum-400">{t('Identifiant', 'Identifier')}</span>
                <span className="font-mono text-gold-400 font-semibold">{step2Data.username.toLowerCase()}</span>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                <span className="text-platinum-400">{t('E-mail & Tél', 'Email & Phone')}</span>
                <span className="text-platinum-200 truncate max-w-[210px]">{step1Data.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-platinum-400">{t('Profil RBAC attribué', 'Assigned RBAC role')}</span>
                <span className="font-mono text-emerald-500 font-semibold">
                  {t('ROLE_USER (moindre privilège)', 'ROLE_USER (least privilege)')}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start gap-2.5 cursor-pointer caption-4 text-platinum-200">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#94702D] rounded cursor-pointer"
                  {...form3.register('acceptTerms')}
                />
                <span>
                  {t(
                    'J’accepte les conditions générales de banque privée OmniPay Zero-Trust.',
                    'I accept the OmniPay Zero-Trust Private Banking terms and conditions.'
                  )}
                </span>
              </label>
              {form3.formState.errors.acceptTerms && (
                <p className="caption-5 text-crimson-500">{form3.formState.errors.acceptTerms.message}</p>
              )}

              <label className="flex items-start gap-2.5 cursor-pointer caption-4 text-platinum-200">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 accent-[#94702D] rounded cursor-pointer"
                  {...form3.register('acceptPrivacy')}
                />
                <span>
                  {t(
                    'J’accepte la politique de confidentialité (hachage BCrypt et jeton exclusif en mémoire).',
                    'I accept the privacy policy (BCrypt hashing and strict in-memory token handling).'
                  )}
                </span>
              </label>
              {form3.formState.errors.acceptPrivacy && (
                <p className="caption-5 text-crimson-500">{form3.formState.errors.acceptPrivacy.message}</p>
              )}
            </div>

            {apiError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-crimson-500/10 border border-crimson-500/30 caption-4 text-crimson-500 flex items-start gap-2"
              >
                <WarningCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{apiError}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={isSubmitting}
                onClick={() => setStep(2)}
                className="rounded-full px-5"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>{t('Précédent', 'Back')}</span>
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="flex-1 rounded-full champagne-button-surface border-0"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{t('Créer mon compte', 'Create my account')}</span>
              </Button>
            </div>
          </motion.form>
        )}

        {step === 4 && (
          <motion.div
            key="reg-step-success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
            className="py-4 text-center space-y-4"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h4 className="title-2 text-platinum-50 font-semibold">
                {t('Espace privé activé avec succès', 'Private space successfully activated')}
              </h4>
              <p className="caption-2 text-platinum-400">
                {t('Votre identifiant', 'Your banking identifier')}{' '}
                <strong className="font-mono text-gold-400">{createdUsername}</strong>{' '}
                {t(
                  'est désormais enregistré en base sécurisée.',
                  'is now securely registered in the database.'
                )}
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => onSwitchToLogin(createdUsername)}
              className="w-full rounded-full champagne-button-surface border-0"
            >
              <span>{t('Accéder à la connexion sécurisée', 'Proceed to secure sign in')}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
