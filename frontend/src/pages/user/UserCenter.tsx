import { Outlet, NavLink, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getUserAvatar } from '@/utils/avatars';
import { Header, Footer } from '@/components/common';
import { useAuthStore } from '@/store/authStore';

export default function UserCenter() {
  const { t } = useTranslation();
  const { isAuthenticated, user, _hasHydrated } = useAuthStore();

  // 等待 hydration 完成
  if (!_hasHydrated) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid var(--border-secondary)',
          borderTopColor: 'var(--brand-primary)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { path: '/user/profile', label: t('user.profile'), icon: '👤' },
    { path: '/user/entries', label: t('user.myEntries'), icon: '📝' },
    { path: '/user/favorites', label: t('user.myFavorites'), icon: '⭐' },
    { path: '/user/notifications', label: t('user.notifications'), icon: '🔔' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      <main style={{ flex: 1, maxWidth: '1200px', margin: '0 auto', padding: '32px 16px', width: '100%' }}>
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          {/* Sidebar */}
          <div style={{ flex: '0 0 280px', minWidth: '250px' }}>
            <div style={{
              background: 'var(--bg-elevated)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              border: '1px solid var(--border-secondary)'
            }}>
              {/* User Info */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <img
                  src={getUserAvatar(user?.avatar, user?.nickname || user?.phone || 'user')}
                  alt={user?.nickname}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    margin: '0 auto 12px',
                    objectFit: 'cover',
                    border: '3px solid var(--border-secondary)'
                  }}
                />
                <h2 style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '1.125rem' }}>
                  {user?.nickname}
                </h2>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {t('user.level')} {user?.level} · {user?.points} {t('user.points')}
                </p>
              </div>
              {/* Navigation */}
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                      background: isActive ? 'var(--brand-primary)' : 'transparent',
                      color: isActive ? '#fff' : 'var(--text-secondary)',
                      fontWeight: isActive ? 500 : 400
                    })}
                  >
                    <span style={{ fontSize: '1.125rem' }}>{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </div>
          {/* Content */}
          <div style={{ flex: 1, minWidth: '300px' }}>
            <Outlet />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
