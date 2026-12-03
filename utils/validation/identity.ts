import { z } from 'zod';

export const bvnSchema = z
  .string()
  .trim()
  .regex(/^\d{11}$/, { message: 'A BVN is exactly 11 digits.' });

export const ninSchema = z
  .string()
  .trim()
  .regex(/^\d{11}$/, { message: 'A NIN is exactly 11 digits.' });

export const profileDetailsSchema = z.object({
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use the date picker.' })
    .optional()
    .or(z.literal('')),
  address: z
    .string()
    .trim()
    .max(500, { message: 'Keep the address under 500 characters.' })
    .optional()
    .or(z.literal('')),
});
