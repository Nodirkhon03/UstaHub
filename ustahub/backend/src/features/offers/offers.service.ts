import { JobStatus, NotificationType, OfferStatus, Prisma } from '@prisma/client';

import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/http.js';
import { createNotification } from '../notifications/notifications.service.js';

const offerInclude = {
  provider: {
    select: {
      id: true,
      name: true,
      phone: true,
      district: true,
      profilePhoto: true,
    },
  },
  job: {
    select: {
      id: true,
      title: true,
      customerId: true,
      status: true,
    },
  },
} satisfies Prisma.OfferInclude;

export async function listOffersForJob(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { id: true, customerId: true },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  return prisma.offer.findMany({
    where: { jobId },
    include: offerInclude,
    orderBy: { createdAt: 'desc' },
  });
}

export async function createOffer(input: {
  jobId: string;
  providerId: string;
  price: number;
  message: string;
}) {
  const job = await prisma.job.findUnique({
    where: { id: input.jobId },
    select: {
      id: true,
      customerId: true,
      status: true,
      title: true,
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  if (job.status !== JobStatus.OPEN) {
    throw new AppError('Offers can only be sent to open jobs', 409);
  }

  if (job.customerId === input.providerId) {
    throw new AppError('You cannot send an offer to your own job', 403);
  }

  const existingOffer = await prisma.offer.findUnique({
    where: {
      jobId_providerId: {
        jobId: input.jobId,
        providerId: input.providerId,
      },
    },
  });

  if (existingOffer) {
    throw new AppError('You already sent an offer for this job', 409);
  }

  return prisma.offer.create({
    data: {
      jobId: input.jobId,
      providerId: input.providerId,
      price: new Prisma.Decimal(input.price),
      message: input.message,
    },
    include: offerInclude,
  });
}

export async function createOfferWithNotifications(input: {
  jobId: string;
  providerId: string;
  price: number;
  message: string;
}) {
  const createdOffer = await createOffer(input);

  await createNotification({
    userId: createdOffer.job.customerId,
    type: NotificationType.OFFER_RECEIVED,
    message: `You received a new offer for "${createdOffer.job.title}".`,
  });

  return createdOffer;
}

export async function acceptOffer(offerId: string, customerId: string) {
  const offer = await prisma.offer.findUnique({
    where: { id: offerId },
    include: offerInclude,
  });

  if (!offer) {
    throw new AppError('Offer not found', 404);
  }

  if (offer.job.customerId !== customerId) {
    throw new AppError('Forbidden', 403);
  }

  if (offer.job.status !== JobStatus.OPEN && offer.job.status !== JobStatus.OFFER_ACCEPTED) {
    throw new AppError('This job can no longer accept offers', 409);
  }

  const acceptedOffer = await prisma.$transaction(async (tx) => {
    const updatedOffer = await tx.offer.update({
      where: { id: offerId },
      data: { status: OfferStatus.ACCEPTED },
      include: offerInclude,
    });

    await tx.offer.updateMany({
      where: {
        jobId: offer.jobId,
        id: { not: offerId },
      },
      data: { status: OfferStatus.REJECTED },
    });

    await tx.job.update({
      where: { id: offer.jobId },
      data: { status: JobStatus.OFFER_ACCEPTED },
    });

    await createNotification({
      userId: offer.providerId,
      type: NotificationType.OFFER_ACCEPTED,
      message: `Your offer for "${offer.job.title}" was accepted.`,
      db: tx,
    });

    return updatedOffer;
  });

  return acceptedOffer;
}
