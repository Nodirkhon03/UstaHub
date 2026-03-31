import { Prisma } from '@prisma/client';

import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/http.js';

const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  suspendedAt: true,
  profilePhoto: true,
  bio: true,
  district: true,
  providerProfile: {
    select: {
      displayName: true,
      experienceYears: true,
      rating: true,
      reviewCount: true,
      completedJobs: true,
    },
  },
} satisfies Prisma.UserSelect;

const adminJobInclude = {
  category: true,
  customer: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
  offers: {
    select: {
      id: true,
      providerId: true,
      status: true,
      price: true,
      createdAt: true,
    },
  },
  reviews: {
    select: {
      id: true,
      providerId: true,
      customerId: true,
      rating: true,
      createdAt: true,
    },
  },
} satisfies Prisma.JobInclude;

export async function listAdminUsers() {
  return prisma.user.findMany({
    select: adminUserSelect,
    orderBy: { createdAt: 'desc' },
  });
}

export async function listAdminJobs() {
  return prisma.job.findMany({
    include: adminJobInclude,
    orderBy: { createdAt: 'desc' },
  });
}

export async function deleteAdminJob(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: { id: true },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  await prisma.job.delete({
    where: { id: jobId },
  });

  return { success: true };
}

export async function deleteAdminReview(reviewId: string) {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: {
      id: true,
      providerId: true,
    },
  });

  if (!review) {
    throw new AppError('Review not found', 404);
  }

  await prisma.$transaction(async (tx) => {
    await tx.review.delete({
      where: { id: reviewId },
    });

    const aggregate = await tx.review.aggregate({
      where: { providerId: review.providerId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await tx.providerProfile.updateMany({
      where: { providerId: review.providerId },
      data: {
        rating: new Prisma.Decimal(aggregate._avg.rating ?? 0).toDecimalPlaces(2),
        reviewCount: aggregate._count.id,
      },
    });
  });

  return { success: true };
}

export async function suspendAdminUser(targetUserId: string, adminUserId: string) {
  if (targetUserId === adminUserId) {
    throw new AppError('Admin users cannot suspend themselves', 409);
  }

  const user = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      role: true,
      suspendedAt: true,
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (user.role === 'ADMIN') {
    throw new AppError('Admin users cannot be suspended through this endpoint', 403);
  }

  return prisma.user.update({
    where: { id: targetUserId },
    select: adminUserSelect,
    data: {
      suspendedAt: user.suspendedAt ?? new Date(),
    },
  });
}
