import type { Transaction } from '../db/transaction';
import { toPaise } from '../domain';
import { conflict, forbidden, notFound } from '../errors';
import type { Booking, BookingRepository } from '../repositories/bookingRepository';
import type { EventRepository } from '../repositories/eventRepository';

export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly transaction: Transaction,
    private readonly clock: () => Date,
  ) {}

  book(userId: number, eventId: number, tickets: number): Booking {
    return this.transaction(() => {
      const event = this.events.findById(eventId);
      if (!event) throw notFound('Event not found');

      const now = this.clock();
      if (this.hasStarted(event.startsAt, now)) throw conflict('This event has already started');
      if (!this.events.reserveSeats(eventId, tickets)) {
        const left = event.seatsAvailable;
        throw conflict(left === 0 ? 'This event is sold out' : `Only ${left} seats are available`);
      }

      const id = this.bookings.insert({
        userId,
        eventId,
        tickets,
        totalPaise: toPaise(event.ticketPrice) * tickets,
        bookedAt: now.toISOString(),
      });
      return this.bookings.findById(id)!;
    });
  }

  listFor(userId: number): Booking[] {
    return this.bookings.findByUser(userId);
  }

  cancel(userId: number, bookingId: number): Booking {
    return this.transaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw notFound('Booking not found');
      if (booking.userId !== userId) throw forbidden('You can only cancel your own bookings');
      if (booking.status === 'cancelled') throw conflict('This booking is already cancelled');
      if (this.hasStarted(booking.event.startsAt, this.clock())) {
        throw conflict('Bookings cannot be cancelled after the event has started');
      }

      this.bookings.markCancelled(bookingId);
      this.events.addSeats(booking.event.id, booking.tickets);
      return { ...booking, status: 'cancelled' };
    });
  }

  private hasStarted(startsAt: string, now: Date) {
    return new Date(startsAt) <= now;
  }
}
