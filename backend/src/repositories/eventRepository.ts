import type { Db } from '../db/database';
import { Event, EventDetails, toPaise, toRupees } from '../domain';

const COLUMNS = `id, code, name, venue, category, starts_at AS startsAt,
  price_paise AS pricePaise, seats_available AS seatsAvailable`;

type Row = Omit<Event, 'ticketPrice'> & { pricePaise: number };

const toEvent = ({ pricePaise, ...row }: Row): Event => ({ ...row, ticketPrice: toRupees(pricePaise) });
const toParams = ({ ticketPrice, ...details }: EventDetails) => ({
  ...details,
  pricePaise: toPaise(ticketPrice),
});

export class EventRepository {
  constructor(private readonly db: Db) {}

  findByCode(code: string): Event | undefined {
    return this.select('code = ?', [code])[0];
  }

  findUpcoming(now: Date): Event[] {
    return this.select('starts_at > ?', [now.toISOString()]);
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

  /** All reads go through here so that soft-deleted events can never leak out. */
  private select(where: string, params: unknown[]): Event[] {
    const rows = this.db
      .prepare(`SELECT ${COLUMNS} FROM events WHERE deleted_at IS NULL AND ${where} ORDER BY starts_at, id`)
      .all(...params) as Row[];
    return rows.map(toEvent);
  }
}
