import type { Server as HttpServer } from 'node:http';

import type { Socket } from 'socket.io';
import { Server } from 'socket.io';

import { env } from './config/env.js';
import { verifyToken } from './features/auth/auth.service.js';
import { socketSendMessageSchema } from './features/chat/chat.schema.js';
import { sendChatMessage } from './features/chat/chat.service.js';
import { AppError } from './utils/http.js';

type AuthenticatedSocket = Socket & {
  data: {
    userId: string;
    role: string;
    email: string;
  };
};

function extractSocketToken(socket: Socket) {
  const authToken = socket.handshake.auth.token;
  const header = socket.handshake.headers.authorization;

  if (typeof authToken === 'string' && authToken.trim()) {
    return authToken;
  }

  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice('Bearer '.length).trim();
  }

  throw new AppError('Authorization token is required', 401);
}

function emitSocketError(socket: Socket, error: unknown) {
  socket.emit('socket_error', {
    message: error instanceof Error ? error.message : 'Something went wrong',
  });
}

export function createSocketServer(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.SOCKET_CORS_ORIGIN,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = extractSocketToken(socket);
      const payload = verifyToken(token);

      (socket as AuthenticatedSocket).data = {
        userId: payload.sub,
        role: payload.role,
        email: payload.email,
      };

      next();
    } catch (error) {
      next(error instanceof Error ? error : new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const authSocket = socket as AuthenticatedSocket;
    authSocket.join(`user:${authSocket.data.userId}`);
    socket.emit('system:ready', { message: 'Socket server initialized' });

    socket.on('send_message', async (payload) => {
      try {
        const parsed = socketSendMessageSchema.parse(payload);
        const message = await sendChatMessage({
          ...parsed,
          senderId: authSocket.data.userId,
        });

        io.to(`user:${message.senderId}`).emit('receive_message', message);
        io.to(`user:${message.receiverId}`).emit('receive_message', message);
      } catch (error) {
        emitSocketError(socket, error);
      }
    });
  });

  return io;
}
