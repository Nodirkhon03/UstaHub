import { z } from 'zod';

export const markNotificationsReadSchema = z.object({
  notificationIds: z.array(z.string().uuid()).min(1).optional(),
});

