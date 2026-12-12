import { notFound } from '../errors';

/** Route ids must be positive integers; anything else cannot name a resource. */
export function idParam(value: unknown, resource: string): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw notFound(`${resource} not found`);
  return id;
}
