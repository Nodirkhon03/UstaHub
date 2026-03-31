import { z } from 'zod';

export const createReviewSchema = z.object({
  jobId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(1).max(2000).optional(),
});

