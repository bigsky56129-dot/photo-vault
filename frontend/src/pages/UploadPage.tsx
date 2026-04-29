import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { Album } from '@/types';

interface FileItem {
  file: File;
  preview: string;
}

export default function UploadPage() {
  const [items, setItems] = useState<FileItem[]>([]);
  const [albumId, setAlbumId] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { data: albums = [] } = useQuery({
    queryKey: ['albums'],
    queryFn: () => api.get<Album[]>('/albums').then((r) => r.data),
  });

  const onDrop = useCallback((accepted: File[]) => {
    setItems((prev) => [
      ...prev,
      ...accepted.map((f) => ({ file: f, preview: URL.createObjectURL(f) })),
    ]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'],
    },
    multiple: true,
  });

  const uploadMut = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      items.forEach((it) => fd.append('files', it.file));
      if (albumId) fd.append('albumId', albumId);
      return api.post('/photos/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });
    },
    onSuccess: () => {
      toast.success(t('upload.uploaded', { count: items.length }));
      items.forEach((it) => URL.revokeObjectURL(it.preview));
      setItems([]);
      setProgress(null);
      qc.invalidateQueries({ queryKey: ['photos'] });
      navigate('/');
    },
    onError: (err) => {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || t('upload.uploadFailed'));
      setProgress(null);
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">⬆ {t('upload.title')}</h1>

      <div
        {...getRootProps()}
        className={`card p-8 text-center cursor-pointer border-2 border-dashed transition ${
          isDragActive ? 'border-brand-500 bg-brand-50' : 'border-gray-300'
        }`}
      >
        <input {...getInputProps()} />
        <p className="text-lg font-medium">
          {isDragActive ? t('upload.dropActive') : t('upload.dropIdle')}
        </p>
        <p className="text-sm text-gray-500 mt-1">{t('upload.support')}</p>
      </div>

      {items.length > 0 && (
        <>
          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <label className="text-sm">{t('upload.addToAlbum')}</label>
            <select className="input w-auto" value={albumId} onChange={(e) => setAlbumId(e.target.value)}>
              <option value="">{t('upload.noAlbum')}</option>
              {albums.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
            {items.map((it, idx) => (
              <div key={idx} className="relative aspect-square bg-gray-100 rounded overflow-hidden">
                <img src={it.preview} className="w-full h-full object-cover" />
                <button
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white text-xs"
                  onClick={() => {
                    URL.revokeObjectURL(it.preview);
                    setItems((p) => p.filter((_, i) => i !== idx));
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {progress !== null && (
            <div className="w-full bg-gray-200 rounded h-2 mt-4">
              <div className="bg-brand-600 h-2 rounded" style={{ width: `${progress}%` }} />
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button className="btn-primary" disabled={uploadMut.isPending} onClick={() => uploadMut.mutate()}>
              {uploadMut.isPending
                ? t('upload.uploading', { percent: progress ?? 0 })
                : t('upload.uploadButton', { count: items.length })}
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                items.forEach((it) => URL.revokeObjectURL(it.preview));
                setItems([]);
              }}
            >
              {t('upload.clearAll')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
