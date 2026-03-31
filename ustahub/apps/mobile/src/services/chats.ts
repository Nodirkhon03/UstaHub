import type { ChatMessage, ChatPreview } from '../types';

import { api } from './api';
import type { ChatMessageDto, ChatPreviewDto } from './contracts';

export async function fetchChats(): Promise<ChatPreview[]> {
  const { data } = await api.get<ChatPreviewDto[]>('/chats');
  return data;
}

export async function fetchChatMessages(jobId: string): Promise<ChatMessage[]> {
  const { data } = await api.get<ChatMessageDto[]>(`/chat/${jobId}`);
  return data;
}

