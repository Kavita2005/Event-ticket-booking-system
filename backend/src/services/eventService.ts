import type { Event, EventDetails } from '../domain';
import { conflict } from '../errors';
import type { EventRepository } from '../repositories/eventRepository';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: () => Date,
  ) {}

  create(details: EventDetails): Event {
    this.assertCodeIsFree(details.code);
    return this.events.insert(details);
  }

  listUpcoming(): Event[] {
    return this.events.findUpcoming(this.clock());
  }

  private assertCodeIsFree(code: string, ownerId?: number) {
    const existing = this.events.findByCode(code);
    if (existing && existing.id !== ownerId) throw conflict(`Event code ${code} is already in use`);
  }
}
