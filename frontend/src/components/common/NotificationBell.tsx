import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { userApi } from '@/api/user';
import { useAuthStore } from '@/store/authStore';

export default function NotificationBell() {
  const { t } = useTranslation();
  const { isAuthenticated, _hasHydrated } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // 只有在 hydration 完成且已认证时才加载通知
    if (!_hasHydrated || !isAuthenticated) {
      return;
    }

    loadUnreadCount();
    // Poll for new notifications every minute
    const interval = setInterval(loadUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [_hasHydrated, isAuthenticated]);

  const loadUnreadCount = async () => {
    try {
      const response = await userApi.getMyNotifications({ page: 1, pageSize: 1 });
      if (response.code === 0) {
        setUnreadCount(response.data.unreadCount || 0);
      }
    } catch (error) {
      // 静默处理错误，不影响用户体验
      console.warn('Failed to load notifications:', error);
    }
  };

  return (
    <Link 
      to="/user/notifications" 
      style={{
        position: 'relative',
        padding: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <svg
        style={{
          width: '24px',
          height: '24px',
          color: 'var(--text-secondary)'
        }}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
      {unreadCount > 0 && (
        <span style={{
          position: 'absolute',
          top: '2px',
          right: '2px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: '18px',
          height: '18px',
          padding: '0 4px',
          fontSize: '11px',
          fontWeight: 'bold',
          color: 'white',
          background: '#ef4444',
          borderRadius: '9px'
        }}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
