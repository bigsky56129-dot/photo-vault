import { useTranslation } from 'react-i18next';
import PhotoGrid from '@/components/PhotoGrid';

export default function TrashPage() {
  const { t } = useTranslation();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">🗑 {t('trash.title')}</h1>
      <p className="text-sm text-gray-600 mb-4">{t('trash.hint')}</p>
      <PhotoGrid params={{ trashed: 'true' }} emptyText={t('trash.empty')} />
    </div>
  );
}
