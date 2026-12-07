import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { User, toPublicUser, type UserDocument } from '../models/User';
import { HttpError } from '../utils/HttpError';

const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

function signToken(user: UserDocument) {
  return jwt.sign({ id: user.id }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body);
  if (await User.exists({ email: data.email.toLowerCase() })) {
    throw new HttpError(409, 'Email is already registered');
  }
  const user = await User.create(data);
  res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
}

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body);
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  res.json({ token: signToken(user), user: toPublicUser(user) });
}

export async function me(req: Request, res: Response) {
  res.json({ user: toPublicUser(req.user!) });
}
