import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile('.env');

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  databasePath: process.env.DATABASE_PATH ?? 'tickets.db',
  jwtSecret: () => required('JWT_SECRET'),
  adminEmail: () => required('ADMIN_EMAIL').toLowerCase(),
  adminPassword: () => required('ADMIN_PASSWORD'),
};
