import { randomUUID } from 'node:crypto';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test } from '@playwright/test';
import { MongoClient, ObjectId } from 'mongodb';
import { createApp } from '../../src/app';
import { createIdentityClient } from '../../src/clients/identity.client';
import { createContainer } from '../../src/container';
import { setupJobs } from '../../src/db/jobs';
import { JobRepository } from '../../src/repositories/job.repository';

async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
}

async function close(server: Server): Promise<void> {
  if (!server.listening) return;
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve())),
  );
}

test('creates drafts through the API and persists only authorized, valid requests', async ({
  request,
}) => {
  const uri = process.env.TEST_MONGODB_URI;
  test.skip(!uri, 'Set TEST_MONGODB_URI to run MongoDB integration tests');
  const client = new MongoClient(uri!);
  const db = client.db('jobs_test_' + randomUUID());
  const recruiterId = randomUUID();
  const identity = createServer((req, res) => {
    if (req.method !== 'GET' || req.url !== '/api/v1/auth/me') {
      res.writeHead(404).end();
      return;
    }
    const token = req.headers.authorization;
    if (token === 'Bearer invalid') {
      res.writeHead(401).end();
      return;
    }
    if (token === 'Bearer suspended') {
      res.writeHead(403).end();
      return;
    }
    if (token === 'Bearer unavailable') {
      res.writeHead(500).end();
      return;
    }
    res.setHeader('content-type', 'application/json');
    res.end(
      JSON.stringify({
        success: true,
        data: { id: recruiterId, role: token?.split(' ')[1], status: 'ACTIVE' },
      }),
    );
  });
  let app: Server | undefined;
  try {
    const collection = await setupJobs(db);
    const identityUrl = await listen(identity);
    app = createServer(
      createApp(
        createContainer({
          jobs: new JobRepository(collection),
          verifyRecruiter: createIdentityClient(identityUrl),
        }),
      ),
    );
    const url = (await listen(app)) + '/jobs';

    for (const data of [
      {},
      { title: 'Developer' },
      {
        title: 'Developer',
        description: 'Build APIs',
        responsibilities: ['Write tests'],
        requiredSkills: ['TypeScript'],
        preferredSkills: ['MongoDB'],
        minExperience: 1,
        maxExperience: 3,
        educationalQualifications: ['BSc'],
      },
    ]) {
      const response = await request.post(url, {
        data,
        headers: { authorization: 'Bearer RECRUITER' },
      });
      expect(response.status()).toBe(201);
      const { data: draft } = await response.json();
      expect(draft).toMatchObject({ ...data, recruiterId, status: 'DRAFT' });
      expect(draft).not.toHaveProperty('_id');
      for (const field of [
        'responsibilities',
        'requiredSkills',
        'preferredSkills',
        'educationalQualifications',
      ] as const) {
        expect(draft[field]).toEqual(
          (data as Partial<Record<typeof field, string[]>>)[field] ?? [],
        );
      }
      const persisted = await collection.findOne({ _id: new ObjectId(draft.id) });
      expect(persisted).toMatchObject({
        ...data,
        recruiterId,
        status: 'DRAFT',
        createdAt: new Date(draft.createdAt),
        updatedAt: new Date(draft.updatedAt),
      });
    }
    for (const [token, status] of [
      ['', 401],
      ['invalid', 401],
      ['CANDIDATE', 403],
      ['ADMIN', 403],
      ['suspended', 403],
      ['unavailable', 503],
    ] as const) {
      const headers = token ? { authorization: 'Bearer ' + token } : undefined;
      expect((await request.post(url, { data: {}, headers })).status()).toBe(status);
    }
    for (const data of [
      { recruiterId: randomUUID() },
      { status: 'PUBLISHED' },
      { minExperience: 3, maxExperience: 1 },
      { minExperience: -1 },
      { title: 123 },
      { requiredSkills: 'JavaScript' },
    ]) {
      expect(
        (
          await request.post(url, { data, headers: { authorization: 'Bearer RECRUITER' } })
        ).status(),
      ).toBe(400);
    }
    const textResponse = await request.post(url, {
      data: 'unparsed text',
      headers: { authorization: 'Bearer RECRUITER', 'content-type': 'text/plain' },
    });
    expect(textResponse.status()).toBe(400);
    expect(await collection.countDocuments()).toBe(3);
  } finally {
    if (app) await close(app);
    await close(identity);
    try {
      await db.dropDatabase();
    } finally {
      await client.close();
    }
  }
});

test('returns 500 when draft persistence fails', async ({ request }) => {
  const app = createServer(
    createApp(
      createContainer({
        verifyRecruiter: async () => randomUUID(),
        jobs: {
          insert: async () => {
            throw new Error('Persistence failed');
          },
        },
      }),
    ),
  );
  try {
    const url = await listen(app);
    expect((await request.post(url + '/jobs', { data: {} })).status()).toBe(500);
  } finally {
    await close(app);
  }
});
