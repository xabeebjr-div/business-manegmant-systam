import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { AuthResult, LoginInput, RegisterInput, SafeUser, User } from '@mba/shared';
import { config } from '../config';
import { AppError } from '../errors';
import { repositories } from '../repositories';
import { auditService } from './auditService';

export function toSafeUser(user: User): SafeUser {
  const { passwordHash: _omit, ...safe } = user;
  return safe;
}

function signToken(user: User): string {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: user.id,
    expiresIn: config.jwtExpiresInSeconds,
  });
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    if (await repositories.users.findByEmail(input.email)) {
      throw new AppError(409, 'EMAIL_TAKEN', 'An account with this email already exists');
    }
    const passwordHash = await bcrypt.hash(input.password, config.bcryptRounds);
    // Public registration always creates Staff; an Admin can promote users in Settings.
    const user = await repositories.users.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'staff',
    });
    await auditService.record(user.id, 'create', 'user', user.id);
    return { token: signToken(user), user: toSafeUser(user) };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await repositories.users.findByEmail(input.email);
    const ok = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !ok) throw new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
    return { token: signToken(user), user: toSafeUser(user) };
  },
};
