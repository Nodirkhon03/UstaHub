import { Router } from 'express';

import { asyncHandler } from '../../utils/async-handler.js';

import { listCategoriesHandler } from './categories.controller.js';

export const categoriesRouter = Router();

categoriesRouter.get('/', asyncHandler(listCategoriesHandler));
