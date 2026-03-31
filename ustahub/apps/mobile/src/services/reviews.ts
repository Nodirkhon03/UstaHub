import type { CreateReviewInput, Review } from '../types';

import { api } from './api';

export async function createReview(payload: CreateReviewInput) {
  const { data } = await api.post<Review>('/reviews', payload);
  return data;
}
