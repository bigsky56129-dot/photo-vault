import { Router } from 'express';
import { authRequired } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  createShareLink,
  createShareSchema,
  getSharedPhoto,
  streamSharedFile,
} from '../controllers/share.controller';

const router = Router();

// Public endpoints (no auth)
router.get('/:token', getSharedPhoto);
router.get('/:token/file', streamSharedFile);

// Authed endpoint to create a share link
router.post('/', authRequired, validate(createShareSchema), createShareLink);

export default router;
