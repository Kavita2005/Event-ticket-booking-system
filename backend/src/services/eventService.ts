import type { Transaction } from '../db/transaction';
import { Event, EventDetails, EventFilters, hasStarted } from '../domain';
import { conflict, notFound } from '../errors';
import type { BookingRepository } from '../repositories/bookingRepository';
import type { EventRepository } from '../repositories/eventRepository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly transaction: Transaction,
    private readonly clock: () => Date,
  ) {}

  create(details: EventDetails): Event {
    this.assertCodeIsFree(details.code);
    return this.events.insert(details);
  }

  listUpcoming(): Event[] {
    return this.events.findUpcoming(this.clock());
  }

  /** Past events are left out unless the caller asks for a date range. */
  search(filters: EventFilters): Event[] {
    const from = filters.from ?? (filters.to ? undefined : this.clock().toISOString());
    return this.events.search({ ...filters, from });
  }

  get(id: number): Event {
    const event = this.events.findById(id);
    if (!event) throw notFound('Event not found');
    return event;
  }

  update(id: number, changes: Partial<EventDetails>): Event {
    const event = this.get(id);
    if (changes.code) this.assertCodeIsFree(changes.code, id);
    return this.events.update({ ...event, ...changes });
  }

  /** Bookings for an event that will now never happen are cancelled; past ones are history. */
  delete(id: number): void {
    this.transaction(() => {
      const event = this.get(id);
      const now = this.clock();
      if (!hasStarted(event.startsAt, now)) this.bookings.cancelAllForEvent(id);
      this.events.softDelete(id, now);
    });
  }

  addSeats(id: number, seats: number): Event {
    this.get(id);
    this.events.addSeats(id, seats);
    return this.get(id);
  }

  private assertCodeIsFree(code: string, ownerId?: number) {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownerId) throw conflict(`Event code ${code} is already in use`);
  }
}
