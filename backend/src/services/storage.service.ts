import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import exifr from 'exifr';
import crypto from 'node:crypto';
import { nanoid } from 'nanoid';
import { env } from '../config/env';

export interface StoredImage {
  storageKey: string;
  thumbKey: string;
  width: number;
  height: number;
  hash: string;
  exif: Record<string, unknown> | null;
  takenAt: Date | null;
  cameraMake: string | null;
  cameraModel: string | null;
  latitude: number | null;
  longitude: number | null;
}

const ROOT = env.STORAGE_DIR;
const ORIG_DIR = 'original';
const THUMB_DIR = 'thumb';

async function ensureDir(p: string) {
  await fs.mkdir(p, { recursive: true });
}

export async function persistImage(
  ownerId: string,
  buffer: Buffer,
  originalName: string,
): Promise<StoredImage> {
  const id = nanoid(16);
  const ext = (path.extname(originalName) || '.jpg').toLowerCase();
  const safeExt = /^\.(jpe?g|png|webp|gif|avif)$/.test(ext) ? ext : '.jpg';
  const userOrigDir = path.join(ROOT, ORIG_DIR, ownerId);
  const userThumbDir = path.join(ROOT, THUMB_DIR, ownerId);
  await Promise.all([ensureDir(userOrigDir), ensureDir(userThumbDir)]);

  const storageKey = path.posix.join(ORIG_DIR, ownerId, `${id}${safeExt}`);
  const thumbKey = path.posix.join(THUMB_DIR, ownerId, `${id}.webp`);

  // hash for dedupe
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');

  // metadata
  const image = sharp(buffer, { failOn: 'none' }).rotate(); // auto-orient
  const meta = await image.metadata();

  // EXIF
  let exif: Record<string, unknown> | null = null;
  try {
    exif = (await exifr.parse(buffer, { gps: true })) ?? null;
  } catch {
    exif = null;
  }

  // Persist original (re-encoded after rotate to honor orientation)
  await image
    .clone()
    .toFile(path.join(ROOT, storageKey));

  // Thumbnail
  await image
    .clone()
    .resize({ width: 480, height: 480, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(ROOT, thumbKey));

  return {
    storageKey,
    thumbKey,
    width: meta.width ?? 0,
    height: meta.height ?? 0,
    hash,
    exif,
    takenAt: (exif?.DateTimeOriginal as Date | undefined) ?? null,
    cameraMake: (exif?.Make as string | undefined) ?? null,
    cameraModel: (exif?.Model as string | undefined) ?? null,
    latitude: (exif?.latitude as number | undefined) ?? null,
    longitude: (exif?.longitude as number | undefined) ?? null,
  };
}

export function absolutePath(key: string): string {
  // prevent path traversal
  const normalized = path.posix.normalize(key).replace(/^[/\\]+/, '');
  if (normalized.startsWith('..')) throw new Error('Invalid storage key');
  return path.join(ROOT, normalized);
}

export async function deleteFiles(...keys: string[]) {
  await Promise.all(
    keys.map(async (k) => {
      try {
        await fs.unlink(absolutePath(k));
      } catch {
        /* ignore */
      }
    }),
  );
}
