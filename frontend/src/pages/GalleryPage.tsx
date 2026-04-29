import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PhotoGrid from '@/components/PhotoGrid';

export default function GalleryPage() {
  const [q, setQ] = useState('');
  const [submitted, setSubmitted] = useState('');
  const { t } = useTranslation();

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">{t('gallery.title')}</h1>
        <form
          className="flex gap-2 w-full sm:w-auto"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(q.trim());
          }}
        >
          <input
            className="input sm:w-72"
            placeholder={t('gallery.searchPlaceholder')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn-primary">{t('common.search')}</button>
        </form>
      </div>
      <PhotoGrid params={{ q: submitted || undefined }} />
    </div>
  );
}
