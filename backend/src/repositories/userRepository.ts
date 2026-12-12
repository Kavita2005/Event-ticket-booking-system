import type { Db } from '../db/database';

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

export class UserRepository {
  constructor(private readonly db: Db) {}

  findByEmail(email: string): User | undefined {
    return this.db
      .prepare('SELECT id, name, email, password_hash AS passwordHash, role FROM users WHERE email = ?')
      .get(email) as unknown as User | undefined;
  }

  insert(user: Omit<User, 'id'>): User {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (@name, @email, @passwordHash, @role)')
      .run(user);
    return { id: Number(lastInsertRowid), ...user };
  }
}
