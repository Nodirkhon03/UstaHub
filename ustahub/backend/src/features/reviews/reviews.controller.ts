import type { Request, Response } from 'express';

import { createReviewSchema } from './reviews.schema.js';
import { createReview } from './reviews.service.js';

export async function createReviewHandler(req: Request, res: Response) {
  const payload = createReviewSchema.parse(req.body);
  const review = await createReview({
    ...payload,
    customerId: req.user!.id,
  });

  return res.status(201).json(review);
}

