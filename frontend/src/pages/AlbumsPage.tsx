import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { Album } from '@/types';

export default function AlbumsPage() {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const { data: albums = [], isLoading } = useQuery({
    queryKey: ['albums'],
    queryFn: () => api.get<Album[]>('/albums').then((r) => r.data),
  });

  const createMut = useMutation({
    mutationFn: () => api.post('/albums', { name, description }).then((r) => r.data),
    onSuccess: () => {
      toast.success(t('albums.created'));
      setName('');
      setDescription('');
      qc.invalidateQueries({ queryKey: ['albums'] });
    },
    onError: (err) => {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      toast.error(msg || 'Error');
    },
  });

  const delMut = useMutation({
    mutationFn: (id: string) => api.delete(`/albums/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['albums'] }),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t('albums.headerEmoji')}</h1>

      <form
        className="card p-4 mb-6 flex flex-col sm:flex-row gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) createMut.mutate();
        }}
      >
        <input className="input" placeholder={t('albums.namePlaceholder')} value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" placeholder={t('albums.descriptionPlaceholder')} value={description} onChange={(e) => setDescription(e.target.value)} />
        <button className="btn-primary whitespace-nowrap" disabled={createMut.isPending}>+ {t('albums.create')}</button>
      </form>

      {isLoading ? (
        <p>{t('common.loading')}</p>
      ) : albums.length === 0 ? (
        <p className="text-gray-500">{t('albums.empty')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {albums.map((a) => (
            <div key={a.id} className="card p-4 flex justify-between items-start">
              <div>
                <Link to={`/albums/${a.id}`} className="font-semibold text-brand-700 hover:underline">
                  {a.name}
                </Link>
                {a.description && <p className="text-sm text-gray-600">{a.description}</p>}
                <p className="text-xs text-gray-400 mt-1">
                  {t('albums.photos', { count: a._count?.photos ?? 0 })} · {t('albums.createdAt', { date: new Date(a.createdAt).toLocaleDateString() })}
                </p>
              </div>
              <button
                className="text-rose-600 text-sm"
                onClick={() => confirm(t('albums.confirmDelete', { name: a.name })) && delMut.mutate(a.id)}
              >
                {t('albums.delete')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
