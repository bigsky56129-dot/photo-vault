import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import AuthImage from './AuthImage';
import PhotoModal from './PhotoModal';
import { api } from '@/lib/api';
import { thumbUrl } from '@/lib/images';
import { Photo, PhotoListResponse } from '@/types';

interface Props {
  params?: Record<string, string | number | boolean | undefined>;
  emptyText?: string;
}

export default function PhotoGrid({ params = {}, emptyText }: Props) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<Photo | null>(null);
  const pageSize = 24;

  const { data, isLoading } = useQuery({
    queryKey: ['photos', { ...params, page, pageSize }],
    queryFn: () =>
      api
        .get<PhotoListResponse>('/photos', { params: { ...params, page, pageSize } })
        .then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="aspect-square bg-gray-200 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data?.items.length) {
    return <p className="text-center text-gray-500 py-12">{emptyText ?? t('gallery.empty')}</p>;
  }

  const totalPages = Math.ceil(data.total / pageSize);

  return (
    <>
      <div className="masonry">
        {data.items.map((p) => (
          <div
            key={p.id}
            className="relative cursor-pointer group rounded-lg overflow-hidden bg-gray-100"
            onClick={() => setActive(p)}
          >
            <AuthImage
              src={thumbUrl(p.id)}
              alt={p.filename}
              className="w-full h-auto block group-hover:opacity-90 transition"
            />
            {p.isFavorite && (
              <span className="absolute top-2 right-2 text-yellow-400 text-lg drop-shadow">★</span>
            )}
            <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/60 to-transparent text-white text-xs opacity-0 group-hover:opacity-100 transition">
              {p.title || p.filename}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button className="btn-secondary" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            ← {t('common.previous')}
          </button>
          <span className="text-sm text-gray-600">
            {t('common.page')} {page} / {totalPages} · {t('common.photoCount', { count: data.total })}
          </span>
          <button
            className="btn-secondary"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            {t('common.next')} →
          </button>
        </div>
      )}

      <PhotoModal photo={active} onClose={() => setActive(null)} />
    </>
  );
}
