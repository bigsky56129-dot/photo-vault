import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';

export default function LoginPage() {
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const { t } = useTranslation();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { emailOrUsername, password });
      setAuth(data.user, data.token);
      toast.success(t('auth.loginSuccess'));
      navigate('/');
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || t('auth.loginFailed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto card p-6 mt-10">
      <h1 className="text-2xl font-bold mb-4">{t('auth.loginTitle')}</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          className="input"
          placeholder={t('auth.emailOrUsername')}
          value={emailOrUsername}
          onChange={(e) => setEmailOrUsername(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          placeholder={t('auth.password')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? t('auth.processing') : t('auth.submitLogin')}
        </button>
      </form>
      <p className="text-sm text-gray-600 mt-4">
        {t('auth.noAccount')} <Link to="/register" className="text-brand-600">{t('nav.signUp')}</Link>
      </p>
    </div>
  );
}
