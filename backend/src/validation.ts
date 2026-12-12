import { z } from 'zod';
import { badRequest } from './errors';

/** Parses `input` against `schema`, turning the first problem into a 400 error. */
export function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;

  const [issue] = result.error.issues;
  const field = issue.path.join('.');
  throw badRequest(field ? `${field}: ${issue.message}` : issue.message);
}
