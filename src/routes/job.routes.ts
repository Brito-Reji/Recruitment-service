import { Router } from 'express';
import type { VerifyRecruiter } from '../clients/identity.client';
import type { JobController } from '../controllers/job.controller';

export function createJobRouter(
  controller: JobController,
  verifyRecruiter: VerifyRecruiter,
): Router {
  const router = Router();
  router.post('/', async (req, res) => {
    const recruiterId = await verifyRecruiter(req.get('authorization'));
    await controller.createDraft(recruiterId, req.body ?? null, res);
  });
  router.patch('/:jobId', async (req, res) => {
    const recruiterId = await verifyRecruiter(req.get('authorization'));
    await controller.update(recruiterId, req.params.jobId, req.body ?? null, res);
  });
  return router;
}
