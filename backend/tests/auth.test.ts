import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, TestContext } from './helpers';

const credentials = { name: 'Asha', email: 'asha@example.com', password: 'password123' };

let ctx: TestContext;
beforeEach(() => (ctx = createTestContext()));
afterEach(() => ctx.cleanup());

const register = (body: object = credentials) =>
  request(ctx.app).post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  it('creates a regular user and returns a token', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: 1, name: 'Asha', email: 'asha@example.com', role: 'user' });
  });

  it('never stores the password in plain text', async () => {
    await register();

    const row = ctx.db.prepare('SELECT password_hash FROM users').get() as { password_hash: string };
    expect(row.password_hash).not.toContain(credentials.password);
  });

  it('rejects an email that is already registered, ignoring case', async () => {
    await register();
    const res = await register({ ...credentials, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    ['a missing name', { ...credentials, name: ' ' }],
    ['a malformed email', { ...credentials, email: 'not-an-email' }],
    ['a short password', { ...credentials, password: 'short' }],
  ])('rejects %s', async (_label, body) => {
    const res = await register(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toEqual(expect.any(String));
  });

  it('ignores a role sent by the client', async () => {
    const res = await register({ ...credentials, role: 'admin' });

    expect(res.body.user.role).toBe('user');
  });

  it('rejects a body that is not valid JSON', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{oops');

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  const login = (body: object) => request(ctx.app).post('/api/auth/login').send(body);

  it('returns a token for correct credentials', async () => {
    await register();
    const res = await login({ email: credentials.email, password: credentials.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it.each([
    ['a wrong password', { email: credentials.email, password: 'wrong-password' }],
    ['an unknown email', { email: 'nobody@example.com', password: credentials.password }],
  ])('rejects %s with the same message', async (_label, body) => {
    await register();
    const res = await login(body);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });
});
