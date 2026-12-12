import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerAdmin, registerUser, TestContext } from './helpers';

let ctx: TestContext;
let admin: string;
let user: string;
let eventId: number;

beforeEach(async () => {
  ctx = createTestContext();
  admin = (await registerAdmin(ctx)).token;
  user = (await registerUser(ctx)).token;
  eventId = (await createEvent(ctx, admin)).id;
});
afterEach(() => ctx.cleanup());

const put = (body: object, id: number | string = eventId, token = admin) =>
  request(ctx.app).put(`/api/events/${id}`).set(bearer(token)).send(body);
const remove = (id: number | string = eventId, token = admin) =>
  request(ctx.app).delete(`/api/events/${id}`).set(bearer(token));
const addSeats = (body: object, id: number | string = eventId, token = admin) =>
  request(ctx.app).post(`/api/events/${id}/add-seats`).set(bearer(token)).send(body);

describe('PUT /api/events/:id', () => {
  it('changes only the supplied fields', async () => {
    const res = await put({ venue: 'City Hall', ticketPrice: 750 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ venue: 'City Hall', ticketPrice: 750, name: 'Monsoon Rock Night' });
  });

  it('allows an event to keep its own code', async () => {
    const res = await put({ code: 'rock-01' });

    expect(res.status).toBe(200);
  });

  it("rejects another event's code and leaves the event unchanged", async () => {
    await createEvent(ctx, admin, { code: 'TALK-01' });

    const res = await put({ code: 'TALK-01', name: 'Renamed' });
    const events = await request(ctx.app).get('/api/events').set(bearer(user));

    expect(res.status).toBe(409);
    expect(events.body.map((e: { name: string }) => e.name)).not.toContain('Renamed');
  });

  it.each([{}, { ticketPrice: -10 }, { category: 'circus' }])('rejects %j', async (body) => {
    expect((await put(body)).status).toBe(400);
  });

  it('returns 404 for an unknown or malformed id', async () => {
    expect((await put({ name: 'x' }, 999)).status).toBe(404);
    expect((await put({ name: 'x' }, 'abc')).status).toBe(404);
  });

  it('forbids regular users', async () => {
    expect((await put({ name: 'x' }, eventId, user)).status).toBe(403);
  });
});

describe('DELETE /api/events/:id', () => {
  it('removes the event from listings and frees its code', async () => {
    const res = await remove();
    const events = await request(ctx.app).get('/api/events').set(bearer(user));

    expect(res.status).toBe(204);
    expect(events.body).toEqual([]);
    await expect(createEvent(ctx, admin)).resolves.toBeDefined();
  });

  it('returns 404 when the event is already gone', async () => {
    await remove();

    expect((await remove()).status).toBe(404);
  });

  it('forbids regular users', async () => {
    expect((await remove(eventId, user)).status).toBe(403);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('increases the seats available', async () => {
    const res = await addSeats({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(150);
  });

  it.each([0, -5, 1.5, '10', undefined])('rejects a seat count of %j', async (seats) => {
    expect((await addSeats({ seats })).status).toBe(400);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await addSeats({ seats: 1 }, 999)).status).toBe(404);
  });

  it('forbids regular users', async () => {
    expect((await addSeats({ seats: 1 }, eventId, user)).status).toBe(403);
  });
});
