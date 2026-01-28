import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { entryApi } from '@/api/entry';

interface FavoriteButtonProps {
  entryId: number;
  favorited: boolean;
  count: number;
  onFavoriteChange?: (data: { favorited: boolean; favoriteCount: number }) => void;
}

export default function FavoriteButton({
  entryId,
  favorited,
  count,
  onFavoriteChange,
}: FavoriteButtonProps) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    if (!isAuthenticated) {
      alert(t('error.unauthorized'));
      return;
    }

    setLoading(true);
    try {
      if (favorited) {
        const response = await entryApi.removeFavorite(entryId);
        if (response.code === 0) {
          onFavoriteChange?.(response.data);
        }
      } else {
        const response = await entryApi.addFavorite(entryId);
        if (response.code === 0) {
          onFavoriteChange?.(response.data);
        }
      }
    } catch (error) {
      console.error('Favorite toggle failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
        favorited
          ? 'bg-yellow-100 text-yellow-600 border border-yellow-300'
          : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:bg-yellow-50 hover:text-yellow-600 border border-[var(--color-border)]'
      } disabled:opacity-50`}
    >
      <span>{favorited ? '⭐' : '☆'}</span>
      <span>{favorited ? t('entry.favorited') : t('entry.favorite')}</span>
      <span className="font-semibold">{count}</span>
    </button>
  );
}
