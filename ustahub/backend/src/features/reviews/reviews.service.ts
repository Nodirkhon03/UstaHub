import { JobStatus, NotificationType, OfferStatus, Prisma } from '@prisma/client';

import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/http.js';
import { createNotification } from '../notifications/notifications.service.js';

export async function createReview(input: {
  jobId: string;
  customerId: string;
  rating: number;
  comment?: string;
}) {
  const job = await prisma.job.findUnique({
    where: { id: input.jobId },
    select: {
      id: true,
      title: true,
      customerId: true,
      status: true,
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

  if (job.customerId !== input.customerId) {
    throw new AppError('Only the job owner can submit a review', 403);
  }

  if (job.status !== JobStatus.COMPLETED) {
    throw new AppError('Reviews can only be submitted after the job is completed', 409);
  }

  const acceptedOffer = job.offers[0];

  if (!acceptedOffer) {
    throw new AppError('No accepted provider found for this job', 409);
  }

  const existingReview = await prisma.review.findFirst({
    where: {
      jobId: input.jobId,
      customerId: input.customerId,
    },
  });

  if (existingReview) {
    throw new AppError('Only one review can be submitted per job', 409);
  }

  const review = await prisma.review.create({
    data: {
      jobId: input.jobId,
      customerId: input.customerId,
      providerId: acceptedOffer.providerId,
      rating: input.rating,
      comment: input.comment,
    },
  });

  const aggregate = await prisma.review.aggregate({
    where: { providerId: acceptedOffer.providerId },
    _avg: { rating: true },
    _count: { id: true },
  });

  const completedJobs = await prisma.offer.count({
    where: {
      providerId: acceptedOffer.providerId,
      status: OfferStatus.ACCEPTED,
      job: {
        status: JobStatus.COMPLETED,
      },
    },
  });

  await prisma.providerProfile.upsert({
    where: { providerId: acceptedOffer.providerId },
    update: {
      rating: new Prisma.Decimal(aggregate._avg.rating ?? 0).toDecimalPlaces(2),
      reviewCount: aggregate._count.id,
    },
    create: {
      providerId: acceptedOffer.providerId,
      displayName: 'UstaHub Provider',
      experienceYears: 0,
      portfolioImages: [],
      rating: new Prisma.Decimal(aggregate._avg.rating ?? 0).toDecimalPlaces(2),
      reviewCount: aggregate._count.id,
      completedJobs,
    },
  });

  await createNotification({
    userId: acceptedOffer.providerId,
    type: NotificationType.REVIEW_RECEIVED,
    message: `You received a new review for "${job.title}".`,
  });

  return review;
}
