import { z } from 'zod';
import { CATEGORIES } from '../../domain';

const text = (label: string, max = 120) => z.string().trim().min(1, `${label} is required`).max(max);

export const eventDetails = z.object({
  // Codes are stored upper-cased, which makes uniqueness case-insensitive.
  code: text('Event code', 30).transform((code) => code.toUpperCase()),
  name: text('Name'),
  venue: text('Venue'),
  category: z.enum(CATEGORIES),
  startsAt: z.iso
    .datetime({ offset: true, message: 'Use an ISO date and time with a time zone' })
    .transform((value) => new Date(value).toISOString()),
  ticketPrice: z.number().min(0).max(10_000_000).multipleOf(0.01),
  seatsAvailable: z.number().int().min(0).max(1_000_000),
});

export const eventChanges = eventDetails
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, 'Provide at least one field to update');

export const seatAddition = z.object({
  seats: z.number('Seats must be a number').int('Seats must be a whole number').min(1).max(1_000_000),
});
