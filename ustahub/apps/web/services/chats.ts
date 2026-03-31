import type { ChatPreview } from '../types';

import { api } from './api';

export async function fetchChats() {
  const { data } = await api.get<ChatPreview[]>('/chats');
  return data;
}
