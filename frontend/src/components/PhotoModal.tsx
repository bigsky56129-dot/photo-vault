import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import AuthImage from './AuthImage';
import { Photo } from '@/types';
import { api } from '@/lib/api';
import { originalUrl, thumbUrl, fetchAsObjectUrl } from '@/lib/images';
import { useAuthStore } from '@/store/auth';

interface Props {
  photo: Photo | null;
  onClose: () => void;
}

export default function PhotoModal({ photo, onClose }: Props) {
  const qc = useQueryClient();
  const token = useAuthStore((s) => s.token);
  const [shareUrl, setShareUrl] = useState<string>();
  const { t } = useTranslation();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const favMut = useMutation({
    mutationFn: (fav: boolean) =>
      api.patch(`/photos/${photo!.id}`, { isFavorite: fav }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] }),
  });

  const delMut = useMutation({
    mutationFn: () => api.delete(`/photos/${photo!.id}`),
    onSuccess: () => {
      toast.success(t('photo.movedToTrash'));
      qc.invalidateQueries({ queryKey: ['photos'] });
      onClose();
    },
  });

  const shareMut = useMutation({
    mutationFn: () => api.post('/share', { photoId: photo!.id, expiresInHours: 24 }).then((r) => r.data),
    onSuccess: (data: { url: string }) => {
      setShareUrl(data.url);
      navigator.clipboard?.writeText(data.url);
      toast.success(t('photo.shareCopied'));
    },
  });

  async function download() {
    const url = await fetchAsObjectUrl(originalUrl(photo!.id));
    const a = document.createElement('a');
    a.href = url;
    a.download = photo!.filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-6xl w-full max-h-[95vh] overflow-hidden flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-1 bg-black flex items-center justify-center min-h-[300px]">
          {token ? (
            <AuthImage
              src={originalUrl(photo.id)}
              alt={photo.filename}
              className="max-h-[95vh] max-w-full object-contain"
            />
          ) : (
            <img src={thumbUrl(photo.id)} className="max-h-[95vh] max-w-full object-contain" />
          )}
        </div>
        <aside className="w-full md:w-80 p-5 overflow-y-auto bg-gray-50">
          <h3 className="font-semibold text-lg break-words">{photo.title || photo.filename}</h3>
          {photo.description && <p className="text-sm text-gray-600 mt-2">{photo.description}</p>}
          <dl className="mt-4 text-sm text-gray-700 space-y-1">
            <div><dt className="inline font-medium">{t('photo.size')}: </dt><dd className="inline">{photo.width}×{photo.height}</dd></div>
            <div><dt className="inline font-medium">{t('photo.fileSize')}: </dt><dd className="inline">{(photo.sizeBytes / 1024).toFixed(0)} KB</dd></div>
            <div><dt className="inline font-medium">{t('photo.format')}: </dt><dd className="inline">{photo.mimeType}</dd></div>
            {photo.cameraModel && (
              <div><dt className="inline font-medium">{t('photo.camera')}: </dt><dd className="inline">{photo.cameraMake} {photo.cameraModel}</dd></div>
            )}
            {photo.takenAt && (
              <div><dt className="inline font-medium">{t('photo.takenAt')}: </dt><dd className="inline">{new Date(photo.takenAt).toLocaleString()}</dd></div>
            )}
            <div><dt className="inline font-medium">{t('photo.uploadedAt')}: </dt><dd className="inline">{new Date(photo.createdAt).toLocaleString()}</dd></div>
          </dl>

          {photo.tags && photo.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1">
              {photo.tags.map((t) => (
                <span key={t.tag.id} className="px-2 py-0.5 bg-brand-100 text-brand-700 text-xs rounded-full">
                  #{t.tag.name}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              className="btn-secondary"
              onClick={() => favMut.mutate(!photo.isFavorite)}
              disabled={favMut.isPending}
            >
              {photo.isFavorite ? `★ ${t('photo.unfavorite')}` : `☆ ${t('photo.favorite')}`}
            </button>
            <button className="btn-secondary" onClick={download}>⬇ {t('photo.download')}</button>
            <button className="btn-secondary" onClick={() => shareMut.mutate()} disabled={shareMut.isPending}>
              🔗 {t('photo.share')}
            </button>
            <button className="btn-danger" onClick={() => delMut.mutate()} disabled={delMut.isPending}>
              🗑 {t('photo.delete')}
            </button>
          </div>

          {shareUrl && (
            <p className="mt-3 text-xs text-gray-500 break-all">{t('photo.shareLink')}: {shareUrl}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
