import { Router } from 'express';
import { authRequired } from '../middlewares/auth';
import { upload } from '../middlewares/upload';
import { validate } from '../middlewares/validate';
import {
  downloadOriginal,
  getPhoto,
  hardDelete,
  listPhotos,
  listQuerySchema,
  restore,
  softDelete,
  updatePhoto,
  updateSchema,
  uploadPhotos,
} from '../controllers/photo.controller';

const router = Router();
router.use(authRequired);

router.post('/upload', upload.array('files', 30), uploadPhotos);
router.get('/', validate(listQuerySchema, 'query'), listPhotos);
router.get('/:id', getPhoto);
router.patch('/:id', validate(updateSchema), updatePhoto);
router.delete('/:id', softDelete);
router.post('/:id/restore', restore);
router.delete('/:id/permanent', hardDelete);
router.get('/:id/download', downloadOriginal);

export default router;
