export type Role = 'user' | 'admin';
export interface User { id: number; name: string; email: string; role: Role }
export interface Session { token: string; user: User }

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: Category;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
}
export interface Event extends EventInput { id: number }

export interface Booking {
  id: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event: Pick<Event, 'id' | 'code' | 'name' | 'venue' | 'startsAt'>;
}

interface Options {
  token?: string;
  onUnauthorized?: () => void;
}

/** Typed wrapper around the REST API. Errors carry the server's message. */
export function createApi({ token, onUnauthorized }: Options = {}) {
  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }).catch(() => {
      throw new Error('Cannot reach the server. Check your connection and try again.');
    });
    if (response.status === 204) return undefined as T;

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      // A 401 on a signed-in request means the token is no longer good.
      if (response.status === 401 && token) onUnauthorized?.();
      throw new Error(data?.error ?? 'Something went wrong');
    }
    return data as T;
  }

  return {
    login: (input: { email: string; password: string }) => call<Session>('POST', '/auth/login', input),
    register: (input: { name: string; email: string; password: string }) =>
      call<Session>('POST', '/auth/register', input),
    listEvents: () => call<Event[]>('GET', '/events'),
    searchEvents: (query: Record<string, string>) =>
      call<Event[]>('GET', `/events/search?${new URLSearchParams(query)}`),
    createEvent: (input: EventInput) => call<Event>('POST', '/events', input),
    updateEvent: (id: number, changes: Partial<EventInput>) => call<Event>('PUT', `/events/${id}`, changes),
    deleteEvent: (id: number) => call<void>('DELETE', `/events/${id}`),
    addSeats: (id: number, seats: number) => call<Event>('POST', `/events/${id}/add-seats`, { seats }),
    book: (id: number, tickets: number) => call<Booking>('POST', `/events/${id}/book`, { tickets }),
    myBookings: () => call<Booking[]>('GET', '/bookings/me'),
    cancelBooking: (id: number) => call<Booking>('POST', `/bookings/${id}/cancel`),
  };
}

export type Api = ReturnType<typeof createApi>;
