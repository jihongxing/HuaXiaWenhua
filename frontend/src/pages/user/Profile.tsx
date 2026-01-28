import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { userApi } from '@/api/user';

export default function Profile() {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nickname: user?.nickname || '',
    bio: user?.bio || '',
  });

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await userApi.updateMe(formData);
      if (response.code === 0) {
        updateUser(response.data);
        setEditing(false);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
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
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {t('user.profile')}
        </h2>
        {!editing && (
          <button 
            onClick={() => setEditing(true)} 
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            {t('common.edit')}
          </button>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {t('auth.nickname')}
          </label>
          {editing ? (
            <input
              type="text"
              value={formData.nickname}
              onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid var(--border-primary)',
                borderRadius: '8px',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '0.9375rem',
                boxSizing: 'border-box'
              }}
            />
          ) : (
            <p style={{ color: 'var(--text-primary)' }}>{user?.nickname || '-'}</p>
          )}
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {t('auth.phone')}
          </label>
          <p style={{ color: 'var(--text-primary)' }}>{user?.phone || '-'}</p>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {t('auth.email')}
          </label>
          <p style={{ color: 'var(--text-primary)' }}>{user?.email || '-'}</p>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '8px' }}>
            {t('user.bio')}
          </label>
          {editing ? (
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '1px solid var(--border-primary)',
                borderRadius: '8px',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '0.9375rem',
                resize: 'vertical',
                boxSizing: 'border-box'
              }}
            />
          ) : (
            <p style={{ color: 'var(--text-primary)' }}>{user?.bio || t('user.noBio')}</p>
          )}
        </div>
        {editing && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <button 
              onClick={() => setEditing(false)} 
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: '1px solid var(--border-primary)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontSize: '0.9375rem',
                cursor: 'pointer'
              }}
            >
              {t('common.cancel')}
            </button>
            <button 
              onClick={handleSave} 
              disabled={loading}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--brand-primary)',
                color: '#fff',
                fontSize: '0.9375rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? t('common.loading') : t('common.save')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
