import cors from 'cors';
import express from 'express';
import type { Db } from './db/database';
import { transactionFor } from './db/transaction';
import { authenticate } from './http/authenticate';
import { errorHandler } from './http/errorHandler';
import { authRoutes } from './http/routes/authRoutes';
import { bookingRoutes, eventBookingRoutes } from './http/routes/bookingRoutes';
import { eventRoutes } from './http/routes/eventRoutes';
import { BookingRepository } from './repositories/bookingRepository';
import { EventRepository } from './repositories/eventRepository';
import { UserRepository } from './repositories/userRepository';
import { AuthService } from './services/authService';
import { BookingService } from './services/bookingService';
import { EventService } from './services/eventService';

export interface AppDependencies {
  db: Db;
  jwtSecret: string;
  /** Injectable so that time-based rules can be tested deterministically. */
  clock?: () => Date;
}

/** Composition root: wires repositories into services and services into routes. */
export function createApp({ db, jwtSecret, clock = () => new Date() }: AppDependencies) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);
  const eventRepository = new EventRepository(db);
  const bookingRepository = new BookingRepository(db);
  const transaction = transactionFor(db);
  const events = new EventService(eventRepository, bookingRepository, transaction, clock);
  const bookings = new BookingService(bookingRepository, eventRepository, transaction, clock);

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', authenticate(auth), eventRoutes(events), eventBookingRoutes(bookings));
  app.use('/api/bookings', authenticate(auth), bookingRoutes(bookings));
  app.use(errorHandler);
  return app;
}
