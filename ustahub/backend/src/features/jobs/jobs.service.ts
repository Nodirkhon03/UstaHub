import { JobStatus, NotificationType, OfferStatus, Prisma } from '@prisma/client';

import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/http.js';
import { createNotification } from '../notifications/notifications.service.js';
import {
  getRecommendedJobsForProvider,
  getRecommendedProvidersForJob,
  notifyRecommendedProvidersForJob,
} from '../provider/provider.service.js';

const jobInclude = {
  category: true,
  customer: {
    select: {
      id: true,
      name: true,
      phone: true,
      district: true,
      profilePhoto: true,
    },
  },
} satisfies Prisma.JobInclude;

const jobDetailsInclude = {
  ...jobInclude,
  reviews: {
    select: {
      id: true,
      customerId: true,
      providerId: true,
      rating: true,
      comment: true,
      createdAt: true,
      customer: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  },
} satisfies Prisma.JobInclude;

export async function createJob(input: {
  customerId: string;
  title: string;
  description: string;
  categoryId: string;
  budget: number;
  district: string;
  preferredDate?: string;
  photos: string[];
}) {
  const category = await prisma.category.findUnique({
    where: { id: input.categoryId },
  });

  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const createdJob = await prisma.job.create({
    data: {
      customerId: input.customerId,
      title: input.title,
      description: input.description,
      categoryId: input.categoryId,
      budget: new Prisma.Decimal(input.budget),
      district: input.district,
      preferredDate: input.preferredDate ? new Date(input.preferredDate) : null,
      photos: input.photos,
    },
    include: jobInclude,
  });

  await notifyRecommendedProvidersForJob(createdJob.id, {
    triggeredByCustomerId: input.customerId,
    limit: 5,
  });

  return createdJob;
}

export async function listJobs(filters: {
  search?: string;
  category?: string;
  district?: string;
  status?: string;
  budgetMin?: number;
  budgetMax?: number;
  page: number;
  pageSize: number;
}) {
  const andClauses: Prisma.JobWhereInput[] = [];

  if (filters.search) {
    andClauses.push({
      OR: [
        {
          title: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: filters.search,
            mode: 'insensitive',
          },
        },
      ],
    });
  }

  if (filters.category) {
    andClauses.push({
      OR: [
        { categoryId: filters.category },
        {
          category: {
            name: {
              equals: filters.category,
              mode: 'insensitive',
            },
          },
        },
      ],
    });
  }

  if (filters.district) {
    andClauses.push({
      district: {
        contains: filters.district,
        mode: 'insensitive',
      },
    });
  }

  if (filters.status) {
    andClauses.push({ status: filters.status as never });
  }

  if (filters.budgetMin !== undefined || filters.budgetMax !== undefined) {
    andClauses.push({
      budget: {
        ...(filters.budgetMin !== undefined ? { gte: new Prisma.Decimal(filters.budgetMin) } : {}),
        ...(filters.budgetMax !== undefined ? { lte: new Prisma.Decimal(filters.budgetMax) } : {}),
      },
    });
  }

  const where: Prisma.JobWhereInput = andClauses.length ? { AND: andClauses } : {};

  const skip = (filters.page - 1) * filters.pageSize;
  const [items, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: jobInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take: filters.pageSize,
    }),
    prisma.job.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.ceil(total / filters.pageSize),
    },
  };
}

export async function getJobById(id: string) {
  const job = await prisma.job.findUnique({
    where: { id },
    include: jobDetailsInclude,
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  return job;
}

export async function listRecommendedProviders(jobId: string, customerId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      customerId: true,
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  if (job.customerId !== customerId) {
    throw new AppError('Forbidden', 403);
  }

  return getRecommendedProvidersForJob(jobId, 5);
}

export async function notifyRecommendedProviders(jobId: string, customerId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      customerId: true,
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  if (job.customerId !== customerId) {
    throw new AppError('Forbidden', 403);
  }

  return notifyRecommendedProvidersForJob(jobId, {
    triggeredByCustomerId: customerId,
    limit: 5,
  });
}

export async function listRecommendedJobsForProvider(providerId: string, page: number, pageSize: number) {
  const allRecommendedJobs = await getRecommendedJobsForProvider(providerId, 50);
  const skip = (page - 1) * pageSize;
  const items = allRecommendedJobs.slice(skip, skip + pageSize);
  const total = allRecommendedJobs.length;

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function listMyJobs(customerId: string, page: number, pageSize: number, status?: string) {
  const where: Prisma.JobWhereInput = {
    customerId,
    ...(status ? { status: status as never } : {}),
  };
  const skip = (page - 1) * pageSize;
  const [items, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: jobInclude,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
    }),
    prisma.job.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function completeJob(jobId: string, customerId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      title: true,
      customerId: true,
      status: true,
      offers: {
        where: {
          status: OfferStatus.ACCEPTED,
        },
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

  if (job.customerId !== customerId) {
    throw new AppError('Only the job owner can complete this job', 403);
  }

  if (job.status !== JobStatus.OFFER_ACCEPTED && job.status !== JobStatus.IN_PROGRESS) {
    throw new AppError('Only accepted or in-progress jobs can be completed', 409);
  }

  const acceptedOffer = job.offers[0];

  if (!acceptedOffer) {
    throw new AppError('No accepted provider found for this job', 409);
  }

  return prisma.$transaction(async (tx) => {
    const updatedJob = await tx.job.update({
      where: { id: jobId },
      data: {
        status: JobStatus.COMPLETED,
      },
      include: jobDetailsInclude,
    });

    const completedJobs = await tx.offer.count({
      where: {
        providerId: acceptedOffer.providerId,
        status: OfferStatus.ACCEPTED,
        job: {
          status: JobStatus.COMPLETED,
        },
      },
    });

    await tx.providerProfile.upsert({
      where: { providerId: acceptedOffer.providerId },
      update: {
        completedJobs,
      },
      create: {
        providerId: acceptedOffer.providerId,
        displayName: 'UstaHub Provider',
        experienceYears: 0,
        portfolioImages: [],
        rating: new Prisma.Decimal(0),
        reviewCount: 0,
        completedJobs,
      },
    });

    await createNotification({
      userId: acceptedOffer.providerId,
      type: NotificationType.JOB_UPDATED,
      message: `The job "${job.title}" was marked as completed.`,
      db: tx,
    });

    return updatedJob;
  });
}
