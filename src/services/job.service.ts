import { createJobDraft } from '../db/jobs';
import type { IJobRepository, SavedJob } from '../repositories/job.repository';

export interface IJobService {
  createDraft(recruiterId: string, fields: unknown): Promise<SavedJob>;
}

export class JobService implements IJobService {
  constructor(private readonly jobs: IJobRepository) {}

  async createDraft(recruiterId: string, fields: unknown): Promise<SavedJob> {
    return this.jobs.insert(createJobDraft(recruiterId, fields));
  }
}
