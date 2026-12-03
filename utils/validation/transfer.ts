import { z } from 'zod';

export const accountNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, { message: 'A Nigerian account number is 10 digits.' });

export const narrationSchema = z
  .string()
  .trim()
  .max(100, { message: 'Keep the note under 100 characters.' })
  .optional();
