import type { Request, Response } from 'express';

import { listCategories } from './categories.service.js';

export async function listCategoriesHandler(_req: Request, res: Response) {
  const categories = await listCategories();

  return res.status(200).json(categories);
}

