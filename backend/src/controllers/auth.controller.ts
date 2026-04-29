import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { signToken } from '../middlewares/auth';
import { Conflict, Unauthorized } from '../utils/httpError';

export const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_.-]+$/),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  emailOrUsername: z.string().min(3),
  password: z.string().min(1),
});

export async function register(req: Request, res: Response) {
  const { email, username, password } = req.body as z.infer<typeof registerSchema>;
  const exists = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { id: true },
  });
  if (exists) throw Conflict('Email or username already in use');

  const hash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, username, password: hash },
    select: { id: true, email: true, username: true, role: true, avatar: true, createdAt: true },
  });
  const token = signToken({ sub: user.id, username: user.username, role: user.role });
  res.status(201).json({ user, token });
}

export async function login(req: Request, res: Response) {
  const { emailOrUsername, password } = req.body as z.infer<typeof loginSchema>;
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: emailOrUsername }, { username: emailOrUsername }] },
  });
  if (!user) throw Unauthorized('Invalid credentials');
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw Unauthorized('Invalid credentials');

  const token = signToken({ sub: user.id, username: user.username, role: user.role });
  res.json({
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      avatar: user.avatar,
    },
    token,
  });
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.sub },
    select: { id: true, email: true, username: true, role: true, avatar: true, createdAt: true },
  });
  res.json({ user });
}
