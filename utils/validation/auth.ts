import { z } from 'zod';
import { NIGERIAN_PHONE, phoneSchema, emailSchema, nameSchema, phoneDigits } from './contact';

export const passwordSchema = z
  .string()
  .min(12, { message: 'Use at least 12 characters.' })
  .max(256, { message: 'Keep this under 256 characters.' });

export interface PersonalData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export function personalDataMatch(password: string, data: PersonalData): string | null {
  const haystack = password.toLowerCase();

  const candidates: { label: string; value: string | undefined }[] = [
    { label: 'your first name', value: data.firstName?.trim().toLowerCase() },
    { label: 'your last name', value: data.lastName?.trim().toLowerCase() },
    { label: 'your email address', value: data.email?.trim().toLowerCase().split('@')[0] },
  ];

  for (const { label, value } of candidates) {
    if (value && value.length >= 3 && haystack.includes(value)) return label;
  }

  const digits = data.phone ? phoneDigits(data.phone) : '';
  if (digits.length >= 6) {
    for (let i = 0; i + 6 <= digits.length; i += 1) {
      if (password.includes(digits.slice(i, i + 6))) return 'your phone number';
    }
  }

  return null;
}

export const registerSchema = z
  .object({
    firstName: nameSchema,
    lastName: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
  })
  .superRefine((value, ctx) => {
    const match = personalDataMatch(value.password, value);
    if (match) {
      ctx.addIssue({
        code: 'custom',
        path: ['password'],
        message: `This password contains ${match}. Pick something unrelated to your details.`,
      });
    }
  });

export type RegisterForm = z.infer<typeof registerSchema>;

export const accountIdentifierSchema = z
  .string()
  .trim()
  .min(1, { message: 'Enter your email or phone number.' })
  .refine(
    (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || NIGERIAN_PHONE.test(value.replace(/\s/g, '')),
    { message: 'Enter the email or phone number you signed up with.' }
  );

export const loginSchema = z.object({
  identifier: accountIdentifierSchema,
  password: z.string().min(1, { message: 'Enter your password.' }),
});

export type LoginForm = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  identifier: accountIdentifierSchema,
});

export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.newPassword !== value.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'These two do not match.',
      });
    }
  });

export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Enter your current password.' }),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.newPassword !== value.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'These two do not match.',
      });
    }
    if (value.newPassword === value.currentPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: 'Pick a password you have not used here before.',
      });
    }
  });
