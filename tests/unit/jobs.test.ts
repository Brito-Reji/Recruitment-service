import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { createJobDraft, jobUpdate } from '../../src/db/jobs';

it('defaults an incomplete job to a timestamped draft', () => {
  const recruiterId = randomUUID();
  const job = createJobDraft(recruiterId);
  expect(job).toEqual({
    recruiterId,
    status: 'DRAFT',
    responsibilities: [],
    requiredSkills: [],
    preferredSkills: [],
    educationalQualifications: [],
    createdAt: expect.any(Date),
    updatedAt: job.createdAt,
  });
});

it('rejects ownership and lifecycle fields in job content', () => {
  const fields = { title: 'Developer', recruiterId: randomUUID(), status: 'PUBLISHED' };
  expect(() => createJobDraft(randomUUID(), fields)).toThrow();
  expect(() => jobUpdate(fields)).toThrow();
});
