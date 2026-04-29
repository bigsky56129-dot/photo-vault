import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';

interface SharedPhoto {
  id: string;
  filename: string;
  width: number;
  height: number;
  title?: string | null;
  description?: string | null;
  createdAt: string;
}

export default function SharePage() {
  const { token } = useParams<{ token: string }>();
  const { t } = useTranslation();
  const { data, isLoading, error } = useQuery({
    queryKey: ['share', token],
    queryFn: () => api.get<SharedPhoto>(`/share/${token}`).then((r) => r.data),
    retry: false,
    enabled: !!token,
  });

  if (isLoading) return <p className="text-center py-12">{t('share.loading')}</p>;
  if (error || !data) return <p className="text-center py-12 text-rose-600">{t('share.invalid')}</p>;

  const fileUrl = `${import.meta.env.VITE_API_URL || '/api'}/share/${token}/file`;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-xl font-bold mb-2">{data.title || data.filename}</h1>
      {data.description && <p className="text-gray-600 mb-4">{data.description}</p>}
      <img src={fileUrl} alt={data.filename} className="w-full rounded-lg shadow" />
      <p className="text-xs text-gray-500 mt-2">
        {t('share.dimensions', { w: data.width, h: data.height, date: new Date(data.createdAt).toLocaleString() })}
      </p>
      <a href={fileUrl} download={data.filename} className="btn-primary mt-4 inline-flex">
        ⬇ {t('share.download')}
      </a>
    </div>
  );
}
