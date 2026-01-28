import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getLocalAvatar } from '@/utils/avatars';
import { Link } from 'react-router-dom';
import { userApi } from '@/api/user';
import type { Entry } from '@/api/types';

export default function MyFavorites() {
  const { t } = useTranslation();
  const [favorites, setFavorites] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const response = await userApi.getMyFavorites();
      if (response.code === 0) {
        setFavorites(response.data.list);
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: 'var(--bg-elevated)',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      border: '1px solid var(--border-secondary)'
    }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '24px' }}>
        {t('user.myFavorites')}
      </h2>
      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px 0' }}>
          <div style={{
            width: '32px',
            height: '32px',
            border: '3px solid var(--border-secondary)',
            borderTopColor: 'var(--brand-primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : favorites.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {favorites.map((entry: any) => (
            <Link
              key={entry.id}
              to={`/entry/${entry.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px',
                background: 'var(--bg-secondary)',
                borderRadius: '10px',
                textDecoration: 'none',
                transition: 'all 0.2s'
              }}
            >
              <img
                src={entry.coverImage || getLocalAvatar(entry.title)}
                alt={entry.title}
                style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover' }}
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{entry.title}</h3>
                {entry.summary && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.summary}
                  </p>
                )}
              </div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>👁 {entry.viewCount}</div>
            </Link>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-secondary)' }}>
          {t('user.noFavorites')}
          <Link to="/entries" style={{ display: 'block', marginTop: '12px', color: 'var(--brand-primary)', textDecoration: 'none' }}>
            {t('user.goExplore')}
          </Link>
        </div>
      )}
    </div>
  );
}
