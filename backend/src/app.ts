import cors from 'cors';
import express from 'express';
import { config } from './config';
import { authenticate, requireRole } from './middleware/auth';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { auditRoutes, userRoutes } from './routes/admin.routes';
import { authRoutes } from './routes/auth.routes';
import { customerRoutes } from './routes/customers.routes';
import { orderRoutes } from './routes/orders.routes';
import { productRoutes } from './routes/products.routes';
import { reportRoutes } from './routes/reports.routes';

export function createApp() {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.use('/api/auth', authRoutes);
  app.use('/api/customers', authenticate, customerRoutes);
  app.use('/api/products', authenticate, productRoutes);
  app.use('/api/orders', authenticate, orderRoutes);
  app.use('/api/reports', authenticate, reportRoutes);
  app.use('/api/audit-logs', authenticate, requireRole('admin'), auditRoutes);
  app.use('/api/users', authenticate, requireRole('admin'), userRoutes);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);
  return app;
}
