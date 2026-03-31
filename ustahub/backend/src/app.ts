import cors from 'cors';
import express from 'express';

import { env } from './config/env.js';
import { adminRouter } from './features/admin/admin.routes.js';
import { authRouter } from './features/auth/auth.routes.js';
import { categoriesRouter } from './features/categories/categories.routes.js';
import { chatRouter, chatsRouter } from './features/chat/chat.routes.js';
import { jobsRouter } from './features/jobs/jobs.routes.js';
import { notificationsRouter } from './features/notifications/notifications.routes.js';
import { offersRouter } from './features/offers/offers.routes.js';
import { providerRouter } from './features/provider/provider.routes.js';
import { reviewsRouter } from './features/reviews/reviews.routes.js';
import { healthRouter } from './routes/health.js';
import { getErrorResponse } from './utils/http.js';

export const app = express();

app.use(
  cors({
    origin: env.SOCKET_CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api', (_req, res) => {
  res.json({
    name: 'UstaHub API',
    locale: 'uz',
    supportedLocales: ['uz', 'ru', 'en'],
  });
});

app.use('/api/health', healthRouter);
app.use('/api/admin', adminRouter);
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/chats', chatsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/offers', offersRouter);
app.use('/api/provider', providerRouter);
app.use('/api/reviews', reviewsRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  void next;
  const { statusCode, body } = getErrorResponse(error);
  res.status(statusCode).json(body);
});
