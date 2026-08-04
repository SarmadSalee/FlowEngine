import type { NextFunction, Request, Response } from 'express';
import { auth } from '../lib/auth.js';

export interface AuthedRequest extends Request {
  auth?: Awaited<ReturnType<typeof auth.api.getSession>>;
}

/**
 * Auth middleware using Better Auth sessions. Sets req.auth if a valid
 * session exists; optional routes can call `optionalAuth` instead.
 */
export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): Promise<void> {
  const headers = new Headers(req.headers as Record<string, string>);
  const session = await auth.api.getSession({ headers });
  if (!session) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  req.auth = session;
  next();
}

/** Populates req.auth when present but never rejects. */
export async function optionalAuth(req: AuthedRequest, _res: Response, next: NextFunction): Promise<void> {
  const headers = new Headers(req.headers as Record<string, string>);
  req.auth = await auth.api.getSession({ headers }).catch(() => undefined);
  next();
}
