import type { Request, Response } from 'express';

import { listOffersForJob } from '../offers/offers.service.js';

import { completeJobSchema, createJobSchema, jobIdSchema, listJobsSchema } from './jobs.schema.js';
import {
  completeJob,
  createJob,
  getJobById,
  listJobs,
  listMyJobs,
  listRecommendedJobsForProvider,
  listRecommendedProviders,
  notifyRecommendedProviders,
} from './jobs.service.js';

export async function listJobsHandler(req: Request, res: Response) {
  const filters = listJobsSchema.parse(req.query);
  const result = await listJobs(filters);

  return res.status(200).json(result);
}

export async function getJobByIdHandler(req: Request, res: Response) {
  const { id } = jobIdSchema.parse(req.params);
  const job = await getJobById(id);

  return res.status(200).json(job);
}

export async function listRecommendedProvidersHandler(req: Request, res: Response) {
  const { id } = jobIdSchema.parse(req.params);
  const providers = await listRecommendedProviders(id, req.user!.id);

  return res.status(200).json(providers);
}

export async function createJobHandler(req: Request, res: Response) {
  const payload = createJobSchema.parse(req.body);
  const job = await createJob({
    customerId: req.user!.id,
    ...payload,
  });

  return res.status(201).json(job);
}

export async function listMyJobsHandler(req: Request, res: Response) {
  const filters = listJobsSchema.parse(req.query);
  const jobs = await listMyJobs(req.user!.id, filters.page, filters.pageSize, filters.status);

  return res.status(200).json(jobs);
}

export async function listJobOffersHandler(req: Request, res: Response) {
  const { id } = jobIdSchema.parse(req.params);
  const job = await getJobById(id);
  const isCustomer = req.user!.id === job.customer.id;
  const isAdmin = req.user!.role === 'ADMIN';
  const offers = await listOffersForJob(id);

  const visibleOffers = isCustomer || isAdmin ? offers : offers.filter((offer) => offer.provider.id === req.user!.id);

  return res.status(200).json(visibleOffers);
}

export async function listRecommendedJobsHandler(req: Request, res: Response) {
  const filters = listJobsSchema.parse(req.query);
  const jobs = await listRecommendedJobsForProvider(req.user!.id, filters.page, filters.pageSize);

  return res.status(200).json(jobs);
}

export async function completeJobHandler(req: Request, res: Response) {
  const { id } = completeJobSchema.parse(req.params);
  const job = await completeJob(id, req.user!.id);

  return res.status(200).json(job);
}

export async function notifyRecommendedProvidersHandler(req: Request, res: Response) {
  const { id } = jobIdSchema.parse(req.params);
  const result = await notifyRecommendedProviders(id, req.user!.id);

  return res.status(200).json(result);
}
