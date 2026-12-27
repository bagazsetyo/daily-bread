import { createHmac } from 'node:crypto';
import { UnauthorizedError } from '../../common/errors/http-error.js';
import { secureCompare } from '../../common/utils/secure-compare.js';
import { env } from '../../config/env.js';
import type { LoginInput } from './auth.schema.js';

const cookieName = 'daily_bread_admin';
const cookiePath = '/api/admin';
const sessionSeconds = 8 * 60 * 60;

function sign(expires: string): string {
  return createHmac('sha256', env.ADMIN_SESSION_SECRET).update(expires).digest('base64url');
}

export const authService = {
  /** Checks the credentials and returns the session cookie. */
  login({ username, password }: LoginInput): string {
    if (!secureCompare(username, env.ADMIN_USERNAME) || !secureCompare(password, env.ADMIN_PASSWORD)) {
      throw new UnauthorizedError('Username atau password salah.');
    }
    const expires = String(Date.now() + sessionSeconds * 1000);
    const secure = env.ADMIN_COOKIE_SECURE ? '; Secure' : '';
    return `${cookieName}=${expires}.${sign(expires)}; HttpOnly; SameSite=Strict; Path=${cookiePath}; Max-Age=${sessionSeconds}${secure}`;
  },

  expiredCookie(): string {
    return `${cookieName}=; HttpOnly; SameSite=Strict; Path=${cookiePath}; Max-Age=0`;
  },

  isAuthenticated(cookieHeader: string | undefined): boolean {
    const cookie = cookieHeader?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${cookieName}=`));
    const value = cookie?.slice(cookieName.length + 1);
    if (!value) return false;
    const [expires, signed, extra] = value.split('.');
    if (!expires || !signed || extra || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
    return secureCompare(signed, sign(expires));
  },
};
