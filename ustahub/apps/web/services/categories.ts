import type { Category } from '../types';

import { api } from './api';

export async function fetchCategories() {
  const { data } = await api.get<Category[]>('/categories');
  return data;
}
