import type { Category } from '../types';

import { api } from './api';
import type { CategoryDto } from './contracts';

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await api.get<CategoryDto[]>('/categories');
  return data;
}

