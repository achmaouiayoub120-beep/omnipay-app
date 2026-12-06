import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'L’identifiant bancaire est obligatoire.'),
  password: z
    .string()
    .min(1, 'Le mot de passe est obligatoire.'),
  rememberIdentifier: z.boolean().optional(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerStep1Schema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, 'Le prénom doit contenir au moins 2 caractères.')
    .max(80, '80 caractères maximum.'),
  lastName: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères.')
    .max(80, '80 caractères maximum.'),
  email: z
    .string()
    .trim()
    .email('Saisissez une adresse e-mail valide.')
    .max(120, '120 caractères maximum.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9 ()-]{8,25}$/, 'Numéro de téléphone invalide (8 à 25 caractères).'),
});

export type RegisterStep1Values = z.infer<typeof registerStep1Schema>;

export const registerStep2Schema = z
  .object({
    username: z
      .string()
      .trim()
      .regex(
        /^[a-zA-Z0-9._-]{3,32}$/,
        '3 à 32 caractères (lettres, chiffres, ".", "_" ou "-").'
      ),
    password: z
      .string()
      .min(10, '10 caractères minimum requis.')
      .max(128, '128 caractères maximum.')
      .refine((p) => /[A-Z]/.test(p), 'Ajoutez au moins une lettre majuscule.')
      .refine((p) => /[a-z]/.test(p), 'Ajoutez au moins une lettre minuscule.')
      .refine((p) => /[0-9]/.test(p), 'Ajoutez au moins un chiffre.')
      .refine((p) => /[^A-Za-z0-9]/.test(p), 'Ajoutez au moins un caractère spécial.'),
    confirmPassword: z.string().min(1, 'Confirmez votre mot de passe.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Les deux mots de passe ne correspondent pas.',
    path: ['confirmPassword'],
  });

export type RegisterStep2Values = z.infer<typeof registerStep2Schema>;

export const registerStep3Schema = z.object({
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'Vous devez accepter les conditions générales.' }),
  }),
  acceptPrivacy: z.literal(true, {
    errorMap: () => ({ message: 'Le consentement à la politique de confidentialité est requis.' }),
  }),
});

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

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 10,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;
  if (password.length === 0) {
    return { score: 0, label: 'À définir', checks };
  }
  if (passed <= 2) {
    return { score: 1, label: 'Faible', checks };
  }
  if (passed === 3) {
    return { score: 2, label: 'Moyen', checks };
  }
  if (passed === 4) {
    return { score: 3, label: 'Élevé', checks };
  }
  return { score: 4, label: 'Zero-Trust Certifié', checks };
}
