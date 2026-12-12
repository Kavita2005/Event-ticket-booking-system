import { Router } from 'express';
import { z } from 'zod';
import type { AuthService } from '../../services/authService';
import { parse } from '../../validation';

const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address'));

const registration = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

const login = z.object({ email, password: z.string().min(1, 'Password is required') });

export function authRoutes(auth: AuthService): Router {
  const router = Router();
  router.post('/register', (req, res) => {
    res.status(201).json(auth.register(parse(registration, req.body)));
  });
  router.post('/login', (req, res) => {
    res.json(auth.login(parse(login, req.body)));
  });
  return router;
}
