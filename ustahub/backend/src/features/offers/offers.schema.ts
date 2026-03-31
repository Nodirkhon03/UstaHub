import { z } from 'zod';

export const createOfferSchema = z.object({
  jobId: z.string().uuid(),
  price: z.coerce.number().positive(),
  message: z.string().trim().min(3).max(2000),
});

export const offerIdSchema = z.object({
  id: z.string().uuid(),
});

