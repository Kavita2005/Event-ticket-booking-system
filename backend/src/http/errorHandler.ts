import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors';

/** Turns thrown errors into `{ error }` JSON without leaking internals. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message });
  } else if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body must be valid JSON' });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong' });
  }
};
