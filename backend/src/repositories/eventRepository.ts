import type { SQLInputValue } from 'node:sqlite';
import type { Db } from '../db/database';
import { Event, EventDetails, EventFilters, toPaise, toRupees } from '../domain';

const COLUMNS = `id, code, name, venue, category, starts_at AS startsAt,
  price_paise AS pricePaise, seats_available AS seatsAvailable`;

type Row = Omit<Event, 'ticketPrice'> & { pricePaise: number };

const toEvent = ({ pricePaise, ...row }: Row): Event => ({ ...row, ticketPrice: toRupees(pricePaise) });
const toParams = ({ ticketPrice, ...details }: EventDetails) => ({
  ...details,
  pricePaise: toPaise(ticketPrice),
});

/** Builds a "contains" pattern in which the user's own % and _ are literal. */
const contains = (term: string) => `%${term.replace(/[\\%_]/g, '\\$&')}%`;

export class EventRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Event | undefined {
    return this.select('id = ?', [id])[0];
  }

  findByCode(code: string): Event | undefined {
    return this.select('code = ?', [code])[0];
  }

  findUpcoming(now: Date): Event[] {
    return this.select('starts_at > ?', [now.toISOString()]);
  }

  search(filters: EventFilters): Event[] {
    const clauses: [string, SQLInputValue | undefined][] = [
      ["name LIKE ? ESCAPE '\\'", filters.name && contains(filters.name)],
      ["venue LIKE ? ESCAPE '\\'", filters.venue && contains(filters.venue)],
      ['category = ?', filters.category],
      ['starts_at >= ?', filters.from],
      ['starts_at <= ?', filters.to],
      ['price_paise >= ?', filters.minPrice === undefined ? undefined : toPaise(filters.minPrice)],
      ['price_paise <= ?', filters.maxPrice === undefined ? undefined : toPaise(filters.maxPrice)],
    ];
    const active = clauses.filter(([, value]) => value !== undefined);
    return this.select(
      active.map(([clause]) => clause).join(' AND ') || '1',
      active.map(([, value]) => value as SQLInputValue),
    );
  }

  insert(details: EventDetails): Event {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price_paise, seats_available)
         VALUES (@code, @name, @venue, @category, @startsAt, @pricePaise, @seatsAvailable)`,
      )
      .run(toParams(details));
    return { id: Number(lastInsertRowid), ...details };
  }

  update(event: Event): Event {
    const { id, ...details } = event;
    this.db
      .prepare(
        `UPDATE events SET code = @code, name = @name, venue = @venue, category = @category,
           starts_at = @startsAt, price_paise = @pricePaise, seats_available = @seatsAvailable
         WHERE id = @id`,
      )
      .run({ id, ...toParams(details) });
    return event;
  }

  /** Relative update, so concurrent bookings are never overwritten. */
  addSeats(id: number, seats: number): void {
    this.db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(seats, id);
  }

  /**
   * Takes seats only if enough remain. The check and the write are one statement,
   * so two bookings can never oversell an event.
   */
  reserveSeats(id: number, seats: number): boolean {
    const { changes } = this.db
      .prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ? AND seats_available >= ?')
      .run(seats, id, seats);
    return changes === 1;
  }

  softDelete(id: number, now: Date): void {
    this.db.prepare('UPDATE events SET deleted_at = ? WHERE id = ?').run(now.toISOString(), id);
  }

  /** All reads go through here so that soft-deleted events can never leak out. */
  private select(where: string, params: SQLInputValue[]): Event[] {
    const rows = this.db
      .prepare(`SELECT ${COLUMNS} FROM events WHERE deleted_at IS NULL AND ${where} ORDER BY starts_at, id`)
      .all(...params) as unknown as Row[];
    return rows.map(toEvent);
  }
}
