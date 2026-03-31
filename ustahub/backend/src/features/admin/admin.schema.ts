import { z } from 'zod';

export const adminUserIdSchema = z.object({
  id: z.string().uuid(),
});

export const adminJobIdSchema = z.object({
  id: z.string().uuid(),
});

export const adminReviewIdSchema = z.object({
  id: z.string().uuid(),
});
