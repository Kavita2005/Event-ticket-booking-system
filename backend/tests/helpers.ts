import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app';
import { openDatabase } from '../src/db/database';

export const NOW = new Date('2030-01-15T12:00:00.000Z');

/** Builds an app backed by a throwaway on-disk database and a controllable clock. */
export function createTestContext() {
  const dir = mkdtempSync(join(tmpdir(), 'tickets-'));
  const db = openDatabase(join(dir, 'test.db'));
  let now = NOW;
  const app = createApp({ db, jwtSecret: 'test-secret', clock: () => now });

  return {
    app,
    db,
    setNow(value: string | Date) {
      now = new Date(value);
    },
    cleanup() {
      db.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

export type TestContext = ReturnType<typeof createTestContext>;

export async function registerUser(ctx: TestContext, email = 'asha@example.com') {
  const res = await request(ctx.app)
    .post('/api/auth/register')
    .send({ name: 'Asha', email, password: 'password123' });
  return { token: res.body.token as string, id: res.body.user.id as number };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
