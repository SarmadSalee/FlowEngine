import { Router } from 'express';
import type { Request, Response } from 'express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { toNodeHandler } from 'better-auth/node';
import { auth } from '../lib/auth.js';

export const authRouter: Router = Router();

const authNodeHandler = toNodeHandler(auth);

// Better Auth handler mounted under /api/auth
authRouter.all('/**', (req: Request, res: Response) => {
  void authNodeHandler(req as unknown as IncomingMessage, res as unknown as ServerResponse);
});
