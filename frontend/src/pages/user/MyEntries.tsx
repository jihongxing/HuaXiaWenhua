import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { userApi } from '@/api/user';
import type { Entry } from '@/api/types';

export default function MyEntries() {
  const { t } = useTranslation();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    loadEntries();
  }, [status]);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const response = await userApi.getMyEntries({ status: status || undefined });
      if (response.code === 0 && response.data) {
        // 处理双层 data 包装
        const data = (response.data as any).data || response.data;
        setEntries(data.list || []);
      }
    } catch (error) {
      console.error('Failed to load entries:', error);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (reviewStatus: string) => {
    const styles: Record<string, { bg: string; color: string }> = {
      pending: { bg: 'rgba(250, 173, 20, 0.1)', color: '#faad14' },
      approved: { bg: 'rgba(82, 196, 26, 0.1)', color: '#52c41a' },
      rejected: { bg: 'rgba(255, 77, 79, 0.1)', color: '#ff4d4f' },
      revision: { bg: 'rgba(24, 144, 255, 0.1)', color: '#1890ff' },
    };
    const labels: Record<string, string> = {
      pending: t('user.pending'),
      approved: t('user.approved'),
      rejected: t('user.rejected'),
      revision: t('user.revision'),
    };
    const style = styles[reviewStatus] || { bg: 'var(--bg-secondary)', color: 'var(--text-secondary)' };
    return (
      <span style={{
        padding: '4px 10px',
        borderRadius: '4px',
        fontSize: '0.75rem',
        background: style.bg,
        color: style.color
      }}>
        {labels[reviewStatus] || reviewStatus}
      </span>
    );
  };

  return (
    <div style={{
      background: 'var(--bg-elevated)',
      borderRadius: '16px',
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      border: '1px solid var(--border-secondary)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {t('user.myEntries')}
        </h2>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          style={{
            padding: '8px 12px',
            border: '1px solid var(--border-primary)',
            borderRadius: '8px',
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            fontSize: '0.875rem'
          }}
        >
          <option value="">{t('user.allStatus')}</option>
          <option value="pending">{t('user.pending')}</option>
          <option value="approved">{t('user.approved')}</option>
          <option value="rejected">{t('user.rejected')}</option>
        </select>
      </div>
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
      ) : entries.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {entries.map((entry: any) => (
            <div 
              key={entry.id} 
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                background: 'var(--bg-secondary)',
                borderRadius: '10px'
              }}
            >
              <div>
                <Link 
                  to={`/entry/${entry.id}`} 
                  style={{ 
                    fontWeight: 500, 
                    color: 'var(--text-primary)', 
                    textDecoration: 'none'
                  }}
                >
                  {entry.title}
                </Link>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {new Date(entry.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {getStatusBadge(entry.reviewStatus)}
                <Link 
                  to={`/entry/${entry.id}/edit`} 
                  style={{ 
                    fontSize: '0.875rem', 
                    color: 'var(--brand-primary)',
                    textDecoration: 'none'
                  }}
                >
                  {t('common.edit')}
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-secondary)' }}>
          {t('user.noEntries')}
          <Link 
            to="/contribute" 
            style={{ 
              display: 'block', 
              marginTop: '12px', 
              color: 'var(--brand-primary)',
              textDecoration: 'none'
            }}
          >
            {t('user.goContribute')}
          </Link>
        </div>
      )}
    </div>
  );
}
