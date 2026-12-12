import cors from 'cors';
import express from 'express';
import type { Db } from './db/database';
import { errorHandler } from './http/errorHandler';
import { authRoutes } from './http/routes/authRoutes';
import { UserRepository } from './repositories/userRepository';
import { AuthService } from './services/authService';

export interface AppDependencies {
  db: Db;
  jwtSecret: string;
  /** Injectable so that time-based rules can be tested deterministically. */
  clock?: () => Date;
}

/** Composition root: wires repositories into services and services into routes. */
export function createApp({ db, jwtSecret }: AppDependencies) {
  const auth = new AuthService(new UserRepository(db), jwtSecret);

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(auth));
  app.use(errorHandler);
  return app;
}
