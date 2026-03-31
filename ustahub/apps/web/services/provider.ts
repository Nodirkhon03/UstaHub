import type { ProviderDashboard } from '../types';

import { api } from './api';
import { normalizeJob } from './jobs';

type DashboardDto = Omit<ProviderDashboard, 'recommendedJobs'> & {
  recommendedJobs: Parameters<typeof normalizeJob>[0][];
};

export async function fetchProviderDashboard() {
  const { data } = await api.get<DashboardDto>('/provider/dashboard');

  return {
    ...data,
    recommendedJobs: data.recommendedJobs.map(normalizeJob),
  };
}
