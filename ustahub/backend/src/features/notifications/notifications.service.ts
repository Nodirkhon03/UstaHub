import { NotificationType, Prisma } from '@prisma/client';

import { prisma } from '../../config/prisma.js';

type NotificationDbClient = Prisma.TransactionClient | typeof prisma;

export async function listNotificationsForUser(userId: string) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function markNotificationsRead(userId: string, notificationIds?: string[]) {
  await prisma.notification.updateMany({
    where: {
      userId,
      ...(notificationIds?.length ? { id: { in: notificationIds } } : {}),
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });

  return listNotificationsForUser(userId);
}

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  message: string;
  db?: NotificationDbClient;
}) {
  const db = input.db ?? prisma;

  return db.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      message: input.message,
    },
  });
}
