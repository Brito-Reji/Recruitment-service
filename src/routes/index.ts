import { Router } from 'express';
import { API_ROUTES } from '../constants/index';
import type { IHealthController } from '../controllers/interfaces/health.controller.interface';
import { createHealthRouter } from './health.routes';

export function createApiRouter(healthController: IHealthController): Router {
  const router = Router();

  router.use(API_ROUTES.HEALTH, createHealthRouter(healthController));

  return router;
}
