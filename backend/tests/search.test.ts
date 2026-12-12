import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerAdmin, registerUser, TestContext } from './helpers';

let ctx: TestContext;
let user: string;

beforeAll(async () => {
  ctx = createTestContext();
  const admin = (await registerAdmin(ctx)).token;
  user = (await registerUser(ctx)).token;
  const seed = (code: string, name: string, venue: string, category: string, startsAt: string, ticketPrice: number) =>
    createEvent(ctx, admin, { code, name, venue, category, startsAt, ticketPrice });

  await seed('ROCK', 'Monsoon Rock Night', 'Phoenix Arena', 'concert', '2030-02-01T18:00:00.000Z', 500);
  await seed('JS', 'JS Summit', 'Tech Park', 'conference', '2030-03-10T09:00:00.000Z', 2000);
  await seed('CUP', 'City Cup Final', 'Phoenix Stadium', 'sports', '2030-04-05T15:00:00.000Z', 800);
  await seed('OLD', 'Old Rock Show', 'Phoenix Arena', 'concert', '2030-01-01T18:00:00.000Z', 100);
});
afterAll(() => ctx.cleanup());

const search = (query: Record<string, string>) =>
  request(ctx.app).get('/api/events/search').query(query).set(bearer(user));
const codes = async (query: Record<string, string>) =>
  (await search(query)).body.map((e: { code: string }) => e.code);

describe('GET /api/events/search', () => {
  it('matches part of a name, ignoring case', async () => {
    expect(await codes({ name: 'rock' })).toEqual(['ROCK']);
  });

  it('matches part of a venue', async () => {
    expect(await codes({ venue: 'phoenix' })).toEqual(['ROCK', 'CUP']);
  });

  it('filters by category', async () => {
    expect(await codes({ category: 'conference' })).toEqual(['JS']);
  });

  it('treats a date-only range as including both days in full', async () => {
    expect(await codes({ from: '2030-03-10', to: '2030-04-05' })).toEqual(['JS', 'CUP']);
  });

  it('includes past events only when the date range asks for them', async () => {
    expect(await codes({ from: '2030-01-01', to: '2030-01-02' })).toEqual(['OLD']);
  });

  it('filters by an inclusive price range', async () => {
    expect(await codes({ minPrice: '500', maxPrice: '800' })).toEqual(['ROCK', 'CUP']);
  });

  it('combines filters', async () => {
    expect(await codes({ venue: 'phoenix', category: 'sports', maxPrice: '900' })).toEqual(['CUP']);
  });

  it('returns upcoming events when no filter is given, ignoring blank values', async () => {
    expect(await codes({ name: '', minPrice: '' })).toEqual(['ROCK', 'JS', 'CUP']);
  });

  it('treats wildcard characters literally', async () => {
    expect(await codes({ name: '%' })).toEqual([]);
  });

  it.each<Record<string, string>>([
    { category: 'circus' },
    { minPrice: 'cheap' },
    { from: 'yesterday' },
    { minPrice: '900', maxPrice: '100' },
    { from: '2030-05-01', to: '2030-04-01' },
  ])('rejects %j', async (query) => {
    expect((await search(query)).status).toBe(400);
  });
});
