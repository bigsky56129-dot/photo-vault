import { Router } from 'express';
import { authRequired } from '../middlewares/auth';
import { listTags } from '../controllers/tag.controller';

const router = Router();
router.use(authRequired);
router.get('/', listTags);
export default router;
