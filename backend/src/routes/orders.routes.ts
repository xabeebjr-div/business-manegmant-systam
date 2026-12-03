import { Router } from 'express';
import { orderInputSchema, orderQuerySchema, updateOrderStatusSchema } from '@mba/shared';
import { currentUser } from '../middleware/auth';
import { orderService } from '../services/orderService';
import { asyncHandler } from '../utils/asyncHandler';

export const orderRoutes = Router();

orderRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const { status } = orderQuerySchema.parse(req.query);
    res.json({ data: await orderService.list(status) });
  }),
);
orderRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const order = await orderService.create(orderInputSchema.parse(req.body), currentUser(res).id);
    res.status(201).json({ data: order });
  }),
);
orderRoutes.get(
  '/:id',
  asyncHandler(async (req, res) => {
    res.json({ data: await orderService.get(req.params.id) });
  }),
);
orderRoutes.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = updateOrderStatusSchema.parse(req.body);
    res.json({ data: await orderService.updateStatus(req.params.id, status, currentUser(res).id) });
  }),
);
