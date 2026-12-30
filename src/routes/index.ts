import { Router } from 'express';
import { API_ROUTES } from '../constants/index';
import type { HealthController } from '../controllers/health.controller';
import { createHealthRouter } from './health.routes';

export function createApiRouter(healthController: HealthController): Router {
  const router = Router();

  router.use(API_ROUTES.HEALTH, createHealthRouter(healthController));

  return router;
}
