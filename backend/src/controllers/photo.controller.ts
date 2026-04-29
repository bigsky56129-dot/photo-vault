import { Request, Response } from 'express';
import { z } from 'zod';
import path from 'node:path';
import { prisma } from '../config/db';
import { absolutePath, deleteFiles, persistImage } from '../services/storage.service';
import { BadRequest, NotFound } from '../utils/httpError';

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
  q: z.string().trim().optional(),
  albumId: z.string().optional(),
  tag: z.string().optional(),
  favorite: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  trashed: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

export async function uploadPhotos(req: Request, res: Response) {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) throw BadRequest('No files uploaded');
  const ownerId = req.user!.sub;
  const albumId = (req.body?.albumId as string | undefined) || null;

  const created = await Promise.all(
    files.map(async (f) => {
      const stored = await persistImage(ownerId, f.buffer, f.originalname);
      return prisma.photo.create({
        data: {
          ownerId,
          albumId: albumId || null,
          filename: f.originalname,
          mimeType: f.mimetype,
          sizeBytes: f.size,
          storageKey: stored.storageKey,
          thumbKey: stored.thumbKey,
          width: stored.width,
          height: stored.height,
          hash: stored.hash,
          exif: stored.exif as object | null,
          takenAt: stored.takenAt,
          cameraMake: stored.cameraMake,
          cameraModel: stored.cameraModel,
          latitude: stored.latitude,
          longitude: stored.longitude,
        },
      });
    }),
  );
  res.status(201).json({ count: created.length, photos: created });
}

export async function listPhotos(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const { page, pageSize, q, albumId, tag, favorite, trashed } = req.query as unknown as z.infer<
    typeof listQuerySchema
  >;

  const where: Record<string, unknown> = {
    ownerId,
    deletedAt: trashed ? { not: null } : null,
  };
  if (albumId) where.albumId = albumId;
  if (favorite !== undefined) where.isFavorite = favorite;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { filename: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (tag) {
    where.tags = { some: { tag: { name: { equals: tag, mode: 'insensitive' } } } };
  }

  const [total, items] = await Promise.all([
    prisma.photo.count({ where }),
    prisma.photo.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { tags: { include: { tag: true } }, album: true },
    }),
  ]);

  res.json({ page, pageSize, total, items });
}

export async function getPhoto(req: Request, res: Response) {
  const photo = await prisma.photo.findFirst({
    where: { id: req.params.id, ownerId: req.user!.sub },
    include: { tags: { include: { tag: true } }, album: true },
  });
  if (!photo) throw NotFound('Photo not found');
  res.json(photo);
}

export const updateSchema = z.object({
  title: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  isFavorite: z.boolean().optional(),
  albumId: z.string().nullable().optional(),
  tags: z.array(z.string().min(1).max(40)).optional(),
});

export async function updatePhoto(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const photo = await prisma.photo.findFirst({ where: { id: req.params.id, ownerId } });
  if (!photo) throw NotFound('Photo not found');

  const body = req.body as z.infer<typeof updateSchema>;
  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = body.title;
  if (body.description !== undefined) data.description = body.description;
  if (body.isFavorite !== undefined) data.isFavorite = body.isFavorite;
  if (body.albumId !== undefined) data.albumId = body.albumId;

  await prisma.photo.update({ where: { id: photo.id }, data });

  if (body.tags) {
    // sync tags
    const tagRecords = await Promise.all(
      body.tags.map((name) =>
        prisma.tag.upsert({
          where: { ownerId_name: { ownerId, name } },
          update: {},
          create: { ownerId, name },
        }),
      ),
    );
    await prisma.photoTag.deleteMany({ where: { photoId: photo.id } });
    await prisma.photoTag.createMany({
      data: tagRecords.map((t) => ({ photoId: photo.id, tagId: t.id })),
      skipDuplicates: true,
    });
  }

  const updated = await prisma.photo.findUnique({
    where: { id: photo.id },
    include: { tags: { include: { tag: true } }, album: true },
  });
  res.json(updated);
}

export async function softDelete(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const photo = await prisma.photo.findFirst({ where: { id: req.params.id, ownerId } });
  if (!photo) throw NotFound('Photo not found');
  await prisma.photo.update({ where: { id: photo.id }, data: { deletedAt: new Date() } });
  res.status(204).end();
}

export async function restore(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const photo = await prisma.photo.findFirst({ where: { id: req.params.id, ownerId } });
  if (!photo) throw NotFound('Photo not found');
  await prisma.photo.update({ where: { id: photo.id }, data: { deletedAt: null } });
  res.status(204).end();
}

export async function hardDelete(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const photo = await prisma.photo.findFirst({ where: { id: req.params.id, ownerId } });
  if (!photo) throw NotFound('Photo not found');
  await deleteFiles(photo.storageKey, photo.thumbKey);
  await prisma.photo.delete({ where: { id: photo.id } });
  res.status(204).end();
}

export async function downloadOriginal(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const photo = await prisma.photo.findFirst({ where: { id: req.params.id, ownerId } });
  if (!photo) throw NotFound('Photo not found');
  res.download(absolutePath(photo.storageKey), photo.filename || path.basename(photo.storageKey));
}
