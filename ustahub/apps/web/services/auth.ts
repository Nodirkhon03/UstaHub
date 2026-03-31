import type { AuthResponse, User } from '../types';

import { api } from './api';

export async function loginRequest(payload: { email: string; password: string }) {
  const { data } = await api.post<AuthResponse>('/auth/login', payload);
  return data;
}

export async function registerRequest(payload: {
  name: string;
  phone: string;
  email: string;
  password: string;
  role?: 'customer' | 'provider';
}) {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);
  return data;
}

export async function meRequest() {
  const { data } = await api.get<{ user: User }>('/auth/me');
  return data.user;
}
