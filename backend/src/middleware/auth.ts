import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { HttpError } from '../utils/HttpError';

export async function protect(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Not authorized, no token');

  let payload: { id: string };
  try {
    payload = jwt.verify(header.slice(7), env.jwtSecret) as { id: string };
  } catch {
    throw new HttpError(401, 'Invalid or expired token');
  }

  const user = await User.findById(payload.id);
  if (!user) throw new HttpError(401, 'User no longer exists');

  req.user = user;
  next();
}

/** Attaches req.user when a valid token is sent, but never rejects the request. */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.slice(7), env.jwtSecret) as { id: string };
      req.user = (await User.findById(payload.id)) ?? undefined;
    } catch {
      // ignore bad tokens on public routes
    }
  }
  next();
}

export function adminOnly(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') throw new HttpError(403, 'Admin access required');
  next();
}
