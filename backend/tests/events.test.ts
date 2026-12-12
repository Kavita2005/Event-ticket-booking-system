import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, eventInput, registerAdmin, registerUser, TestContext } from './helpers';

let ctx: TestContext;
let admin: string;
let user: string;

beforeEach(async () => {
  ctx = createTestContext();
  admin = (await registerAdmin(ctx)).token;
  user = (await registerUser(ctx)).token;
});
afterEach(() => ctx.cleanup());

const post = (token: string, body: object) =>
  request(ctx.app).post('/api/events').set(bearer(token)).send(body);
const list = (token = user) => request(ctx.app).get('/api/events').set(bearer(token));

describe('POST /api/events', () => {
  it('lets an admin add an event', async () => {
    const res = await post(admin, eventInput());

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...eventInput() });
  });

  it('requires a token', async () => {
    const res = await request(ctx.app).post('/api/events').send(eventInput());

    expect(res.status).toBe(401);
  });

  it('rejects a forged token', async () => {
    const res = await post('not.a.token', eventInput());

    expect(res.status).toBe(401);
  });

  it('forbids regular users', async () => {
    const res = await post(user, eventInput());

    expect(res.status).toBe(403);
  });

  it('rejects a duplicate event code regardless of case', async () => {
    await createEvent(ctx, admin);
    const res = await post(admin, eventInput({ code: 'rock-01', name: 'Another show' }));

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Event code ROCK-01 is already in use');
  });

  it.each([
    ['a blank name', { name: '  ' }],
    ['a blank code', { code: '' }],
    ['an unknown category', { category: 'circus' }],
    ['an unparseable date', { startsAt: 'next friday' }],
    ['a date without a time zone', { startsAt: '2030-02-01T18:00:00' }],
    ['a negative price', { ticketPrice: -1 }],
    ['a price with fractions of a paisa', { ticketPrice: 10.005 }],
    ['fractional seats', { seatsAvailable: 1.5 }],
    ['negative seats', { seatsAvailable: -5 }],
  ])('rejects %s', async (_label, override) => {
    const res = await post(admin, eventInput(override));

    expect(res.status).toBe(400);
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent(ctx, admin, { code: 'LATER', startsAt: '2030-03-01T10:00:00.000Z' });
    await createEvent(ctx, admin, { code: 'SOON', startsAt: '2030-01-20T10:00:00.000Z' });
    await createEvent(ctx, admin, { code: 'PAST', startsAt: '2030-01-01T10:00:00.000Z' });

    const res = await list();

    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
  });

  it('requires a token', async () => {
    const res = await request(ctx.app).get('/api/events');

    expect(res.status).toBe(401);
  });
});
