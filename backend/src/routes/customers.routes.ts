import { Router } from 'express';
import { customerInputSchema, customerQuerySchema } from '@mba/shared';
import { currentUser } from '../middleware/auth';
import { customerService } from '../services/customerService';
import { asyncHandler } from '../utils/asyncHandler';

export const customerRoutes = Router();

customerRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json(await customerService.list(customerQuerySchema.parse(req.query)));
  }),
);
customerRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const customer = await customerService.create(customerInputSchema.parse(req.body), currentUser(res).id);
    res.status(201).json({ data: customer });
  }),
);
customerRoutes.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json({ data: await customerService.get(req.params.id) });
  }),
);
customerRoutes.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const input = customerInputSchema.parse(req.body);
    res.json({ data: await customerService.update(req.params.id, input, currentUser(res).id) });
  }),
);
customerRoutes.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await customerService.remove(req.params.id, currentUser(res).id);
    res.status(204).end();
  }),
);
