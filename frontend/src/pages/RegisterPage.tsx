import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const { t } = useTranslation();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { email, username, password });
      setAuth(data.user, data.token);
      toast.success(t('auth.registerSuccess'));
      navigate('/');
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || t('auth.registerFailed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto card p-6 mt-10">
      <h1 className="text-2xl font-bold mb-4">{t('auth.registerTitle')}</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="input" type="email" placeholder={t('auth.email')} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" placeholder={t('auth.username')} value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} />
        <input className="input" type="password" placeholder={t('auth.passwordHint')} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? t('auth.processing') : t('auth.submitRegister')}
        </button>
      </form>
      <p className="text-sm text-gray-600 mt-4">
        {t('auth.haveAccount')} <Link to="/login" className="text-brand-600">{t('nav.signIn')}</Link>
      </p>
    </div>
  );
}
