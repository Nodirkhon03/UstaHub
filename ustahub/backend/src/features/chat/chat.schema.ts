import { z } from 'zod';

export const chatJobIdSchema = z.object({
  jobId: z.string().uuid(),
});

export const socketSendMessageSchema = z.object({
  jobId: z.string().uuid(),
  receiverId: z.string().uuid(),
  message: z.string().max(5000).default(''),
  imageUrl: z.string().url().optional(),
});

