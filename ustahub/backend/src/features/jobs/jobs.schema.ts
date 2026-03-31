import { JobStatus } from '@prisma/client';
import { z } from 'zod';

export const createJobSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(5000),
  categoryId: z.string().trim().uuid(),
  budget: z.coerce.number().positive(),
  district: z.string().trim().min(2).max(120),
  preferredDate: z
    .string()
    .datetime()
    .optional()
    .or(z.literal('').transform(() => undefined)),
  photos: z.array(z.string().url()).max(10).default([]),
});

export const listJobsSchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  district: z.string().trim().optional(),
  status: z.nativeEnum(JobStatus).optional(),
  budgetMin: z.coerce.number().nonnegative().optional(),
  budgetMax: z.coerce.number().nonnegative().optional(),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(50).default(10),
});

export const jobIdSchema = z.object({
  id: z.string().uuid(),
});

export const completeJobSchema = z.object({
  id: z.string().uuid(),
});
