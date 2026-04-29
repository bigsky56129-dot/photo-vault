import { NextFunction, Request, Response, Router } from 'express';
import path from 'node:path';
import { authRequired } from '../middlewares/auth';
import { prisma } from '../config/db';
import { absolutePath } from '../services/storage.service';
import { NotFound } from '../utils/httpError';
import authRoutes from './auth.routes';
import photoRoutes from './photo.routes';
import albumRoutes from './album.routes';
import tagRoutes from './tag.routes';
import shareRoutes from './share.routes';

const router = Router();

router.get('/health', (_req, res) =>
  res.json({ ok: true, time: new Date().toISOString() }),
);

router.use('/auth', authRoutes);
router.use('/photos', photoRoutes);
router.use('/albums', albumRoutes);
router.use('/tags', tagRoutes);
router.use('/share', shareRoutes);

// Authenticated streaming of original/thumbnail by photo id
router.get(
  '/files/:id/:variant(thumb|original)',
  authRequired,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const photo = await prisma.photo.findFirst({
        where: { id: req.params.id, ownerId: req.user!.sub },
      });
      if (!photo) throw NotFound('Photo not found');
      const key = req.params.variant === 'thumb' ? photo.thumbKey : photo.storageKey;
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.sendFile(absolutePath(key), (err) => {
        if (err) next(err);
      });
    } catch (e) {
      next(e);
    }
    return;
  },
);

// Avoid unused-import warning for path in some configs
void path;

export default router;
