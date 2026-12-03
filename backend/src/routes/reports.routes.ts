import { Router } from 'express';
import { reportService } from '../services/reportService';
import { asyncHandler } from '../utils/asyncHandler';

export const reportRoutes = Router();

reportRoutes.get('/sales', asyncHandler(async (_req, res) => res.json({ data: await reportService.sales() })));
reportRoutes.get('/customers', asyncHandler(async (_req, res) => res.json({ data: await reportService.customers() })));
reportRoutes.get('/dashboard', asyncHandler(async (_req, res) => res.json({ data: await reportService.dashboard() })));
