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

/** Admins are never created through the public API, so tests promote a user directly. */
export async function registerAdmin(ctx: TestContext) {
  const { id } = await registerUser(ctx, 'admin@example.com');
  ctx.db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(id);
  const res = await request(ctx.app)
    .post('/api/auth/login')
    .send({ email: 'admin@example.com', password: 'password123' });
  return { token: res.body.token as string, id };
}

export const eventInput = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-01',
  name: 'Monsoon Rock Night',
  venue: 'Phoenix Arena',
  category: 'concert',
  startsAt: '2030-02-01T18:00:00.000Z',
  ticketPrice: 499.5,
  seatsAvailable: 100,
  ...overrides,
});

export async function createEvent(ctx: TestContext, adminToken: string, overrides = {}) {
  const res = await request(ctx.app)
    .post('/api/events')
    .set(bearer(adminToken))
    .send(eventInput(overrides));
  if (res.status !== 201) throw new Error(`createEvent failed: ${JSON.stringify(res.body)}`);
  return res.body as { id: number; seatsAvailable: number };
}
