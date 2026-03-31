import type { ProviderDashboard } from '../types';

import { api } from './api';
import { normalizeJob, normalizeOffer, type JobDto, type OfferDto } from './contracts';

type ProviderDashboardDto = {
  newJobRequests: number;
  activeJobs: number;
  offersSent: number;
  jobsWon: number;
  completedJobs: number;
  averageRating: number;
  earnings: number | string;
  profile: {
    displayName: string;
    experienceYears: number;
    rating: number | string;
    reviewCount: number;
    completedJobs: number;
    responseTimeHours: number | null;
    responseTimeLabel: string;
    isVerified: boolean;
    categories: {
      id: string;
      name: string;
      icon: string;
    }[];
  };
  availableJobs: JobDto[];
  recommendedJobs: JobDto[];
  myOffers: OfferDto[];
  activeJobList: JobDto[];
  completedJobList: JobDto[];
};

export async function fetchProviderDashboard(): Promise<ProviderDashboard> {
  const { data } = await api.get<ProviderDashboardDto>('/provider/dashboard');

  return {
    ...data,
    earnings: Number(data.earnings),
    profile: {
      ...data.profile,
      rating: Number(data.profile.rating),
    },
    availableJobs: data.availableJobs.map(normalizeJob),
    recommendedJobs: data.recommendedJobs.map(normalizeJob),
    myOffers: data.myOffers.map(normalizeOffer),
    activeJobList: data.activeJobList.map(normalizeJob),
    completedJobList: data.completedJobList.map(normalizeJob),
  };
}
