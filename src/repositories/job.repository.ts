import type { Collection } from 'mongodb';
import type { Job } from '../db/jobs';

export type SavedJob = Job & { id: string };

export interface IJobRepository {
  insert(draft: Job): Promise<SavedJob>;
}

export class JobRepository implements IJobRepository {
  constructor(private readonly jobs: Collection<Job>) {}

  async insert(draft: Job): Promise<SavedJob> {
    const { insertedId } = await this.jobs.insertOne({ ...draft });
    return { ...draft, id: insertedId.toHexString() };
  }
}
