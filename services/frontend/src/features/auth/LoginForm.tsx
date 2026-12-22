import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, Button, Input } from '@/shared/ui';
import { useAuthStore } from './auth.store';
import { InteractiveAuthCard3D } from './InteractiveAuthCard3D';
import { RegisterWizard } from './RegisterWizard';
import { ForgotPasswordDialog } from './ForgotPasswordDialog';
import { createLoginSchema } from './auth.schemas';
import { useI18n } from '@/shared/i18n/i18n.store';
import {
  Lock,
  User,
  ShieldCheck,
  Eye,
  EyeSlash,
  ArrowRight,
  CheckCircle,
  Globe,
} from '@phosphor-icons/react';
import logoImg from '@/assets/logo.png';

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
const REMEMBERED_USERNAME_KEY = 'omnipay.remembered_username';

export function getDemoPassword(u: string): string {
  const norm = u.trim().toLowerCase();
  if (norm === 'alice') return 'alice-demo-pass';
  if (norm === 'bob') return 'bob-demo-pass';
  return 'password';
}

function getDemoPassword(u: string): string {
  const norm = u.toLowerCase();
  if (norm === 'alice') return 'alice-demo-pass';
  if (norm === 'bob') return 'bob-demo-pass';
  return 'password';
}

export function LoginForm() {
  const { login } = useAuthStore();
  const { lang, setLang, t } = useI18n();
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [regStep, setRegStep] = useState<1 | 2 | 3 | 4>(1);
  const [holderPreview, setHolderPreview] = useState('');
  const [username, setUsername] = useState(() => {
    try {
      return localStorage.getItem(REMEMBERED_USERNAME_KEY) || 'alice';
    } catch {
      return 'alice';
    }
  });
  const [password, setPassword] = useState(() => {
    try {
      const remembered = localStorage.getItem(REMEMBERED_USERNAME_KEY);
      return remembered ? getDemoPassword(remembered) : 'alice-demo-pass';
    } catch {
      return 'alice-demo-pass';
    }
  });
  const [rememberIdentifier, setRememberIdentifier] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBERED_USERNAME_KEY));
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Stocke UNIQUEMENT l'identifiant (jamais le mot de passe ni le jeton JWT)
  useEffect(() => {
    try {
      if (rememberIdentifier && username.trim()) {
        localStorage.setItem(REMEMBERED_USERNAME_KEY, username.trim());
      } else if (!rememberIdentifier) {
        localStorage.removeItem(REMEMBERED_USERNAME_KEY);
      }
    } catch {
      // Ignore storage access restriction
    }
  }, [rememberIdentifier, username]);

  const handleUsernameChange = (nextUsername: string) => {
    if (password === getDemoPassword(username)) {
      setPassword(getDemoPassword(nextUsername));
    }
    setUsername(nextUsername);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = createLoginSchema(lang).safeParse({ username, password, rememberIdentifier });
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ||
          t('Veuillez vérifier vos identifiants.', 'Please check your credentials.')
      );
      return;
    }

    try {
      setIsLoading(true);
      await login({ username: parsed.data.username, password: parsed.data.password });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('Identifiants invalides.', 'Invalid credentials.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const selectDemoAccount = (u: string) => {
    setUsername(u);
    setPassword(getDemoPassword(u));
    setError(null);
  };

  const handleRegistrationCompleted = (createdUser?: string) => {
    if (createdUser) {
      setUsername(createdUser);
      setPassword('');
    }
    setHolderPreview('');
    setError(null);
    setAuthTab('login');
  };

  const demoAccounts = [
    { id: 'alice', name: 'Alice Dupont', detail: t('(1 000,00 $)', '($1,000.00)') },
    { id: 'bob', name: 'Bob Martin', detail: t('(500,00 $)', '($500.00)') },
    { id: 'admin', name: t('Administrateur', 'Administrator'), detail: '(ROLE_ADMIN)' },
    { id: 'auditor', name: t('Auditeur', 'Auditor'), detail: '(ROLE_AUDITOR)' },
  ];

  const isRegister = authTab === 'register';
  const displayStep = regStep === 4 ? 3 : regStep;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
      className="w-full max-w-6xl mx-auto space-y-6 py-2 sm:py-4"
    >
      <ForgotPasswordDialog
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        initialUsername={username}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Section — Brand Experience & 3D Interactive Pedestal Card */}
        <div className="lg:col-span-7 space-y-5 text-left">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-obsidian-900/90 border border-[#C5A15A]/45 caption-4 font-semibold text-platinum-50 shadow-elevation-1">
            <ShieldCheck className="h-4 w-4 text-gold-400 shrink-0" weight="fill" />
            <span>
              {isRegister
                ? t('Inscription sécurisée', 'Secure onboarding')
                : t('Banque Sécurisée • Confiance Absolue', 'Secure Banking • Absolute Trust')}
            </span>
          </div>

          {/* Editorial Display Headline */}
          <div className="space-y-3 max-w-[620px]">
            {isRegister ? (
              <h1 className="heading-3 sm:heading-2 text-platinum-50 leading-[1.08] tracking-tight">
                {t('Rejoignez OmniPay', 'Join OmniPay')}
                <br />
                {t('en toute', 'with total')}{' '}
                <span className="text-gold-400">{t('confiance', 'confidence')}</span>
              </h1>
            ) : (
              <h1 className="heading-3 sm:heading-2 text-platinum-50 leading-[1.08] tracking-tight">
                {t('Votre patrimoine mérite', 'Your wealth deserves')}
                <br />
                {t('une sécurité', 'security')}{' '}
                <span className="text-gold-400">{t('sans compromis.', 'without compromise.')}</span>
              </h1>
            )}

            <p className="body-3 text-platinum-200 max-w-lg">
              {isRegister
                ? t(
                    'Accédez à une expérience bancaire d’exception, alliant innovation, sécurité et performance.',
                    'Access an exceptional private banking experience combining innovation, security, and performance.'
                  )
                : t(
                    'Découvrez une expérience bancaire d’exception, alliant innovation, sécurité et performance.',
                    'Discover an exceptional private banking experience combining innovation, security, and performance.'
                  )}
            </p>
          </div>

          {/* 3D Interactive Card on Gold Pedestal + 4 Floating Indicators */}
          <InteractiveAuthCard3D
            variant={authTab}
            holderPreview={isRegister ? holderPreview : undefined}
          />
        </div>

        {/* Right Section — Luxury Authentication Card */}
        <div className="lg:col-span-5 w-full max-w-[470px] mx-auto lg:ml-auto lg:mr-0">
          <Card className="rounded-3xl border-[#C5A15A]/30 bg-obsidian-900/95 backdrop-blur-xl shadow-elevation-3 overflow-hidden">
            <CardContent className="p-6 sm:p-7 space-y-5">
              {/* Top Row inside card: Logo + FR/EN Switcher + Step Indicator */}
              <div className="flex items-center justify-between gap-3">
                <img
                  src={logoImg}
                  alt="OmniPay Banking Solutions"
                  className="h-9 sm:h-10 w-auto object-contain"
                />

                <div className="flex items-center gap-2">
                  {/* Functional FR / EN Pill Switcher */}
                  <div
                    role="group"
                    aria-label={t('Langue de l’interface', 'Interface language')}
                    className="inline-flex items-center p-0.5 rounded-full bg-obsidian-950/75 border border-obsidian-700/80 shadow-sm"
                  >
                    <Globe className="h-3.5 w-3.5 text-gold-400 mx-1.5 shrink-0" />
                    <button
                      type="button"
                      onClick={() => setLang('fr')}
                      aria-pressed={lang === 'fr'}
                      title="Français"
                      className={`px-2 py-0.5 rounded-full caption-5 font-semibold transition-colors cursor-pointer ${
                        lang === 'fr'
                          ? 'bg-gold-400 text-obsidian-950'
                          : 'text-platinum-400 hover:text-platinum-50'
                      }`}
                    >
                      FR
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      aria-pressed={lang === 'en'}
                      title="English"
                      className={`px-2 py-0.5 rounded-full caption-5 font-semibold transition-colors cursor-pointer ${
                        lang === 'en'
                          ? 'bg-gold-400 text-obsidian-950'
                          : 'text-platinum-400 hover:text-platinum-50'
                      }`}
                    >
                      EN
                    </button>
                  </div>
                </div>
              </div>

              {/* Registration 3-Step Bar */}
              {isRegister && (
                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <span className="caption-4 font-semibold text-platinum-200">
                    {t(`Étape ${displayStep} sur 3`, `Step ${displayStep} of 3`)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((stepIdx) => (
                      <span
                        key={stepIdx}
                        className={`h-1.5 w-9 rounded-full transition-colors duration-300 ${
                          displayStep >= stepIdx ? 'bg-gold-400' : 'bg-obsidian-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Card Title & Subtitle */}
              <div className="space-y-1.5">
                <h2 className="heading-6 text-platinum-50">
                  {isRegister ? (
                    t('Créer votre compte', 'Create your account')
                  ) : (
                    <>
                      {t('Bienvenue dans votre', 'Welcome to your')}{' '}
                      <span className="text-gold-400">{t('espace privé', 'private vault')}</span>
                    </>
                  )}
                </h2>
                <p className="caption-2 text-platinum-400">
                  {isRegister
                    ? t(
                        'Commencez votre inscription en quelques étapes simples.',
                        'Complete your private banking onboarding in a few simple steps.'
                      )
                    : t(
                        'Connectez-vous à votre environnement bancaire sécurisé.',
                        'Sign in to your secured private banking environment.'
                      )}
                </p>
              </div>

              <AnimatePresence mode="wait">
                {!isRegister ? (
                  <motion.div
                    key="auth-login-panel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                    className="space-y-4"
                  >
                    {/* Soft Emerald Session Badge */}
                    <div className="flex justify-center">
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/25 caption-4 font-medium text-emerald-500">
                        <ShieldCheck className="h-4 w-4 shrink-0" weight="fill" />
                        <span>{t('Session chiffrée et protégée', 'Encrypted & protected session')}</span>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-3.5">
                      <Input
                        label={t('Identifiant bancaire', 'Banking identifier')}
                        placeholder={t('ex : alice, bob, admin', 'e.g. alice, bob, admin')}
                        value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        leftIcon={<User className="h-4 w-4" />}
                        rightIcon={
                          username.trim().length >= 3 ? (
                            <CheckCircle className="h-4 w-4 text-emerald-500" weight="bold" />
                          ) : undefined
                        }
                        className="rounded-xl bg-obsidian-950/60"
                        autoComplete="username"
                        required
                      />

                      <Input
                        label={t('Mot de passe', 'Password')}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError(null);
                        }}
                        leftIcon={<Lock className="h-4 w-4" />}
                        rightIcon={
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? t('Masquer le mot de passe', 'Hide password')
                                : t('Afficher le mot de passe', 'Show password')
                            }
                            className="text-platinum-400 hover:text-platinum-50 transition-colors cursor-pointer"
                          >
                            {showPassword ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        }
                        className="rounded-xl bg-obsidian-950/60"
                        autoComplete="current-password"
                        required
                      />

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <label className="inline-flex items-center gap-2 caption-4 text-platinum-400 hover:text-platinum-200 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberIdentifier}
                            onChange={(e) => setRememberIdentifier(e.target.checked)}
                            className="h-4 w-4 accent-[#94702D] rounded cursor-pointer"
                          />
                          <span>{t('Se souvenir de mon identifiant', 'Remember my identifier')}</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => setForgotOpen(true)}
                          className="caption-4 text-gold-400 hover:underline cursor-pointer"
                        >
                          {t('Mot de passe oublié ?', 'Forgot password?')}
                        </button>
                      </div>

                      {error && (
                        <div
                          className="p-3 caption-4 text-crimson-500 bg-crimson-500/10 border border-crimson-500/30 rounded-xl"
                          role="alert"
                        >
                          {error}
                        </div>
                      )}

                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="w-full rounded-full champagne-button-surface border-0 mt-1"
                        isLoading={isLoading}
                      >
                        <span>{t('Se connecter', 'Sign in')}</span>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </Button>
                    </form>

                    {/* Divider */}
                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-obsidian-700/80" />
                      <span className="shrink mx-3 caption-5 text-platinum-400">
                        {t('Ou se connecter avec', 'Or quick sign in with')}
                      </span>
                      <div className="flex-grow border-t border-obsidian-700/80" />
                    </div>

                    {/* Quick Demo Accounts */}
                    <div className="grid grid-cols-2 gap-2">
                      {demoAccounts.map((acc) => {
                        const isSelected = username.trim().toLowerCase() === acc.id;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => selectDemoAccount(acc.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                              isSelected
                                ? 'border-[#C5A15A] bg-[#C5A15A]/12 text-platinum-50 shadow-elevation-1'
                                : 'border-obsidian-700 bg-obsidian-950/50 hover:bg-obsidian-800/70 hover:border-obsidian-600 text-platinum-200'
                            }`}
                          >
                            <User className="h-4 w-4 text-gold-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="caption-4 font-semibold text-platinum-50 truncate">
                                {acc.name}
                              </div>
                              <div className="caption-5 text-platinum-400 font-mono truncate">
                                {acc.detail}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Bottom link to Register */}
                    <div className="pt-1 text-center caption-4 text-platinum-400">
                      <span>{t('Vous n’avez pas de compte ?', 'Don’t have an account?')} </span>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setRegStep(1);
                          setAuthTab('register');
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-gold-400 hover:underline cursor-pointer"
                      >
                        <span>{t('Créer un compte', 'Create an account')}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="auth-register-panel"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                  >
                    <RegisterWizard
                      onSwitchToLogin={handleRegistrationCompleted}
                      onStepChange={setRegStep}
                      onHolderPreviewChange={setHolderPreview}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Trust Signature */}
      <div className="pt-2 flex items-center justify-center lg:justify-start gap-2.5 caption-5 tracking-[0.14em] uppercase text-platinum-400">
        {isRegister ? (
          <>
            <Lock className="h-3.5 w-3.5 text-gold-400 shrink-0" />
            <span className="normal-case tracking-normal font-medium text-platinum-200">
              OmniPay — Private Banking. Verified by Zero-Trust.
            </span>
          </>
        ) : (
          <>
            <span className="h-px w-8 bg-gold-400/60" />
            <span>OMNIPAY — PRIVATE BANKING. VERIFIED BY ZERO-TRUST.</span>
          </>
        )}
      </div>
    </motion.section>
  );
}
