import type { Response } from 'express';
import { HTTP_STATUS } from '../constants/index';
import type { IJobService } from '../services/job.service';
import { sendSuccess } from '../utils/api-response';

export class JobController {
  constructor(private readonly service: IJobService) {}

  async createDraft(recruiterId: string, fields: unknown, res: Response): Promise<void> {
    const job = await this.service.createDraft(recruiterId, fields);
    sendSuccess(res, HTTP_STATUS.CREATED, 'Job draft created successfully', job);
  }

  async update(recruiterId: string, id: string, fields: unknown, res: Response): Promise<void> {
    const job = await this.service.update(recruiterId, id, fields);
    sendSuccess(res, HTTP_STATUS.OK, 'Job updated successfully', job);
  }
}
