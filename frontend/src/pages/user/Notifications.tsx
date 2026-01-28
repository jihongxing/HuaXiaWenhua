import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { userApi } from '@/api/user';
import type { Notification } from '@/api/types';

export default function Notifications() {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const response = await userApi.getMyNotifications();
      if (response.code === 0) {
        setNotifications(response.data.list);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await userApi.markNotificationsRead();
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const getNotificationLink = (notification: Notification) => {
    if (notification.referenceType === 'entry') {
      return `/entry/${notification.referenceId}`;
    }
    return '#';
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
          {t('user.notifications')}
        </h2>
        {notifications.some(n => !n.isRead) && (
          <button 
            onClick={handleMarkAllRead} 
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              color: 'var(--brand-primary)',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}
          >
            {t('user.markAllRead')}
          </button>
        )}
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
      ) : notifications.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {notifications.map((notification) => (
            <Link
              key={notification.id}
              to={getNotificationLink(notification)}
              style={{
                display: 'block',
                padding: '16px',
                borderRadius: '10px',
                textDecoration: 'none',
                transition: 'all 0.2s',
                background: notification.isRead ? 'var(--bg-secondary)' : 'rgba(196, 30, 58, 0.05)',
                borderLeft: notification.isRead ? 'none' : '4px solid var(--brand-primary)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                    {notification.title}
                  </h3>
                  {notification.content && (
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {notification.content}
                    </p>
                  )}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', flexShrink: 0 }}>
                  {new Date(notification.createdAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-secondary)' }}>
          {t('user.noNotifications')}
        </div>
      )}
    </div>
  );
}
