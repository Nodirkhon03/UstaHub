import { NotificationType, OfferStatus, Prisma } from '@prisma/client';

import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/http.js';
import { createNotification } from '../notifications/notifications.service.js';

const chatMessageInclude = {
  sender: {
    select: {
      id: true,
      name: true,
      profilePhoto: true,
    },
  },
  receiver: {
    select: {
      id: true,
      name: true,
      profilePhoto: true,
    },
  },
} satisfies Prisma.ChatMessageInclude;

export async function getAcceptedChatContext(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      title: true,
      customerId: true,
      offers: {
        where: { status: OfferStatus.ACCEPTED },
        select: {
          providerId: true,
        },
        take: 1,
      },
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  const acceptedOffer = job.offers[0];

  if (!acceptedOffer) {
    throw new AppError('Chat is available only after an offer is accepted', 409);
  }

  return {
    jobId: job.id,
    jobTitle: job.title,
    customerId: job.customerId,
    providerId: acceptedOffer.providerId,
  };
}

export async function ensureChatAccess(jobId: string, userId: string) {
  const context = await getAcceptedChatContext(jobId);

  if (userId !== context.customerId && userId !== context.providerId) {
    throw new AppError('Forbidden', 403);
  }

  return context;
}

export async function listChatsForUser(userId: string) {
  const acceptedJobs = await prisma.job.findMany({
    where: {
      offers: {
        some: {
          status: OfferStatus.ACCEPTED,
          OR: [{ providerId: userId }, { job: { customerId: userId } }],
        },
      },
      OR: [
        { customerId: userId },
        {
          offers: {
            some: {
              status: OfferStatus.ACCEPTED,
              providerId: userId,
            },
          },
        },
      ],
    },
    select: {
      id: true,
      title: true,
      chatMessages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: {
          id: true,
          message: true,
          imageUrl: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return acceptedJobs
    .map((job) => ({
    id: job.chatMessages[0]?.id ?? job.id,
    jobId: job.id,
    jobTitle: job.title,
    latestMessage: job.chatMessages[0]?.message ?? (job.chatMessages[0]?.imageUrl ? 'Image attachment' : 'Chat started'),
    updatedAt: job.chatMessages[0]?.createdAt ?? new Date(0),
    }))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function listMessagesForJob(jobId: string, userId: string) {
  await ensureChatAccess(jobId, userId);

  return prisma.chatMessage.findMany({
    where: { jobId },
    include: chatMessageInclude,
    orderBy: { createdAt: 'asc' },
  });
}

export async function sendChatMessage(input: {
  jobId: string;
  senderId: string;
  receiverId: string;
  message: string;
  imageUrl?: string;
}) {
  const context = await ensureChatAccess(input.jobId, input.senderId);

  const validReceiver =
    (input.senderId === context.customerId && input.receiverId === context.providerId) ||
    (input.senderId === context.providerId && input.receiverId === context.customerId);

  if (!validReceiver) {
    throw new AppError('Receiver must be the other participant in this chat', 400);
  }

  if (!input.message.trim() && !input.imageUrl) {
    throw new AppError('Message text or image is required', 400);
  }

  const createdMessage = await prisma.chatMessage.create({
    data: {
      jobId: input.jobId,
      senderId: input.senderId,
      receiverId: input.receiverId,
      message: input.message.trim(),
      imageUrl: input.imageUrl,
    },
    include: chatMessageInclude,
  });

  await createNotification({
    userId: input.receiverId,
    type: NotificationType.NEW_MESSAGE,
    message: `You received a new message in job chat "${context.jobTitle}".`,
  });

  return createdMessage;
}
