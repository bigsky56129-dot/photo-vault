import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/auth';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-gray-700 hover:bg-gray-200'
    }`;

  return (
    <header className="bg-white border-b sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex items-center gap-4 px-4 h-14">
        <Link to="/" className="font-bold text-lg text-brand-700">
          📷 PhotoVault
        </Link>
        {user && (
          <nav className="flex gap-1">
            <NavLink to="/" end className={link}>{t('nav.all')}</NavLink>
            <NavLink to="/favorites" className={link}>{t('nav.favorites')}</NavLink>
            <NavLink to="/albums" className={link}>{t('nav.albums')}</NavLink>
            <NavLink to="/trash" className={link}>{t('nav.trash')}</NavLink>
            <NavLink to="/upload" className={link}>{t('nav.upload')}</NavLink>
          </nav>
        )}
        <div className="ml-auto flex items-center gap-3">
          <LanguageSwitcher />
          {user ? (
            <>
              <span className="text-sm text-gray-600 hidden sm:inline">@{user.username}</span>
              <button
                className="btn-secondary"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              >
                {t('nav.signOut')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">{t('nav.signIn')}</Link>
              <Link to="/register" className="btn-primary">{t('nav.signUp')}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
