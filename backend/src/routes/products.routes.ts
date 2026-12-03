import { Router } from 'express';
import { productInputSchema, productQuerySchema } from '@mba/shared';
import { currentUser } from '../middleware/auth';
import { productService } from '../services/productService';
import { asyncHandler } from '../utils/asyncHandler';

export const productRoutes = Router();

productRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search } = productQuerySchema.parse(req.query);
    res.json({ data: await productService.list(search) });
  }),
);
productRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const product = await productService.create(productInputSchema.parse(req.body), currentUser(res).id);
    res.status(201).json({ data: product });
  }),
);
productRoutes.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const input = productInputSchema.parse(req.body);
    res.json({ data: await productService.update(req.params.id, input, currentUser(res).id) });
  }),
);
productRoutes.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await productService.remove(req.params.id, currentUser(res).id);
    res.status(204).end();
  }),
);
