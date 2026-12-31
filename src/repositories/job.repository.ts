import { ObjectId, type Collection, type WithId } from 'mongodb';
import { jobUpdate, type Job, type JobFields } from '../db/jobs';

export type SavedJob = Job & { id: string };

export interface IJobRepository {
  insert(draft: Job): Promise<SavedJob>;
  findOwned(id: string, recruiterId: string): Promise<SavedJob | null>;
  update(current: SavedJob, fields: JobFields): Promise<SavedJob | null>;
}

function toSavedJob(job: WithId<Job> | null): SavedJob | null {
  if (!job) return null;
  const { _id, ...fields } = job;
  return { ...fields, id: _id.toHexString() };
}

export class JobRepository implements IJobRepository {
  constructor(private readonly jobs: Collection<Job>) {}

  async insert(draft: Job): Promise<SavedJob> {
    const { insertedId } = await this.jobs.insertOne({ ...draft });
    return { ...draft, id: insertedId.toHexString() };
  }

  async findOwned(id: string, recruiterId: string): Promise<SavedJob | null> {
    return toSavedJob(await this.jobs.findOne({ _id: new ObjectId(id), recruiterId }));
  }

  async update(current: SavedJob, fields: JobFields): Promise<SavedJob | null> {
    const missing = { $exists: false };
    // Guard the values that the service used to validate the merged job.
    const filter = {
      _id: new ObjectId(current.id),
      recruiterId: current.recruiterId,
      status: current.status,
      minExperience: current.minExperience ?? missing,
      maxExperience: current.maxExperience ?? missing,
      ...((fields.requiredSkills !== undefined || fields.preferredSkills !== undefined) && {
        requiredSkills: current.requiredSkills ?? missing,
        preferredSkills: current.preferredSkills ?? missing,
      }),
      ...(current.status === 'PUBLISHED' && {
        title: current.title ?? missing,
        description: current.description ?? missing,
        responsibilities: current.responsibilities ?? missing,
        requiredSkills: current.requiredSkills ?? missing,
      }),
    };
    return toSavedJob(
      await this.jobs.findOneAndUpdate(filter, jobUpdate(fields), { returnDocument: 'after' }),
    );
  }
}
