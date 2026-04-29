import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGS } from '@/i18n';

const LABEL: Record<string, string> = { en: 'EN', vi: 'VI' };

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);

  return (
    <label className="flex items-center gap-1 text-sm">
      <span className="sr-only">{t('nav.language')}</span>
      <select
        aria-label={t('nav.language')}
        className="bg-transparent border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
        value={current}
        onChange={(e) => i18n.changeLanguage(e.target.value)}
      >
        {SUPPORTED_LANGS.map((lng) => (
          <option key={lng} value={lng}>
            {LABEL[lng] ?? lng.toUpperCase()}
          </option>
        ))}
      </select>
    </label>
  );
}
