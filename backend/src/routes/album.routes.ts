import { Router } from 'express';
import { authRequired } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import {
  albumSchema,
  createAlbum,
  deleteAlbum,
  listAlbums,
  updateAlbum,
} from '../controllers/album.controller';

const router = Router();
router.use(authRequired);

router.get('/', listAlbums);
router.post('/', validate(albumSchema), createAlbum);
router.patch('/:id', validate(albumSchema), updateAlbum);
router.delete('/:id', deleteAlbum);

export default router;
