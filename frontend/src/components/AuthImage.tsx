import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchAsObjectUrl } from '@/lib/images';

interface Props {
  src: string;
  alt?: string;
  className?: string;
  onClick?: () => void;
}

export default function AuthImage({ src, alt = '', className, onClick }: Props) {
  const { t } = useTranslation();
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    let objUrl: string | undefined;
    setError(false);
    fetchAsObjectUrl(src)
      .then((u) => {
        if (!active) {
          URL.revokeObjectURL(u);
          return;
        }
        objUrl = u;
        setUrl(u);
      })
      .catch(() => active && setError(true));
    return () => {
      active = false;
      if (objUrl) URL.revokeObjectURL(objUrl);
    };
  }, [src]);

  if (error) {
    return (
      <div className={`flex items-center justify-center bg-gray-200 text-gray-500 text-xs ${className || ''}`}>
        {t('photo.loadError')}
      </div>
    );
  }
  if (!url) {
    return <div className={`bg-gray-200 animate-pulse ${className || ''}`} />;
  }
  return <img src={url} alt={alt} className={className} loading="lazy" onClick={onClick} />;
}
