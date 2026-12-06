import { useState } from 'react';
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
  registerStep1Schema,
  registerStep2Schema,
  registerStep3Schema,
  RegisterStep1Values,
  RegisterStep2Values,
  RegisterStep3Values,
  evaluatePasswordStrength,
} from './auth.schemas';
import { registerApi } from './auth.api';
import { notifyTelegram } from '@/shared/lib/notifications.api';
import { toast } from '@/shared/ui/toast/toast.store';

export interface RegisterWizardProps {
  onSwitchToLogin: (prefillUsername?: string) => void;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  { num: 1, code: '01', label: 'Identité' },
  { num: 2, code: '02', label: 'Accès' },
  { num: 3, code: '03', label: 'Validation' },
] as const;

export function RegisterWizard({ onSwitchToLogin }: RegisterWizardProps) {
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

  const form1 = useForm<RegisterStep1Values>({
    resolver: zodResolver(registerStep1Schema),
    defaultValues: step1Data,
    mode: 'onChange',
  });

  const form2 = useForm<RegisterStep2Values>({
    resolver: zodResolver(registerStep2Schema),
    defaultValues: step2Data,
    mode: 'onChange',
  });

  const form3 = useForm<RegisterStep3Values>({
    resolver: zodResolver(registerStep3Schema),
    defaultValues: { acceptTerms: undefined, acceptPrivacy: undefined },
  });

  const watchedPassword = form2.watch('password') || '';
  const strength = evaluatePasswordStrength(watchedPassword);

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
        'Compte privé créé',
        `L’identifiant ${created.username} est prêt. Connectez-vous pour ouvrir votre session MFA.`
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
          : 'L’ouverture du compte a été refusée par le serveur.'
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
    { ok: strength.checks.minLength, label: '10 caractères minimum' },
    { ok: strength.checks.hasUpper, label: 'Une majuscule (A-Z)' },
    { ok: strength.checks.hasLower, label: 'Une minuscule (a-z)' },
    { ok: strength.checks.hasDigit, label: 'Un chiffre (0-9)' },
    { ok: strength.checks.hasSpecial, label: 'Un caractère spécial (!@#...)' },
  ];

  return (
    <div className="space-y-5">
      {/* Animated 3-Step Progress Bar */}
      {step !== 4 && (
        <div className="space-y-2.5" aria-label="Progression de l’inscription">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((item) => {
              const active = step === item.num;
              const completed = step > item.num;
              return (
                <div key={item.num} className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`h-5 w-5 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center transition-colors ${
                        completed
                          ? 'bg-emerald-500 text-white'
                          : active
                          ? 'bg-[#C5A15A] text-[#FFFFFF]'
                          : 'bg-obsidian-800 text-platinum-400 border border-obsidian-700'
                      }`}
                    >
                      {completed ? <Check className="h-3 w-3" /> : item.code}
                    </span>
                    <span
                      className={`caption-4 truncate ${
                        active || completed ? 'text-platinum-50 font-semibold' : 'text-platinum-400'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-obsidian-800 overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{
                        width: completed ? '100%' : active ? '60%' : '0%',
                      }}
                      transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                      className={`h-full rounded-full ${
                        completed ? 'bg-emerald-500' : 'bg-[#C5A15A]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form
            key="reg-step-1"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            onSubmit={handleNextStep1}
            className="space-y-3.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Prénom"
                placeholder="Ex : Salma"
                leftIcon={<User className="h-4 w-4" />}
                error={form1.formState.errors.firstName?.message}
                {...form1.register('firstName')}
              />
              <Input
                label="Nom"
                placeholder="Ex : Bennani"
                leftIcon={<User className="h-4 w-4" />}
                error={form1.formState.errors.lastName?.message}
                {...form1.register('lastName')}
              />
            </div>

            <Input
              label="Adresse e-mail"
              type="email"
              placeholder="salma.bennani@exemple.com"
              leftIcon={<EnvelopeSimple className="h-4 w-4" />}
              error={form1.formState.errors.email?.message}
              {...form1.register('email')}
            />

            <Input
              label="Téléphone mobile"
              type="tel"
              placeholder="+212 6 12 34 56 78"
              leftIcon={<Phone className="h-4 w-4" />}
              error={form1.formState.errors.phone?.message}
              {...form1.register('phone')}
            />

            <Button type="submit" variant="primary" size="lg" className="w-full champagne-button-surface border-0 mt-1">
              <span>Continuer — Étape 02</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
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
            <Input
              label="Identifiant bancaire souhaité"
              placeholder="ex : salma.bennani"
              leftIcon={<User className="h-4 w-4" />}
              helperText="3 à 32 caractères (lettres, chiffres, '.', '_' ou '-')"
              error={form2.formState.errors.username?.message}
              {...form2.register('username')}
            />

            <Input
              label="Mot de passe privé"
              type={showPwd ? 'text' : 'password'}
              placeholder="••••••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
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
                <span className="text-platinum-400">Robustesse Zero-Trust</span>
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
              label="Confirmer le mot de passe"
              type={showConfirmPwd ? 'text' : 'password'}
              placeholder="••••••••••••"
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((v) => !v)}
                  aria-label={showConfirmPwd ? 'Masquer la confirmation' : 'Afficher la confirmation'}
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
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Précédent</span>
              </Button>
              <Button type="submit" variant="primary" size="md" className="flex-1 champagne-button-surface border-0">
                <span>Continuer — Étape 03</span>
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
            {/* Account Review Box */}
            <div className="p-4 rounded-xl bg-obsidian-950/70 border border-obsidian-700/80 space-y-2 caption-4">
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                <span className="text-platinum-400">Titulaire</span>
                <span className="font-semibold text-platinum-50">
                  {step1Data.firstName} {step1Data.lastName}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                <span className="text-platinum-400">Identifiant</span>
                <span className="font-mono text-gold-400 font-semibold">{step2Data.username.toLowerCase()}</span>
              </div>
              <div className="flex items-center justify-between border-b border-obsidian-700/60 pb-2">
                <span className="text-platinum-400">E-mail &amp; Tél</span>
                <span className="text-platinum-200 truncate max-w-[210px]">{step1Data.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-platinum-400">Profil RBAC attribué</span>
                <span className="font-mono text-emerald-500 font-semibold">ROLE_USER (moindre privilège)</span>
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
                  J’accepte les conditions générales de banque privée OmniPay Zero-Trust.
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
                  J’accepte la politique de confidentialité (hachage BCrypt et jeton exclusif en mémoire).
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
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Précédent</span>
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="flex-1 champagne-button-surface border-0"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Créer mon compte</span>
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
                Espace privé activé avec succès
              </h4>
              <p className="caption-2 text-platinum-400">
                Votre identifiant <strong className="font-mono text-gold-400">{createdUsername}</strong> est désormais enregistré en base sécurisée.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => onSwitchToLogin(createdUsername)}
              className="w-full champagne-button-surface border-0"
            >
              <span>Accéder à la connexion sécurisée</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
