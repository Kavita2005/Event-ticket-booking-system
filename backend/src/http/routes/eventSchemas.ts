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
