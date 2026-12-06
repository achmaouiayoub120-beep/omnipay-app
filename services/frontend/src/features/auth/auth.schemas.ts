import { z } from 'zod';
import { AppLang } from '@/shared/i18n/i18n.store';

export function createLoginSchema(lang: AppLang = 'fr') {
  const en = lang === 'en';
  return z.object({
    username: z
      .string()
      .trim()
      .min(1, en ? 'Banking identifier is required.' : 'L’identifiant bancaire est obligatoire.'),
    password: z
      .string()
      .min(1, en ? 'Password is required.' : 'Le mot de passe est obligatoire.'),
    rememberIdentifier: z.boolean().optional(),
  });
}

export const loginSchema = createLoginSchema('fr');
export type LoginFormValues = z.infer<typeof loginSchema>;

export function createRegisterStep1Schema(lang: AppLang = 'fr') {
  const en = lang === 'en';
  return z.object({
    firstName: z
      .string()
      .trim()
      .min(2, en ? 'First name must be at least 2 characters.' : 'Le prénom doit contenir au moins 2 caractères.')
      .max(80, en ? 'Maximum 80 characters.' : '80 caractères maximum.'),
    lastName: z
      .string()
      .trim()
      .min(2, en ? 'Last name must be at least 2 characters.' : 'Le nom doit contenir au moins 2 caractères.')
      .max(80, en ? 'Maximum 80 characters.' : '80 caractères maximum.'),
    email: z
      .string()
      .trim()
      .email(en ? 'Enter a valid email address.' : 'Saisissez une adresse e-mail valide.')
      .max(120, en ? 'Maximum 120 characters.' : '120 caractères maximum.'),
    phone: z
      .string()
      .trim()
      .regex(
        /^[+0-9 ()-]{8,25}$/,
        en ? 'Invalid phone number (8 to 25 characters).' : 'Numéro de téléphone invalide (8 à 25 caractères).'
      ),
  });
}

export const registerStep1Schema = createRegisterStep1Schema('fr');
export type RegisterStep1Values = z.infer<typeof registerStep1Schema>;

export function createRegisterStep2Schema(lang: AppLang = 'fr') {
  const en = lang === 'en';
  return z
    .object({
      username: z
        .string()
        .trim()
        .regex(
          /^[a-zA-Z0-9._-]{3,32}$/,
          en
            ? '3 to 32 characters (letters, digits, ".", "_" or "-").'
            : '3 à 32 caractères (lettres, chiffres, ".", "_" ou "-").'
        ),
      password: z
        .string()
        .min(10, en ? 'At least 10 characters required.' : '10 caractères minimum requis.')
        .max(128, en ? 'Maximum 128 characters.' : '128 caractères maximum.')
        .refine((p) => /[A-Z]/.test(p), en ? 'Add at least one uppercase letter.' : 'Ajoutez au moins une lettre majuscule.')
        .refine((p) => /[a-z]/.test(p), en ? 'Add at least one lowercase letter.' : 'Ajoutez au moins une lettre minuscule.')
        .refine((p) => /[0-9]/.test(p), en ? 'Add at least one digit.' : 'Ajoutez au moins un chiffre.')
        .refine((p) => /[^A-Za-z0-9]/.test(p), en ? 'Add at least one special character.' : 'Ajoutez au moins un caractère spécial.'),
      confirmPassword: z
        .string()
        .min(1, en ? 'Please confirm your password.' : 'Confirmez votre mot de passe.'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: en ? 'Passwords do not match.' : 'Les deux mots de passe ne correspondent pas.',
      path: ['confirmPassword'],
    });
}

export const registerStep2Schema = createRegisterStep2Schema('fr');
export type RegisterStep2Values = z.infer<typeof registerStep2Schema>;

export function createRegisterStep3Schema(lang: AppLang = 'fr') {
  const en = lang === 'en';
  return z.object({
    acceptTerms: z.literal(true, {
      errorMap: () => ({
        message: en ? 'You must accept the terms and conditions.' : 'Vous devez accepter les conditions générales.',
      }),
    }),
    acceptPrivacy: z.literal(true, {
      errorMap: () => ({
        message: en ? 'Privacy policy consent is required.' : 'Le consentement à la politique de confidentialité est requis.',
      }),
    }),
  });
}

export const registerStep3Schema = createRegisterStep3Schema('fr');
export type RegisterStep3Values = z.infer<typeof registerStep3Schema>;

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasDigit: boolean;
    hasSpecial: boolean;
  };
}

export function evaluatePasswordStrength(
  password: string,
  lang: AppLang = 'fr'
): PasswordStrengthResult {
  const en = lang === 'en';
  const checks = {
    minLength: password.length >= 10,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;
  if (password.length === 0) {
    return { score: 0, label: en ? 'Not set' : 'À définir', checks };
  }
  if (passed <= 2 || password.length < 8) {
    return { score: 1, label: en ? 'Weak' : 'Faible', checks };
  }
  if (passed <= 3) {
    return { score: 2, label: en ? 'Medium' : 'Moyen', checks };
  }
  if (passed === 4) {
    return { score: 3, label: en ? 'Strong' : 'Élevé', checks };
  }
  return { score: 4, label: en ? 'Zero-Trust Verified' : 'Zero-Trust Optimal', checks };
}
