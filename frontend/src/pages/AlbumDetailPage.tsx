import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PhotoGrid from '@/components/PhotoGrid';

export default function AlbumDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  return (
    <div>
      <Link to="/albums" className="text-sm text-brand-600">← {t('albums.backAll')}</Link>
      <h1 className="text-2xl font-bold my-3">{t('albums.title')}</h1>
      <PhotoGrid params={{ albumId: id }} emptyText={t('albums.albumEmpty')} />
    </div>
  );
}
