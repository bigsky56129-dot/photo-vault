import multer from 'multer';
import { allowedMime, env } from '../config/env';
import { BadRequest } from '../utils/httpError';

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: {
    fileSize: env.MAX_UPLOAD_SIZE_MB * 1024 * 1024,
    files: 30,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMime.includes(file.mimetype)) {
      return cb(BadRequest(`MIME type not allowed: ${file.mimetype}`));
    }
    cb(null, true);
  },
});
