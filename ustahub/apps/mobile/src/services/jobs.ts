import type { CreateJobInput, CreateOfferInput, Job, JobsQuery, Offer, PaginatedResponse, ProviderRecommendation } from '../types';

import { api } from './api';
import {
  normalizeJob,
  normalizeOffer,
  type JobDto,
  type OfferDto,
  type PaginatedJobsDto,
  type ProviderRecommendationDto,
} from './contracts';

function sanitizeJobParams(params: JobsQuery = {}) {
  return Object.fromEntries(
    Object.entries({
      search: params.search,
      category: params.category,
      district: params.district,
      status: params.status,
      budgetMin: params.budgetMin,
      budgetMax: params.budgetMax,
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 10,
    }).filter(([, value]) => value !== undefined && value !== ''),
  );
}

export async function fetchJobs(params?: JobsQuery): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get<PaginatedJobsDto>('/jobs', { params: sanitizeJobParams(params) });

  return {
    items: data.items.map(normalizeJob),
    pagination: data.pagination,
  };
}

export async function fetchMyJobs(params?: JobsQuery): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get<PaginatedJobsDto>('/jobs/my-jobs', { params: sanitizeJobParams(params) });

  return {
    items: data.items.map(normalizeJob),
    pagination: data.pagination,
  };
}

export async function fetchRecommendedJobs(params?: Pick<JobsQuery, 'page' | 'pageSize'>): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get<PaginatedJobsDto>('/jobs/recommended', {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 10,
    },
  });

  return {
    items: data.items.map(normalizeJob),
    pagination: data.pagination,
  };
}

export async function fetchJob(jobId: string): Promise<Job> {
  const { data } = await api.get<JobDto>(`/jobs/${jobId}`);
  return normalizeJob(data);
}

export async function fetchOffers(jobId: string): Promise<Offer[]> {
  const { data } = await api.get<OfferDto[]>(`/jobs/${jobId}/offers`);
  return data.map(normalizeOffer);
}

export async function createJob(payload: CreateJobInput): Promise<Job> {
  const { data } = await api.post<JobDto>('/jobs', payload);
  return normalizeJob(data);
}

export async function createOffer(payload: CreateOfferInput): Promise<Offer> {
  const { data } = await api.post<OfferDto>('/offers', payload);
  return normalizeOffer(data);
}

export async function acceptOffer(offerId: string): Promise<Offer> {
  const { data } = await api.patch<OfferDto>(`/offers/${offerId}/accept`);
  return normalizeOffer(data);
}

export async function completeJob(jobId: string): Promise<Job> {
  const { data } = await api.patch<JobDto>(`/jobs/${jobId}/complete`);
  return normalizeJob(data);
}

export async function fetchRecommendedProviders(jobId: string): Promise<ProviderRecommendation[]> {
  const { data } = await api.get<ProviderRecommendationDto[]>(`/jobs/${jobId}/recommended-providers`);
  return data;
}

export async function notifyProviders(jobId: string): Promise<{ notifiedCount: number; providers: ProviderRecommendation[] }> {
  const { data } = await api.post<{ notifiedCount: number; providers: ProviderRecommendationDto[] }>(`/jobs/${jobId}/notify-providers`);

  return {
    notifiedCount: data.notifiedCount,
    providers: data.providers,
  };
}
