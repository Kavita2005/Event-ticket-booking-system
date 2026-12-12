import type { RequestHandler } from 'express';
import { forbidden, unauthorized } from '../errors';
import type { AuthService, AuthUser } from '../services/authService';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/** Rejects requests without a valid bearer token and records who is calling. */
export const authenticate =
  (auth: AuthService): RequestHandler =>
  (req, _res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw unauthorized('Please log in to continue');
    req.user = auth.verify(token);
    next();
  };

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw forbidden('Only administrators can do that');
  next();
};
