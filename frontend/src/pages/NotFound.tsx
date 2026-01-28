import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-primary)]">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-[var(--color-primary)]">404</h1>
        <p className="text-2xl text-[var(--color-text-secondary)] mt-4 mb-8">
          页面未找到
        </p>
        <Link to="/" className="btn btn-primary px-8 py-3">
          {t('common.back')}首页
        </Link>
      </div>
    </div>
  );
}
