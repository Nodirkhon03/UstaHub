import { io, type Socket } from 'socket.io-client';

import type { ChatMessage } from '../types';

let socket: Socket | null = null;

export function connectSocket(token: string) {
  if (socket?.connected) {
    return socket;
  }

  if (socket) {
    socket.disconnect();
  }

  socket = io(process.env.EXPO_PUBLIC_API_URL?.replace(/\/api$/, '') ?? 'http://localhost:4000', {
    auth: { token },
    transports: ['websocket'],
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export function subscribeToMessages(handler: (message: ChatMessage) => void) {
  socket?.on('receive_message', handler);

  return () => {
    socket?.off('receive_message', handler);
  };
}

export function subscribeToSocketErrors(handler: (payload: { message: string }) => void) {
  socket?.on('socket_error', handler);

  return () => {
    socket?.off('socket_error', handler);
  };
}

export function sendSocketMessage(payload: {
  jobId: string;
  receiverId: string;
  message: string;
  imageUrl?: string;
}) {
  socket?.emit('send_message', payload);
}

