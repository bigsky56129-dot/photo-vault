import { useTranslation } from 'react-i18next';
import PhotoGrid from '@/components/PhotoGrid';

export default function FavoritesPage() {
  const { t } = useTranslation();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">★ {t('favorites.title')}</h1>
      <PhotoGrid params={{ favorite: 'true' }} emptyText={t('favorites.empty')} />
    </div>
  );
}
