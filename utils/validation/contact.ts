import { z } from 'zod';

export const NIGERIAN_PHONE = /^(?:\+?234|0)[789][01]\d{8}$/;

export const phoneSchema = z
  .string()
  .trim()
  .refine((value) => NIGERIAN_PHONE.test(value.replace(/\s/g, '')), {
    message: 'Enter a Nigerian mobile number, like 08012345678.',
  });

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, { message: 'Enter your email address.' })
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'That does not look like an email address.' });

export const nameSchema = z
  .string()
  .trim()
  .min(1, { message: 'This is required.' })
  .max(100, { message: 'Keep this under 100 characters.' });

export function phoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith('234') ? `0${digits.slice(3)}` : digits;
}

export type MobileNetwork = 'MTN' | 'GLO' | 'AIRTEL' | '9MOBILE';

const NETWORK_PREFIXES: Record<MobileNetwork, string[]> = {
  MTN: ['0803', '0806', '0703', '0706', '0813', '0816', '0810', '0814', '0903', '0906', '0913', '0916', '0704'],
  GLO: ['0805', '0807', '0705', '0815', '0811', '0905', '0915'],
  AIRTEL: ['0802', '0808', '0708', '0812', '0701', '0902', '0901', '0904', '0907', '0912', '0911'],
  '9MOBILE': ['0809', '0818', '0817', '0909', '0908'],
};

export function detectNetwork(phone: string): MobileNetwork | null {
  const local = phoneDigits(phone);
  if (local.length < 4) return null;
  const prefix = local.slice(0, 4);

  for (const [network, prefixes] of Object.entries(NETWORK_PREFIXES)) {
    if (prefixes.includes(prefix)) return network as MobileNetwork;
  }
  return null;
}

export function formatPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}
