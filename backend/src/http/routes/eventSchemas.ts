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

/** Query strings send absent filters as "", which should mean "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

/** A bare date means the start (or end) of that day in UTC. */
const boundary = (timeOfDay: string) =>
  z
    .union([z.iso.date(), z.iso.datetime({ offset: true })], 'Use an ISO date or date-time')
    .transform((value) => new Date(value.includes('T') ? value : `${value}T${timeOfDay}Z`).toISOString());

const price = z.coerce.number('Price must be a number').min(0);

export const eventSearch = z
  .object({
    name: optional(z.string().trim()),
    venue: optional(z.string().trim()),
    category: optional(z.enum(CATEGORIES)),
    from: optional(boundary('00:00:00.000')),
    to: optional(boundary('23:59:59.999')),
    minPrice: optional(price),
    maxPrice: optional(price),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'Minimum price cannot exceed maximum price',
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { message: 'Start date cannot be after end date' });

export const seatAddition = z.object({
  seats: z.number('Seats must be a number').int('Seats must be a whole number').min(1).max(1_000_000),
});
