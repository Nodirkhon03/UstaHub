import type { AdminJob, AdminUser } from '../types';

import { api } from './api';
import { normalizeJob } from './jobs';

type AdminJobDto = Omit<AdminJob, 'budget'> & {
  budget: number | string;
};

export async function fetchAdminUsers() {
  const { data } = await api.get<AdminUser[]>('/admin/users');
  return data;
}

export async function fetchAdminJobs() {
  const { data } = await api.get<AdminJobDto[]>('/admin/jobs');
  return data.map((job) => ({
    ...normalizeJob(job),
    offers: job.offers,
    reviews: job.reviews,
  }));
}

export async function suspendUser(userId: string) {
  const { data } = await api.patch<{ user: AdminUser }>(`/admin/users/${userId}/suspend`);
  return data.user;
}

export async function deleteJob(jobId: string) {
  const { data } = await api.delete<{ success: boolean }>(`/admin/jobs/${jobId}`);
  return data;
}

export async function deleteReview(reviewId: string) {
  const { data } = await api.delete<{ success: boolean }>(`/admin/reviews/${reviewId}`);
  return data;
}
