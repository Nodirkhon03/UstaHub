import { JobStatus, NotificationType, OfferStatus, Prisma, UserRole } from '@prisma/client';

import { prisma } from '../../config/prisma.js';
import { createNotification } from '../notifications/notifications.service.js';

const recommendedJobInclude = {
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
  _count: {
    select: {
      offers: true,
    },
  },
} satisfies Prisma.JobInclude;

const providerOfferInclude = {
  job: {
    include: recommendedJobInclude,
  },
} satisfies Prisma.OfferInclude;

const providerRecommendationInclude = {
  providerProfile: {
    select: {
      displayName: true,
      experienceYears: true,
      rating: true,
      reviewCount: true,
      completedJobs: true,
      categories: {
        select: {
          categoryId: true,
          category: {
            select: {
              id: true,
              name: true,
              icon: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.UserInclude;

type RecommendedJob = Prisma.JobGetPayload<{
  include: typeof recommendedJobInclude;
}> & {
  matchScore: number;
  matchExplanation: string;
};

type RecommendedProvider = Prisma.UserGetPayload<{
  include: typeof providerRecommendationInclude;
}> & {
  matchScore: number;
  matchExplanation: string;
  responseTimeLabel: string;
  averageResponseHours: number | null;
};

type ProviderRecommendationProfile = {
  id: string;
  district: string;
  rating: number;
  experienceYears: number;
  categoryIds: string[];
  averageResponseHours: number | null;
};

type ProviderHistory = {
  averageResponseHours: number | null;
  averageCompletedBudget: number | null;
  completedJobsCount: number;
  sameCategoryCompletedJobs: number;
  sameDistrictCompletedJobs: number;
  keywords: string[];
};

type JobKeywordContext = {
  keywords: string[];
  categoryName: string;
  district: string;
};

const categoryKeywordMap: Record<string, string[]> = {
  plumbing: ['pipe', 'leak', 'water', 'sink', 'toilet', 'tap', 'drain', 'boiler'],
  electrical: ['electric', 'wiring', 'socket', 'light', 'switch', 'cable', 'power'],
  'ac repair': ['ac', 'air', 'conditioning', 'cooling', 'freon', 'compressor', 'vent'],
  painting: ['paint', 'wall', 'ceiling', 'interior', 'exterior', 'primer'],
  'furniture assembly': ['furniture', 'wardrobe', 'shelf', 'table', 'bed', 'assembly'],
  cleaning: ['clean', 'cleaning', 'wash', 'deep', 'dust', 'sofa', 'carpet'],
  moving: ['move', 'moving', 'transport', 'delivery', 'lift', 'truck', 'boxes'],
  handyman: ['repair', 'install', 'fix', 'mount', 'drill', 'general'],
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function normalizeDistrict(district: string | null | undefined) {
  return district?.trim().toLowerCase() ?? '';
}

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9а-яёўқғҳ\s]/giu, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3);
}

function unique<T>(values: T[]) {
  return Array.from(new Set(values));
}

function calculateResponseSpeedScore(averageResponseHours: number | null) {
  if (averageResponseHours === null) {
    return 5;
  }

  if (averageResponseHours <= 1) {
    return 10;
  }

  if (averageResponseHours <= 6) {
    return 8;
  }

  if (averageResponseHours <= 24) {
    return 6;
  }

  if (averageResponseHours <= 72) {
    return 3;
  }

  return 1;
}

function getResponseTimeLabel(averageResponseHours: number | null) {
  if (averageResponseHours === null) {
    return 'New provider';
  }

  if (averageResponseHours <= 1) {
    return 'Usually replies in under 1 hour';
  }

  if (averageResponseHours <= 6) {
    return 'Usually replies within a few hours';
  }

  if (averageResponseHours <= 24) {
    return 'Usually replies the same day';
  }

  return 'Usually replies in 1-3 days';
}

function buildJobKeywordContext(job: {
  title: string;
  description: string;
  category?: { name?: string | null } | null;
  district: string;
}) {
  const categoryName = job.category?.name?.trim() ?? '';
  const categoryKeywords = categoryKeywordMap[categoryName.toLowerCase()] ?? [];
  const keywords = unique([...tokenize(job.title), ...tokenize(job.description), ...categoryKeywords]).slice(0, 12);

  return {
    keywords,
    categoryName,
    district: job.district,
  } satisfies JobKeywordContext;
}

function getKeywordOverlapScore(jobKeywords: string[], providerKeywords: string[]) {
  if (!jobKeywords.length || !providerKeywords.length) {
    return 0;
  }

  const providerSet = new Set(providerKeywords);
  const overlap = jobKeywords.filter((keyword) => providerSet.has(keyword)).length;

  return clamp((overlap / Math.max(jobKeywords.length, 1)) * 15, 0, 15);
}

function getBudgetFitScore(jobBudget: number, providerAverageBudget: number | null) {
  if (providerAverageBudget === null || jobBudget <= 0) {
    return 5;
  }

  const difference = Math.abs(providerAverageBudget - jobBudget);
  const ratio = difference / jobBudget;

  if (ratio <= 0.1) {
    return 10;
  }

  if (ratio <= 0.25) {
    return 8;
  }

  if (ratio <= 0.5) {
    return 5;
  }

  return 2;
}

function buildJobRecommendationExplanation(job: {
  category?: { name?: string | null } | null;
  district: string;
}, provider: ProviderRecommendationProfile) {
  const reasons: string[] = [];
  const categoryName = job.category?.name?.trim();

  if (categoryName && provider.categoryIds.length) {
    reasons.push(`you specialize in ${categoryName}`);
  }

  if (provider.district && provider.district === normalizeDistrict(job.district)) {
    reasons.push(`you are near ${job.district}`);
  }

  if (provider.experienceYears > 0) {
    reasons.push(`you bring ${provider.experienceYears}+ years of experience`);
  }

  if (provider.rating >= 4) {
    reasons.push(`your rating is ${provider.rating.toFixed(1)}`);
  }

  return reasons.length ? `Recommended because ${reasons.slice(0, 3).join(' and ')}.` : 'Recommended based on your provider profile and nearby demand.';
}

function buildProviderRecommendationExplanation(input: {
  job: JobKeywordContext;
  providerName: string;
  exactDistrictMatch: boolean;
  rating: number;
  completedJobs: number;
  sameCategoryCompletedJobs: number;
  keywordOverlap: number;
}) {
  const reasons: string[] = [];

  if (input.job.categoryName) {
    reasons.push(`specializes in ${input.job.categoryName}`);
  }

  if (input.exactDistrictMatch) {
    reasons.push(`is near ${input.job.district}`);
  }

  if (input.sameCategoryCompletedJobs > 0) {
    reasons.push(`has already completed similar jobs`);
  } else if (input.completedJobs > 0) {
    reasons.push(`has ${input.completedJobs} completed jobs`);
  }

  if (input.rating >= 4) {
    reasons.push(`has a ${input.rating.toFixed(1)} rating`);
  }

  if (input.keywordOverlap > 0) {
    reasons.push(`matches the job details closely`);
  }

  return reasons.length
    ? `Recommended because ${input.providerName} ${reasons.slice(0, 3).join(' and ')}.`
    : `Recommended because ${input.providerName} fits this job based on category, location, and past work.`;
}

function mapJobWithMeta(
  job: Prisma.JobGetPayload<{ include: typeof recommendedJobInclude }>,
  extra?: { matchScore?: number; matchExplanation?: string },
) {
  return {
    ...job,
    offersCount: job._count.offers,
    ...(extra?.matchScore !== undefined ? { matchScore: extra.matchScore } : {}),
    ...(extra?.matchExplanation ? { matchExplanation: extra.matchExplanation } : {}),
  };
}

async function getProviderAverageResponseHours(providerId: string) {
  const historicalOffers = await prisma.offer.findMany({
    where: { providerId },
    select: {
      createdAt: true,
      job: {
        select: {
          createdAt: true,
        },
      },
    },
    take: 50,
    orderBy: { createdAt: 'desc' },
  });

  if (!historicalOffers.length) {
    return null;
  }

  return (
    historicalOffers.reduce((sum, offer) => {
      const diffMs = new Date(offer.createdAt).getTime() - new Date(offer.job.createdAt).getTime();
      return sum + diffMs / (1000 * 60 * 60);
    }, 0) / historicalOffers.length
  );
}

async function getProviderHistoryMap(providerIds: string[]) {
  if (!providerIds.length) {
    return new Map<string, ProviderHistory>();
  }

  const completedOffers = await prisma.offer.findMany({
    where: {
      providerId: { in: providerIds },
      status: OfferStatus.ACCEPTED,
      job: {
        status: JobStatus.COMPLETED,
      },
    },
    select: {
      providerId: true,
      price: true,
      job: {
        select: {
          categoryId: true,
          district: true,
          title: true,
          description: true,
        },
      },
    },
  });

  const historicalOffers = await prisma.offer.findMany({
    where: {
      providerId: { in: providerIds },
    },
    select: {
      providerId: true,
      createdAt: true,
      job: {
        select: {
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 500,
  });

  const historyMap = new Map<string, ProviderHistory>();

  providerIds.forEach((providerId) => {
    historyMap.set(providerId, {
      averageResponseHours: null,
      averageCompletedBudget: null,
      completedJobsCount: 0,
      sameCategoryCompletedJobs: 0,
      sameDistrictCompletedJobs: 0,
      keywords: [],
    });
  });

  const responseByProvider = new Map<string, number[]>();

  historicalOffers.forEach((offer) => {
    const diffMs = new Date(offer.createdAt).getTime() - new Date(offer.job.createdAt).getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    const values = responseByProvider.get(offer.providerId) ?? [];
    values.push(diffHours);
    responseByProvider.set(offer.providerId, values);
  });

  responseByProvider.forEach((values, providerId) => {
    const current = historyMap.get(providerId);

    if (current) {
      current.averageResponseHours = values.reduce((sum, value) => sum + value, 0) / values.length;
    }
  });

  completedOffers.forEach((offer) => {
    const current = historyMap.get(offer.providerId);

    if (!current) {
      return;
    }

    current.completedJobsCount += 1;
    current.averageCompletedBudget =
      current.averageCompletedBudget === null
        ? Number(offer.price)
        : (current.averageCompletedBudget * (current.completedJobsCount - 1) + Number(offer.price)) / current.completedJobsCount;
    current.keywords = unique([...current.keywords, ...tokenize(offer.job.title), ...tokenize(offer.job.description)]).slice(0, 20);
  });

  return historyMap;
}

export function calculateMatchScore(
  job: {
    categoryId: string;
    district: string;
  },
  provider: ProviderRecommendationProfile,
) {
  const categoryScore = provider.categoryIds.includes(job.categoryId) ? 35 : 0;
  const districtScore = provider.district && provider.district === normalizeDistrict(job.district) ? 20 : 0;
  const ratingScore = clamp((provider.rating / 5) * 20, 0, 20);
  const experienceScore = clamp((provider.experienceYears / 10) * 15, 0, 15);
  const responseSpeedScore = calculateResponseSpeedScore(provider.averageResponseHours);

  return Math.round(categoryScore + districtScore + ratingScore + experienceScore + responseSpeedScore);
}

export async function getRecommendedJobsForProvider(providerId: string, limit = 10) {
  const [provider, averageResponseHours] = await Promise.all([
    prisma.user.findUnique({
      where: { id: providerId },
      select: {
        id: true,
        district: true,
        providerProfile: {
          select: {
            experienceYears: true,
            rating: true,
            categories: {
              select: {
                categoryId: true,
              },
            },
          },
        },
      },
    }),
    getProviderAverageResponseHours(providerId),
  ]);

  const providerProfile: ProviderRecommendationProfile = {
    id: providerId,
    district: normalizeDistrict(provider?.district),
    rating: Number(provider?.providerProfile?.rating ?? 0),
    experienceYears: provider?.providerProfile?.experienceYears ?? 0,
    categoryIds: provider?.providerProfile?.categories.map((item) => item.categoryId) ?? [],
    averageResponseHours,
  };

  const openJobs = await prisma.job.findMany({
    where: {
      status: JobStatus.OPEN,
      offers: {
        none: {
          providerId,
        },
      },
    },
    include: recommendedJobInclude,
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const rankedJobs: RecommendedJob[] = openJobs.map((job) => {
    const matchScore = calculateMatchScore(
      {
        categoryId: job.categoryId,
        district: job.district,
      },
      providerProfile,
    );

    return {
      ...job,
      matchScore,
      matchExplanation: buildJobRecommendationExplanation(job, providerProfile),
    };
  });

  rankedJobs.sort((left, right) => {
    if (right.matchScore !== left.matchScore) {
      return right.matchScore - left.matchScore;
    }

    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });

  return rankedJobs.slice(0, limit).map((job) =>
    mapJobWithMeta(job, {
      matchScore: job.matchScore,
      matchExplanation: job.matchExplanation,
    }),
  );
}

export async function getRecommendedProvidersForJob(jobId: string, limit = 5) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      category: true,
      offers: {
        select: {
          providerId: true,
        },
      },
    },
  });

  if (!job) {
    return [];
  }

  const alreadyOfferedProviderIds = job.offers.map((offer) => offer.providerId);
  const jobKeywordContext = buildJobKeywordContext(job);

  const providers = await prisma.user.findMany({
    where: {
      role: UserRole.PROVIDER,
      suspendedAt: null,
      id: {
        notIn: alreadyOfferedProviderIds,
      },
      providerProfile: {
        is: {
          categories: {
            some: {
              categoryId: job.categoryId,
            },
          },
        },
      },
    },
    include: providerRecommendationInclude,
    take: 50,
  });

  const providerIds = providers.map((provider) => provider.id);
  const historyMap = await getProviderHistoryMap(providerIds);

  const recommendations: RecommendedProvider[] = providers.map((provider) => {
    const history = historyMap.get(provider.id) ?? {
      averageResponseHours: null,
      averageCompletedBudget: null,
      completedJobsCount: 0,
      sameCategoryCompletedJobs: 0,
      sameDistrictCompletedJobs: 0,
      keywords: [],
    };

    const sameCategoryCompletedJobs = history.completedJobsCount;
    const providerDistrict = normalizeDistrict(provider.district);
    const exactDistrictMatch = providerDistrict !== '' && providerDistrict === normalizeDistrict(job.district);
    const keywordOverlap = getKeywordOverlapScore(jobKeywordContext.keywords, history.keywords);
    const categoryScore = provider.providerProfile ? 30 : 0;
    const distanceScore = exactDistrictMatch ? 20 : 8;
    const ratingScore = clamp((Number(provider.providerProfile?.rating ?? 0) / 5) * 15, 0, 15);
    const pastJobsScore = clamp(Math.min(sameCategoryCompletedJobs, 5) * 3, 0, 15);
    const budgetScore = getBudgetFitScore(Number(job.budget), history.averageCompletedBudget);
    const matchScore = Math.round(categoryScore + distanceScore + ratingScore + pastJobsScore + keywordOverlap + budgetScore);
    const providerName = provider.providerProfile?.displayName?.trim() || provider.name;

    return {
      ...provider,
      matchScore,
      matchExplanation: buildProviderRecommendationExplanation({
        job: jobKeywordContext,
        providerName,
        exactDistrictMatch,
        rating: Number(provider.providerProfile?.rating ?? 0),
        completedJobs: provider.providerProfile?.completedJobs ?? 0,
        sameCategoryCompletedJobs,
        keywordOverlap,
      }),
      responseTimeLabel: getResponseTimeLabel(history.averageResponseHours),
      averageResponseHours: history.averageResponseHours,
    };
  });

  recommendations.sort((left, right) => {
    if (right.matchScore !== left.matchScore) {
      return right.matchScore - left.matchScore;
    }

    return Number(right.providerProfile?.rating ?? 0) - Number(left.providerProfile?.rating ?? 0);
  });

  return recommendations.slice(0, limit).map((provider) => ({
    id: provider.id,
    name: provider.providerProfile?.displayName?.trim() || provider.name,
    phone: provider.phone,
    district: provider.district,
    profilePhoto: provider.profilePhoto,
    matchScore: provider.matchScore,
    matchExplanation: provider.matchExplanation,
    isVerified: Boolean(provider.providerProfile),
    rating: Number(provider.providerProfile?.rating ?? 0),
    reviewCount: provider.providerProfile?.reviewCount ?? 0,
    completedJobs: provider.providerProfile?.completedJobs ?? 0,
    responseTimeLabel: provider.responseTimeLabel,
    categories: provider.providerProfile?.categories.map((item) => item.category) ?? [],
  }));
}

export async function notifyRecommendedProvidersForJob(jobId: string, options?: { triggeredByCustomerId?: string; limit?: number }) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      title: true,
      district: true,
      customerId: true,
      category: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!job) {
    return { notifiedCount: 0, providers: [] };
  }

  if (options?.triggeredByCustomerId && job.customerId !== options.triggeredByCustomerId) {
    return { notifiedCount: 0, providers: [] };
  }

  const providers = await getRecommendedProvidersForJob(jobId, options?.limit ?? 5);

  await Promise.all(
    providers.map((provider) =>
      createNotification({
        userId: provider.id,
        type: NotificationType.SYSTEM,
        message: `New ${job.category?.name ?? 'service'} job in ${job.district} matches your profile: "${job.title}".`,
      }),
    ),
  );

  return {
    notifiedCount: providers.length,
    providers,
  };
}

export async function getProviderDashboard(providerId: string) {
  const [
    offersSent,
    jobsWon,
    activeJobs,
    completedJobs,
    profile,
    averageResponseHours,
    recommendedJobs,
    myOffers,
    activeOfferRows,
    completedOfferRows,
    earnings,
  ] = await Promise.all([
    prisma.offer.count({
      where: { providerId },
    }),
    prisma.offer.count({
      where: {
        providerId,
        status: OfferStatus.ACCEPTED,
      },
    }),
    prisma.offer.count({
      where: {
        providerId,
        status: OfferStatus.ACCEPTED,
        job: {
          status: {
            in: [JobStatus.OFFER_ACCEPTED, JobStatus.IN_PROGRESS],
          },
        },
      },
    }),
    prisma.offer.count({
      where: {
        providerId,
        status: OfferStatus.ACCEPTED,
        job: {
          status: JobStatus.COMPLETED,
        },
      },
    }),
    prisma.providerProfile.findUnique({
      where: { providerId },
      select: {
        displayName: true,
        experienceYears: true,
        rating: true,
        reviewCount: true,
        completedJobs: true,
        categories: {
          select: {
            category: {
              select: {
                id: true,
                name: true,
                icon: true,
              },
            },
          },
        },
      },
    }),
    getProviderAverageResponseHours(providerId),
    getRecommendedJobsForProvider(providerId),
    prisma.offer.findMany({
      where: { providerId },
      include: providerOfferInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.offer.findMany({
      where: {
        providerId,
        status: OfferStatus.ACCEPTED,
        job: {
          status: {
            in: [JobStatus.OFFER_ACCEPTED, JobStatus.IN_PROGRESS],
          },
        },
      },
      include: providerOfferInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.offer.findMany({
      where: {
        providerId,
        status: OfferStatus.ACCEPTED,
        job: {
          status: JobStatus.COMPLETED,
        },
      },
      include: providerOfferInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.offer.aggregate({
      where: {
        providerId,
        status: OfferStatus.ACCEPTED,
        job: {
          status: JobStatus.COMPLETED,
        },
      },
      _sum: {
        price: true,
      },
    }),
  ]);

  return {
    newJobRequests: recommendedJobs.length,
    activeJobs,
    offersSent,
    jobsWon,
    completedJobs,
    averageRating: Number(profile?.rating ?? 0),
    earnings: Number(earnings._sum.price ?? 0),
    profile: {
      displayName: profile?.displayName ?? 'UstaHub Provider',
      experienceYears: profile?.experienceYears ?? 0,
      rating: Number(profile?.rating ?? 0),
      reviewCount: profile?.reviewCount ?? 0,
      completedJobs: profile?.completedJobs ?? 0,
      responseTimeHours: averageResponseHours,
      responseTimeLabel: getResponseTimeLabel(averageResponseHours),
      isVerified: Boolean(profile),
      categories: profile?.categories.map((item) => item.category) ?? [],
    },
    availableJobs: recommendedJobs,
    recommendedJobs,
    myOffers,
    activeJobList: activeOfferRows.map((offer) => mapJobWithMeta(offer.job)),
    completedJobList: completedOfferRows.map((offer) => mapJobWithMeta(offer.job)),
  };
}
