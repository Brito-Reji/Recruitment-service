import { randomUUID } from 'node:crypto';
import { expect, it } from 'vitest';
import { createJobDraft, jobUpdate, validateJobEdit } from '../../src/db/jobs';

it('normalizes skill names and checks edits against the other stored group', () => {
  const draft = createJobDraft(randomUUID(), {
    requiredSkills: ['  Machine\t Learning ', 'Java'],
    preferredSkills: [' JavaScript '],
  });
  expect(draft.requiredSkills).toEqual(['Machine Learning', 'Java']);
  expect(draft.preferredSkills).toEqual(['JavaScript']);
  expect(() => validateJobEdit(draft, { preferredSkills: [' machine  learning '] })).toThrow(
    'may only appear once',
  );
  expect(() =>
    validateJobEdit(draft, {
      requiredSkills: ['Java'],
      preferredSkills: ['Machine Learning', 'JavaScript'],
    }),
  ).not.toThrow();
});

it.each([
  { requiredSkills: ['Java', ' java '] },
  { preferredSkills: ['Machine Learning', 'MACHINE  LEARNING'] },
  { requiredSkills: ['Java'], preferredSkills: [' JAVA '] },
  { requiredSkills: ['  '] },
])('rejects invalid skill groups on create (%j)', (fields) => {
  expect(() => createJobDraft(randomUUID(), fields)).toThrow();
});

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
