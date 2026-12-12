import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { conflict, unauthorized } from '../errors';
import type { Role, User, UserRepository } from '../repositories/userRepository';

/** The identity carried inside a token and attached to authenticated requests. */
export interface AuthUser {
  id: number;
  role: Role;
}

const HASH_ROUNDS = 10;
const TOKEN_LIFETIME = '8h';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
  ) {}

  register(input: { name: string; email: string; password: string }) {
    if (this.users.findByEmail(input.email)) throw conflict('That email is already registered');

    const user = this.users.insert({
      name: input.name,
      email: input.email,
      passwordHash: bcrypt.hashSync(input.password, HASH_ROUNDS),
      role: 'user',
    });
    return this.session(user);
  }

  login(input: { email: string; password: string }) {
    const user = this.users.findByEmail(input.email);
    if (!user || !bcrypt.compareSync(input.password, user.passwordHash)) {
      throw unauthorized('Invalid email or password');
    }
    return this.session(user);
  }

  verify(token: string): AuthUser {
    try {
      const payload = jwt.verify(token, this.jwtSecret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
      return { id: Number(payload.sub), role: payload.role as Role };
    } catch {
      throw unauthorized('Your session is invalid or has expired');
    }
  }

  private session({ id, name, email, role }: User) {
    const token = jwt.sign({ role }, this.jwtSecret, { subject: String(id), expiresIn: TOKEN_LIFETIME });
    return { token, user: { id, name, email, role } };
  }
}
