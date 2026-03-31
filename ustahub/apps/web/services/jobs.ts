import type { Job, PaginatedResponse } from '../types';

import { api } from './api';

export type JobDto = Omit<Job, 'budget'> & {
  budget: number | string;
};

type PaginatedJobsResponse = PaginatedResponse<JobDto>;

export function normalizeJob(job: JobDto): Job {
  return {
    ...job,
    budget: Number(job.budget),
  };
}

export async function fetchJobs(params?: Record<string, string>): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get<PaginatedJobsResponse>('/jobs', { params });
  return {
    items: data.items.map(normalizeJob),
    pagination: data.pagination,
  };
}

export async function fetchMyJobs(params?: Record<string, string>): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get<PaginatedJobsResponse>('/jobs/my-jobs', { params });
  return {
    items: data.items.map(normalizeJob),
    pagination: data.pagination,
  };
}

export async function fetchRecommendedJobs(): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get<PaginatedJobsResponse>('/jobs/recommended');
  return {
    items: data.items.map(normalizeJob),
    pagination: data.pagination,
  };
}

export async function createJob(payload: {
  title: string;
  description: string;
  categoryId: string;
  budget: number;
  district: string;
  preferredDate?: string;
  photos: string[];
}) {
  const { data } = await api.post<JobDto>('/jobs', payload);
  return normalizeJob(data);
}
