import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Badge } from '@/shared/ui';
import { useAuthStore } from './auth.store';
import { InteractiveAuthCard3D } from './InteractiveAuthCard3D';
import { RegisterWizard } from './RegisterWizard';
import { ForgotPasswordDialog } from './ForgotPasswordDialog';
import { loginSchema } from './auth.schemas';
import {
  Lock,
  User,
  ShieldCheck,
  Eye,
  EyeSlash,
  Sparkle,
  UserPlus,
  SignIn,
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

export function LoginForm() {
  const { login } = useAuthStore();
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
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

    const parsed = loginSchema.safeParse({ username, password, rememberIdentifier });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Veuillez vérifier vos identifiants.');
      return;
    }

    try {
      setIsLoading(true);
      await login({ username: parsed.data.username, password: parsed.data.password });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Identifiants invalides.');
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
    setError(null);
    setAuthTab('login');
  };

  const demoAccounts = [
    { id: 'alice', name: 'Alice Dupont', role: 'CLIENT', detail: '1 000,00 $ · alice-demo-pass', tone: 'text-platinum-400' },
    { id: 'bob', name: 'Bob Martin', role: 'CLIENT', detail: '500,00 $ · bob-demo-pass', tone: 'text-platinum-400' },
    { id: 'admin', name: 'Administrateur', role: 'ADMIN + JURY', detail: 'ROLE_ADMIN · password', tone: 'text-gold-400' },
    { id: 'auditor', name: 'Auditeur', role: 'LECTURE', detail: 'ROLE_AUDITOR · password', tone: 'text-emerald-500' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
      className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-4 sm:py-6"
    >
      <ForgotPasswordDialog
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        initialUsername={username}
      />

      {/* Left Section — Editorial Brand & 3D Interactive Private Card */}
      <div className="lg:col-span-7 space-y-6 text-left">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-obsidian-900 border border-[#C5A15A]/35 caption-4 text-platinum-200 shadow-elevation-1">
            <span className="h-2 w-2 rounded-full bg-[#C5A15A]" />
            <span>OmniPay Private Banking · Verified by Zero-Trust</span>
          </div>
        </div>

        <div className="space-y-3 max-w-[650px]">
          <h1 className="heading-4 sm:heading-2 hero-text-gradient leading-[1.08]">
            Votre patrimoine mérite une sécurité sans compromis.
          </h1>
          <p className="body-3 text-platinum-400 max-w-xl">
            Une expérience de banque privée conçue avec la précision des grandes maisons financières : signature cryptographique continue, validation multifacteur et isolation stricte en mémoire vive.
          </p>
        </div>

        <InteractiveAuthCard3D />
      </div>

      {/* Right Section — Luxury Authentication Panel */}
      <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
        <Card className="border-obsidian-700/90 bg-obsidian-900 shadow-elevation-3 overflow-hidden">
          {/* Fine champagne accent bar at top of card */}
          <div
            aria-hidden="true"
            className="h-1 w-full"
            style={{
              background: 'linear-gradient(90deg, #94702D 0%, #C5A15A 50%, #94702D 100%)',
            }}
          />

          <CardHeader className="flex-col items-start pb-3 space-y-3">
            <div className="flex items-center justify-between w-full gap-3">
              <img
                src={logoImg}
                alt="OmniPay Bank Online"
                className="h-10 sm:h-11 w-auto object-contain"
              />
              <Badge variant="gold" size="sm">Session chiffrée</Badge>
            </div>

            <div className="space-y-1">
              <CardTitle className="heading-6 text-platinum-50">
                {authTab === 'login'
                  ? 'Bienvenue dans votre espace privé'
                  : 'Ouvrir un espace privé'}
              </CardTitle>
              <CardDescription className="caption-2 text-platinum-400">
                {authTab === 'login'
                  ? 'Connectez-vous à votre environnement bancaire sécurisé.'
                  : 'Parcours d’ouverture de compte privé en 3 étapes vérifiées.'}
              </CardDescription>
            </div>

            {/* Mode Switcher: Connexion / Inscription */}
            <div
              role="tablist"
              aria-label="Mode d’authentification"
              className="grid grid-cols-2 gap-1 w-full p-1 rounded-xl bg-obsidian-950/80 border border-obsidian-700/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'login'}
                onClick={() => {
                  setError(null);
                  setAuthTab('login');
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg button-xsm transition-all duration-300 cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-obsidian-900 text-platinum-50 shadow-elevation-1 border border-[#C5A15A]/35'
                    : 'text-platinum-400 hover:text-platinum-50'
                }`}
              >
                <SignIn className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>Connexion</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'register'}
                onClick={() => {
                  setError(null);
                  setAuthTab('register');
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg button-xsm transition-all duration-300 cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-obsidian-900 text-platinum-50 shadow-elevation-1 border border-[#C5A15A]/35'
                    : 'text-platinum-400 hover:text-platinum-50'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>Créer un compte</span>
              </button>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pt-2">
            <AnimatePresence mode="wait">
              {authTab === 'login' ? (
                <motion.div
                  key="auth-login-panel"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                  className="space-y-5"
                >
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      label="Identifiant bancaire"
                      placeholder="ex : alice, bob, admin"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      leftIcon={<User className="h-4 w-4" />}
                      autoComplete="username"
                      required
                    />

                    <Input
                      label="Mot de passe"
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
                          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                          className="text-platinum-400 hover:text-platinum-50 transition-colors cursor-pointer"
                        >
                          {showPassword ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      }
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
                        <span>Mémoriser l’identifiant</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => setForgotOpen(true)}
                        className="caption-4 text-gold-400 hover:underline cursor-pointer"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>

                    {error && (
                      <div
                        className="p-3 caption-4 text-crimson-500 bg-crimson-500/10 border border-crimson-500/30 rounded-lg"
                        role="alert"
                      >
                        {error}
                      </div>
                    )}

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full champagne-button-surface border-0 mt-1"
                      isLoading={isLoading}
                    >
                      <span>Se connecter à l’espace privé</span>
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                    </Button>
                  </form>

                  {/* Quick Demo Accounts (conservés pour connexion rapide) */}
                  <div className="pt-4 border-t border-obsidian-700/70 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption-3 text-platinum-400 flex items-center gap-1.5">
                        <Sparkle className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                        <span>Comptes démo (connexion rapide)</span>
                      </span>
                      <Badge variant="neutral" size="sm">1-Clic</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {demoAccounts.map((acc) => {
                        const isSelected = username.trim().toLowerCase() === acc.id;
                        return (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => selectDemoAccount(acc.id)}
                            className={`p-2.5 rounded-xl border text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer ${
                              isSelected
                                ? 'border-[#C5A15A] bg-[#C5A15A]/12 text-platinum-50 shadow-elevation-1'
                                : 'border-obsidian-700 bg-obsidian-950/60 hover:bg-obsidian-800 hover:border-obsidian-600 text-platinum-200'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="caption-3 text-platinum-50 truncate">{acc.name}</span>
                            </div>
                            <div className={`caption-5 tabular-nums font-mono mt-0.5 truncate ${acc.tone}`}>
                              {acc.detail}
                            </div>
                          </button>
                        );
                      })}
                    </div>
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
                  <RegisterWizard onSwitchToLogin={handleRegistrationCompleted} />
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </motion.section>
  );
}
