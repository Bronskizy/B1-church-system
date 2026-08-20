import { describe, it, expect } from 'vitest';
import { signJwtToken, verifyJwtToken } from '../src/lib/auth/jwt';
import { hashPassword, verifyPassword } from '../src/lib/auth/password';

describe('Auth & JWT Helper Tests', () => {
  it('should sign and verify JWT tokens correctly', () => {
    const payload = {
      userId: 'user_123',
      email: 'admin@b1church.org',
      churchId: 'church_1',
      roles: ['ADMIN'],
    };

    const token = signJwtToken(payload);
    expect(token).toBeTypeOf('string');
    expect(token.length).toBeGreaterThan(20);

    const decoded = verifyJwtToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe('user_123');
    expect(decoded?.email).toBe('admin@b1church.org');
    expect(decoded?.roles).toContain('ADMIN');
  });

  it('should return null for invalid JWT tokens', () => {
    const invalidToken = 'invalid.jwt.token.string';
    const decoded = verifyJwtToken(invalidToken);
    expect(decoded).toBeNull();
  });

  it('should hash and compare passwords securely', async () => {
    const plainPassword = 'ChurchPassword2026!';
    const hashedPassword = await hashPassword(plainPassword);

    expect(hashedPassword).not.toBe(plainPassword);
    expect(hashedPassword).toContain('$2'); // bcrypt prefix

    const isMatch = await verifyPassword(plainPassword, hashedPassword);
    expect(isMatch).toBe(true);

    const isWrongMatch = await verifyPassword('WrongPassword', hashedPassword);
    expect(isWrongMatch).toBe(false);
  });
});
