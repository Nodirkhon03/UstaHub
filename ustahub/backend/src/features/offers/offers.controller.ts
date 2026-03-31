import type { Request, Response } from 'express';

import { createOfferSchema, offerIdSchema } from './offers.schema.js';
import { acceptOffer, createOfferWithNotifications } from './offers.service.js';

export async function createOfferHandler(req: Request, res: Response) {
  const payload = createOfferSchema.parse(req.body);
  const offer = await createOfferWithNotifications({
    ...payload,
    providerId: req.user!.id,
  });

  return res.status(201).json(offer);
}

export async function acceptOfferHandler(req: Request, res: Response) {
  const { id } = offerIdSchema.parse(req.params);
  const offer = await acceptOffer(id, req.user!.id);

  return res.status(200).json(offer);
}
