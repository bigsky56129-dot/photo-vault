import { Request, Response } from 'express';
import { prisma } from '../config/db';

export async function listTags(req: Request, res: Response) {
  const ownerId = req.user!.sub;
  const tags = await prisma.tag.findMany({
    where: { ownerId },
    orderBy: { name: 'asc' },
    include: { _count: { select: { photos: true } } },
  });
  res.json(tags);
}
