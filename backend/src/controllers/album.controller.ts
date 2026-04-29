import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db';
import { Conflict, NotFound } from '../utils/httpError';

export const albumSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(500).optional(),
  coverPhotoId: z.string().optional(),
});

export async function listAlbums(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const albums = await prisma.album.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { photos: true } } },
  });
  res.json(albums);
}

export async function createAlbum(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const data = req.body as z.infer<typeof albumSchema>;
  const exists = await prisma.album.findUnique({
    where: { ownerId_name: { ownerId, name: data.name } },
  });
  if (exists) throw Conflict('Album with this name already exists');
  const album = await prisma.album.create({ data: { ownerId, ...data } });
  res.status(201).json(album);
}

export async function updateAlbum(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const album = await prisma.album.findFirst({ where: { id: req.params.id, ownerId } });
  if (!album) throw NotFound('Album not found');
  const data = req.body as z.infer<typeof albumSchema>;
  const updated = await prisma.album.update({ where: { id: album.id }, data });
  res.json(updated);
}

export async function deleteAlbum(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const album = await prisma.album.findFirst({ where: { id: req.params.id, ownerId } });
  if (!album) throw NotFound('Album not found');
  await prisma.album.delete({ where: { id: album.id } });
  res.status(204).end();
}
