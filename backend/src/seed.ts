/** Creates the admin account and some demo events. Safe to run more than once. */
import bcrypt from 'bcryptjs';
import { config } from './config';
import { openDatabase } from './db/database';
import type { Category } from './domain';
import { EventRepository } from './repositories/eventRepository';
import { UserRepository } from './repositories/userRepository';

const db = openDatabase(config.databasePath);
const users = new UserRepository(db);
const events = new EventRepository(db);

const email = config.adminEmail();
if (!users.findByEmail(email)) {
  users.insert({
    name: 'Box Office Admin',
    email,
    passwordHash: bcrypt.hashSync(config.adminPassword(), 10),
    role: 'admin',
  });
}

const inDays = (days: number, hourUtc: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hourUtc, 30, 0, 0);
  return date.toISOString();
};

const demo: [string, string, string, Category, number, number, number, number][] = [
  // code, name, venue, category, days ahead, UTC hour, price, seats
  ['ROCK-01', 'Monsoon Rock Night', 'Phoenix Arena, Pune', 'concert', 9, 13, 1499, 180],
  ['TECH-26', 'Future of Web Summit', 'Convention Centre, Bengaluru', 'conference', 21, 4, 3200, 320],
  ['CUP-FNL', 'City Cup Final', 'Riverside Stadium, Ahmedabad', 'sports', 14, 12, 850, 6],
  ['PLAY-07', 'The Midnight Monologues', 'Prithvi Stage, Mumbai', 'theatre', 5, 14, 600, 0],
  ['JAZZ-11', 'Jazz by the Lake', 'Lotus Gardens, Udaipur', 'concert', 33, 13, 1100, 90],
  ['COMIC-3', 'Open Mic Marathon', 'The Basement, Delhi', 'other', 3, 14, 299, 45],
];

for (const [code, name, venue, category, days, hour, ticketPrice, seatsAvailable] of demo) {
  if (!events.findByCode(code)) {
    events.insert({ code, name, venue, category, startsAt: inDays(days, hour), ticketPrice, seatsAvailable });
  }
}

console.log(`Seeded ${demo.length} events. Admin account: ${email}`);
db.close();
