import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';

export default function AdminLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, _hasHydrated } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // 只有在 hydration 完成后才检查认证状态
    if (!_hasHydrated) return;
    
    if (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'reviewer')) {
      navigate('/login');
    }
  }, [_hasHydrated, isAuthenticated, user, navigate]);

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

  const menuItems = [
    { path: '/admin', label: '数据概览', icon: '📊', exact: true },
    { path: '/admin/reviews', label: '内容审核', icon: '📝' },
    { path: '/admin/reports', label: '举报管理', icon: '🚨' },
    { path: '/admin/users', label: '用户管理', icon: '👥', adminOnly: true },
  ];

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const filteredMenuItems = menuItems.filter(
    item => !item.adminOnly || user?.role === 'admin'
  );

  const handleMenuClick = () => {
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-secondary)' }}>
      {/* Top Bar */}
      <header style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '4rem',
        backgroundColor: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-primary)',
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', padding: '0 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ padding: '0.5rem', borderRadius: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer' }}
            >
              <svg style={{ width: '1.5rem', height: '1.5rem' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link to="/admin" style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--brand-primary)', textDecoration: 'none' }}>
              管理后台
            </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textDecoration: 'none' }}>
              返回前台
            </Link>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: isMobile ? 'none' : 'inline' }}>
              {user?.nickname} ({user?.role === 'admin' ? '管理员' : '审核员'})
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 40
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          top: '4rem',
          left: 0,
          bottom: 0,
          width: '16rem',
          backgroundColor: 'var(--bg-primary)',
          borderRight: '1px solid var(--border-primary)',
          transition: 'transform 0.2s',
          zIndex: 45,
          transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)'
        }}
      >
        <nav style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filteredMenuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={handleMenuClick}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '0.5rem',
                textDecoration: 'none',
                transition: 'background-color 0.2s',
                backgroundColor: isActive(item.path, item.exact) ? 'var(--brand-primary)' : 'transparent',
                color: isActive(item.path, item.exact) ? 'white' : 'var(--text-secondary)'
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main
        style={{
          paddingTop: '4rem',
          transition: 'margin-left 0.2s',
          marginLeft: sidebarOpen && !isMobile ? '16rem' : 0
        }}
      >
        <div style={{ padding: '1.5rem' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
