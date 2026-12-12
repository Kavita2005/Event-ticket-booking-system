import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bearer, createEvent, createTestContext, NOW, registerAdmin, registerUser, TestContext } from './helpers';

const STARTS_AT = '2030-02-01T18:00:00.000Z';

let ctx: TestContext;
let admin: string;
let user: string;
let other: string;
let eventId: number;

beforeEach(async () => {
  ctx = createTestContext();
  admin = (await registerAdmin(ctx)).token;
  user = (await registerUser(ctx)).token;
  other = (await registerUser(ctx, 'ravi@example.com')).token;
  eventId = (await createEvent(ctx, admin, { seatsAvailable: 10, ticketPrice: 199.99, startsAt: STARTS_AT })).id;
});
afterEach(() => ctx.cleanup());

const book = (body: object, token = user, id = eventId) =>
  request(ctx.app).post(`/api/events/${id}/book`).set(bearer(token)).send(body);
const cancel = (id: number | string, token = user) =>
  request(ctx.app).post(`/api/bookings/${id}/cancel`).set(bearer(token));
const mine = async (token = user) => (await request(ctx.app).get('/api/bookings/me').set(bearer(token))).body;
const seatsLeft = () =>
  (ctx.db.prepare('SELECT seats_available AS n FROM events WHERE id = ?').get(eventId) as { n: number }).n;

describe('POST /api/events/:id/book', () => {
  it('stores a confirmed booking and reduces the seats', async () => {
    const res = await book({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      tickets: 3,
      totalPrice: 599.97,
      status: 'confirmed',
      bookedAt: NOW.toISOString(),
      event: { id: eventId, name: 'Monsoon Rock Night' },
    });
    expect(seatsLeft()).toBe(7);
  });

  it('allows booking every remaining seat', async () => {
    expect((await book({ tickets: 10 })).status).toBe(201);
    expect(seatsLeft()).toBe(0);
  });

  it.each([0, -1, 1.5, '2', null, undefined])('rejects %j tickets without touching seats', async (tickets) => {
    const res = await book({ tickets });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/tickets/i);
    expect(seatsLeft()).toBe(10);
  });

  it('rejects more tickets than there are seats', async () => {
    const res = await book({ tickets: 11 });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Only 10 seats are available');
    expect(seatsLeft()).toBe(10);
    expect(await mine()).toEqual([]);
  });

  it.each([STARTS_AT, '2030-03-01T00:00:00.000Z'])('refuses once the event has started (%s)', async (now) => {
    ctx.setNow(now);
    const res = await book({ tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already started/i);
    expect(seatsLeft()).toBe(10);
  });

  it('gives the seats back if the booking record cannot be saved', async () => {
    ctx.db.exec("CREATE TRIGGER fail BEFORE INSERT ON bookings BEGIN SELECT RAISE(ABORT, 'disk full'); END");
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect((await book({ tickets: 2 })).status).toBe(500);
    expect(seatsLeft()).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await book({ tickets: 1 }, user, 999)).status).toBe(404);
  });

  it('requires a token', async () => {
    const res = await request(ctx.app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/bookings/me', () => {
  it("returns only the caller's bookings, newest first", async () => {
    await book({ tickets: 1 });
    ctx.setNow('2030-01-16T12:00:00.000Z');
    await book({ tickets: 2 });
    await book({ tickets: 3 }, other);

    expect((await mine()).map((b: { tickets: number }) => b.tickets)).toEqual([2, 1]);
  });

  it('keeps the price paid even after the ticket price changes', async () => {
    await book({ tickets: 2 });
    await request(ctx.app).put(`/api/events/${eventId}`).set(bearer(admin)).send({ ticketPrice: 1000 });

    expect((await mine())[0].totalPrice).toBe(399.98);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  let bookingId: number;
  beforeEach(async () => {
    bookingId = (await book({ tickets: 4 })).body.id;
  });

  it('marks the booking cancelled and returns its seats', async () => {
    const res = await cancel(bookingId);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect(seatsLeft()).toBe(10);
  });

  it('cannot be done twice', async () => {
    await cancel(bookingId);
    const res = await cancel(bookingId);

    expect(res.status).toBe(409);
    expect(seatsLeft()).toBe(10);
  });

  it.each([
    ['another user', () => other],
    ['an admin', () => admin],
  ])('is forbidden for %s', async (_label, token) => {
    expect((await cancel(bookingId, token())).status).toBe(403);
    expect(seatsLeft()).toBe(6);
  });

  it('is refused once the event has started', async () => {
    ctx.setNow(STARTS_AT);

    expect((await cancel(bookingId)).status).toBe(409);
    expect(seatsLeft()).toBe(6);
  });

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel(999)).status).toBe(404);
  });
});

describe('deleting an event that has bookings', () => {
  const remove = () => request(ctx.app).delete(`/api/events/${eventId}`).set(bearer(admin));

  it('cancels bookings for an upcoming event but keeps the records', async () => {
    await book({ tickets: 2 });
    await remove();

    expect(await mine()).toMatchObject([{ status: 'cancelled', event: { name: 'Monsoon Rock Night' } }]);
  });

  it('leaves bookings for a past event as they were', async () => {
    await book({ tickets: 2 });
    ctx.setNow('2030-03-01T00:00:00.000Z');
    await remove();

    expect((await mine())[0].status).toBe('confirmed');
  });
});
