import { Router } from 'express';
import { z } from 'zod';
import type { BookingService } from '../../services/bookingService';
import { parse } from '../../validation';
import { idParam } from '../params';

const ticketRequest = z.object({
  tickets: z
    .number('Tickets must be a number')
    .int('Tickets must be a whole number')
    .min(1, 'Book at least 1 ticket'),
});

/** `POST /api/events/:id/book` lives under events but belongs to the booking domain. */
export function eventBookingRoutes(bookings: BookingService): Router {
  const router = Router();
  router.post('/:id/book', (req, res) => {
    const eventId = idParam(req.params.id, 'Event');
    const { tickets } = parse(ticketRequest, req.body);
    res.status(201).json(bookings.book(req.user!.id, eventId, tickets));
  });
  return router;
}

export function bookingRoutes(bookings: BookingService): Router {
  const router = Router();
  router.get('/me', (req, res) => {
    res.json(bookings.listFor(req.user!.id));
  });
  router.post('/:id/cancel', (req, res) => {
    res.json(bookings.cancel(req.user!.id, idParam(req.params.id, 'Booking')));
  });
  return router;
}
