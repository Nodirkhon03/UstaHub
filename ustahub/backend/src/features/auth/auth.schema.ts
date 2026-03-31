import { UserRole } from '@prisma/client';
import { z } from 'zod';

const phoneRegex = /^\+?[1-9]\d{7,14}$/;

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(phoneRegex, 'Phone must be a valid international number'),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
  role: z
    .enum([
      UserRole.CUSTOMER,
      UserRole.PROVIDER,
      UserRole.ADMIN,
      'customer',
      'provider',
      'admin',
    ])
    .optional()
    .transform((value) => {
      if (!value) {
        return UserRole.CUSTOMER;
      }

      const normalized = value.toUpperCase();
      return UserRole[normalized as keyof typeof UserRole];
    }),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});

