import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from '../src/App';

type Reply = { status?: number; body?: unknown };
type Handler = (request: { body: any; url: URL; headers: Record<string, string> }) => Reply;

/** Replaces `fetch` with an in-test router keyed by "METHOD /path". */
export function fakeApi(routes: Record<string, Handler>) {
  const calls: { key: string; body: any; url: URL }[] = [];
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, 'http://localhost');
    const key = `${init.method ?? 'GET'} ${url.pathname}`;
    const body = init.body ? JSON.parse(init.body as string) : undefined;
    calls.push({ key, body, url });
    const handler = routes[key];
    if (!handler) throw new Error(`Unexpected request: ${key}`);
    const reply = handler({ body, url, headers: init.headers as Record<string, string> });
    const status = reply.status ?? 200;
    return new Response(status === 204 ? null : JSON.stringify(reply.body), { status });
  });
  return calls;
}

export function signIn(role: 'user' | 'admin' = 'user') {
  localStorage.setItem(
    'session',
    JSON.stringify({ token: 'test-token', user: { id: 1, name: 'Asha', email: 'asha@example.com', role } }),
  );
}

export const renderApp = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

export const event = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  code: 'ROCK-01',
  name: 'Monsoon Rock Night',
  venue: 'Phoenix Arena',
  category: 'concert',
  startsAt: '2099-02-01T18:00:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 10,
  ...overrides,
});

export const booking = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  tickets: 2,
  totalPrice: 1000,
  bookedAt: '2030-01-01T10:00:00.000Z',
  status: 'confirmed',
  event: { id: 1, code: 'ROCK-01', name: 'Monsoon Rock Night', venue: 'Phoenix Arena', startsAt: '2099-02-01T18:00:00.000Z' },
  ...overrides,
});
