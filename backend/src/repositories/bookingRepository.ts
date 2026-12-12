import type { Db } from '../db/database';
import { toRupees } from '../domain';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  userId: number;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
  /** Read even for deleted events, so that history stays meaningful. */
  event: { id: number; code: string; name: string; venue: string; startsAt: string };
}

interface Row {
  id: number;
  userId: number;
  tickets: number;
  totalPaise: number;
  bookedAt: string;
  status: BookingStatus;
  eventId: number;
  code: string;
  name: string;
  venue: string;
  startsAt: string;
}

const SELECT = `
  SELECT b.id, b.user_id AS userId, b.tickets, b.total_paise AS totalPaise, b.booked_at AS bookedAt,
         b.status, e.id AS eventId, e.code, e.name, e.venue, e.starts_at AS startsAt
  FROM bookings b JOIN events e ON e.id = b.event_id`;

const toBooking = ({ totalPaise, eventId, code, name, venue, startsAt, ...booking }: Row): Booking => ({
  ...booking,
  totalPrice: toRupees(totalPaise),
  event: { id: eventId, code, name, venue, startsAt },
});

export class BookingRepository {
  constructor(private readonly db: Db) {}

  findById(id: number): Booking | undefined {
    const row = this.db.prepare(`${SELECT} WHERE b.id = ?`).get(id) as unknown as Row | undefined;
    return row && toBooking(row);
  }

  findByUser(userId: number): Booking[] {
    const rows = this.db
      .prepare(`${SELECT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as unknown as Row[];
    return rows.map(toBooking);
  }

  insert(booking: { userId: number; eventId: number; tickets: number; totalPaise: number; bookedAt: string }): number {
    const { lastInsertRowid } = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, total_paise, booked_at)
         VALUES (@userId, @eventId, @tickets, @totalPaise, @bookedAt)`,
      )
      .run(booking);
    return Number(lastInsertRowid);
  }

  markCancelled(id: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(id);
  }

  cancelAllForEvent(eventId: number): void {
    this.db.prepare("UPDATE bookings SET status = 'cancelled' WHERE event_id = ?").run(eventId);
  }
}
