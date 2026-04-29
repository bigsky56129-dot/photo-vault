import { Request, Response } from 'express';
import { z } from 'zod';
import crypto from 'node:crypto';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { absolutePath } from '../services/storage.service';
import { NotFound } from '../utils/httpError';

export const createShareSchema = z.object({
  photoId: z.string(),
  expiresInHours: z.number().int().min(1).max(24 * 30).optional(),
});

export async function createShareLink(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const { photoId, expiresInHours } = req.body as z.infer<typeof createShareSchema>;
  const photo = await prisma.photo.findFirst({ where: { id: photoId, ownerId } });
  if (!photo) throw NotFound('Photo not found');

  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = expiresInHours
    ? new Date(Date.now() + expiresInHours * 3600 * 1000)
    : null;

  const link = await prisma.shareLink.create({
    data: { token, ownerId, photoId, expiresAt },
  });

  res.status(201).json({
    ...link,
    url: `${env.PUBLIC_URL}${env.API_PREFIX}/share/${token}`,
    viewUrl: `${env.PUBLIC_URL}${env.API_PREFIX}/share/${token}/file`,
  });
}

export async function getSharedPhoto(req: Request, res: Response) {
  const link = await prisma.shareLink.findUnique({
    where: { token: req.params.token },
    include: {
      photo: {
        select: {
          id: true,
          filename: true,
          width: true,
          height: true,
          mimeType: true,
          createdAt: true,
          title: true,
          description: true,
        },
      },
    },
  });
  if (!link || !link.photo) throw NotFound('Share link not found');
  if (link.expiresAt && link.expiresAt < new Date()) throw NotFound('Share link expired');
  res.json(link.photo);
}

export async function streamSharedFile(req: Request, res: Response) {
  const link = await prisma.shareLink.findUnique({
    where: { token: req.params.token },
    include: { photo: true },
  });
  if (!link || !link.photo) throw NotFound('Share link not found');
  if (link.expiresAt && link.expiresAt < new Date()) throw NotFound('Share link expired');
  res.sendFile(absolutePath(link.photo.storageKey));
}
