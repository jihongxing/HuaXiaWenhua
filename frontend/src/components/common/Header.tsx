import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getUserAvatar } from '@/utils/avatars';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import NotificationBell from './NotificationBell';

// 语言选项
const languages = [
  { code: 'zh-CN', name: '简体中文', flag: '🇨🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
];

export default function Header() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, _hasHydrated } = useAuthStore();
  const { theme, setTheme, fontSize, setFontSize, language, setLanguage } = useSettingsStore();
  
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  
  const settingsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettingsMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setShowUserMenu(false);
  };

  const handleLanguageChange = (code: string) => {
    setLanguage(code as any);
    i18n.changeLanguage(code);
  };

  const currentLang = languages.find(l => l.code === language) || languages[0];

  return (
    <header 
      style={{ 
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-secondary)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
          {/* Logo */}
          <Link 
            to="/" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              textDecoration: 'none',
              flexShrink: 0
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>🏮</span>
            <span style={{ 
              fontSize: '1.125rem', 
              fontWeight: 700, 
              color: 'var(--brand-primary)',
              fontFamily: 'var(--font-family-heading)'
            }}>
              华夏微观
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav style={{ alignItems: 'center', gap: '32px', display: 'none' }} className="desktop-nav">
            <style>{`@media (min-width: 768px) { .desktop-nav { display: flex !important; } }`}</style>
            <Link to="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.2s' }}>
              {t('nav.home')}
            </Link>
            <Link to="/entries" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.2s' }}>
              {t('nav.explore')}
            </Link>
            <Link to="/map" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.2s' }}>
              {t('nav.map')}
            </Link>
            <Link to="/calendar" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.2s' }}>
              {t('nav.calendar')}
            </Link>
            <Link to="/subscribe" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9375rem', transition: 'color 0.2s' }}>
              {t('nav.subscribe')}
            </Link>
          </nav>

          {/* Right Section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* 设置按钮 - 整合语言/{t('settings.theme')}/字体 */}
            <div ref={settingsRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-primary)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                title="设置"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>

              {/* 设置下拉菜单 */}
              {showSettingsMenu && (
                <div style={{
                  position: 'absolute',
                  right: 0,
                  top: '48px',
                  width: '280px',
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
                  border: '1px solid var(--border-secondary)',
                  padding: '16px',
                  zIndex: 100
                }}>
                  {/* Theme */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                      {t('settings.theme')}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[
                        { value: 'light', icon: '☀️', labelKey: 'settings.themes.light' },
                        { value: 'dark', icon: '🌙', labelKey: 'settings.themes.dark' },
                        { value: 'system', icon: '💻', labelKey: 'settings.themes.system' },
                      ].map((themeOption) => (
                        <button
                          key={themeOption.value}
                          onClick={() => setTheme(themeOption.value as any)}
                          style={{
                            flex: 1,
                            padding: '10px 8px',
                            borderRadius: '10px',
                            border: theme === themeOption.value ? '2px solid var(--brand-primary)' : '1px solid var(--border-primary)',
                            background: theme === themeOption.value ? 'rgba(196, 30, 58, 0.08)' : 'var(--bg-secondary)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <span style={{ fontSize: '1.25rem' }}>{themeOption.icon}</span>
                          <span style={{ fontSize: '0.75rem', color: theme === themeOption.value ? 'var(--brand-primary)' : 'var(--text-secondary)' }}>{t(themeOption.labelKey)}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Font Size */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                      {t('settings.fontSize')}
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {[
                        { value: 'small', labelKey: 'settings.fontSizes.small' },
                        { value: 'normal', labelKey: 'settings.fontSizes.normal' },
                        { value: 'large', labelKey: 'settings.fontSizes.large' },
                        { value: 'xlarge', labelKey: 'settings.fontSizes.xlarge' },
                      ].map((size) => (
                        <button
                          key={size.value}
                          onClick={() => setFontSize(size.value as any)}
                          style={{
                            flex: 1,
                            padding: '8px 4px',
                            borderRadius: '8px',
                            border: fontSize === size.value ? '2px solid var(--brand-primary)' : '1px solid var(--border-primary)',
                            background: fontSize === size.value ? 'rgba(196, 30, 58, 0.08)' : 'var(--bg-secondary)',
                            cursor: 'pointer',
                            textAlign: 'center'
                          }}
                        >
                          <span style={{ 
                            fontSize: size.value === 'small' ? '12px' : size.value === 'normal' ? '14px' : size.value === 'large' ? '16px' : '18px',
                            fontWeight: 600,
                            color: fontSize === size.value ? 'var(--brand-primary)' : 'var(--text-secondary)'
                          }}>
                            {t(size.labelKey)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 语言选择 */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)', marginBottom: '8px', textTransform: 'uppercase' }}>
                      {t('settings.language')}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {languages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => handleLanguageChange(lang.code)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            background: language === lang.code ? 'rgba(196, 30, 58, 0.08)' : 'transparent',
                            cursor: 'pointer',
                            width: '100%',
                            textAlign: 'left'
                          }}
                        >
                          <span style={{ fontSize: '1.25rem' }}>{lang.flag}</span>
                          <span style={{ 
                            flex: 1,
                            fontSize: '0.875rem', 
                            color: language === lang.code ? 'var(--brand-primary)' : 'var(--text-primary)',
                            fontWeight: language === lang.code ? 600 : 400
                          }}>
                            {lang.name}
                          </span>
                          {language === lang.code && (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--brand-primary)">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 等待 hydration 完成后再显示用户状态 */}
            {!_hasHydrated ? (
              // Hydration 中，显示占位符
              <div style={{ width: '40px', height: '40px' }} />
            ) : isAuthenticated ? (
              <>
                <NotificationBell />
                
                <Link
                  to="/contribute"
                  style={{
                    padding: '8px 16px',
                    background: 'var(--brand-primary)',
                    color: '#fff',
                    borderRadius: '10px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    boxShadow: '0 2px 8px rgba(196, 30, 58, 0.3)',
                    transition: 'all 0.2s',
                    display: 'none'
                  }}
                  className="contribute-btn-desktop"
                >
                  <style>{`@media (min-width: 768px) { .contribute-btn-desktop { display: inline-flex !important; } }`}</style>
                  + {t('nav.submit')}
                </Link>

                {/* User Menu */}
                <div ref={userMenuRef} style={{ position: 'relative' }}>
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '4px 8px 4px 4px',
                      borderRadius: '24px',
                      border: '1px solid var(--border-primary)',
                      background: 'var(--bg-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    <img
                      src={getUserAvatar(user?.avatar, user?.nickname || user?.phone || 'user')}
                      alt={user?.nickname}
                      style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', display: 'none' }} className="user-nickname">
                      <style>{`@media (min-width: 768px) { .user-nickname { display: inline !important; } }`}</style>
                      {user?.nickname}
                    </span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M6 9l6 6 6-6"/>
                    </svg>
                  </button>

                  {showUserMenu && (
                    <div style={{
                      position: 'absolute',
                      right: 0,
                      top: '48px',
                      width: '200px',
                      background: 'var(--bg-elevated)',
                      borderRadius: '12px',
                      boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
                      border: '1px solid var(--border-secondary)',
                      padding: '8px',
                      zIndex: 100
                    }}>
                      <Link
                        to="/user/profile"
                        onClick={() => setShowUserMenu(false)}
                        style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '0.875rem' }}
                      >
                        {t('nav.profile')}
                      </Link>
                      <Link
                        to="/user/entries"
                        onClick={() => setShowUserMenu(false)}
                        style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '0.875rem' }}
                      >
                        {t('user.myEntries')}
                      </Link>
                      <Link
                        to="/user/favorites"
                        onClick={() => setShowUserMenu(false)}
                        style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '0.875rem' }}
                      >
                        {t('user.myFavorites')}
                      </Link>
                      {(user?.role === 'admin' || user?.role === 'reviewer') && (
                        <Link
                          to="/admin"
                          onClick={() => setShowUserMenu(false)}
                          style={{ display: 'block', padding: '10px 12px', borderRadius: '8px', color: 'var(--text-primary)', textDecoration: 'none', fontSize: '0.875rem' }}
                        >
                          {t('nav.admin')}
                        </Link>
                      )}
                      <div style={{ height: '1px', background: 'var(--border-secondary)', margin: '8px 0' }} />
                      <button
                        onClick={handleLogout}
                        style={{ 
                          display: 'block', 
                          width: '100%',
                          padding: '10px 12px', 
                          borderRadius: '8px', 
                          color: 'var(--color-error)', 
                          background: 'transparent',
                          border: 'none',
                          textAlign: 'left',
                          fontSize: '0.875rem',
                          cursor: 'pointer'
                        }}
                      >
                        {t('nav.logout')}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Link
                  to="/login"
                  style={{ 
                    color: 'var(--text-secondary)', 
                    textDecoration: 'none',
                    fontSize: '0.875rem',
                    fontWeight: 500
                  }}
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  style={{
                    padding: '8px 20px',
                    background: 'var(--brand-primary)',
                    color: '#fff',
                    borderRadius: '10px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    boxShadow: '0 2px 8px rgba(196, 30, 58, 0.3)'
                  }}
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              style={{
                padding: '8px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                display: 'block'
              }}
              className="mobile-menu-btn"
            >
              <style>{`@media (min-width: 768px) { .mobile-menu-btn { display: none !important; } }`}</style>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div style={{ padding: '16px 0', borderTop: '1px solid var(--border-secondary)', display: 'block' }} className="mobile-menu">
            <style>{`@media (min-width: 768px) { .mobile-menu { display: none !important; } }`}</style>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <Link to="/" onClick={() => setShowMobileMenu(false)} style={{ padding: '12px 16px', color: 'var(--text-primary)', textDecoration: 'none', borderRadius: '8px' }}>
                {t('nav.home')}
              </Link>
              <Link to="/entries" onClick={() => setShowMobileMenu(false)} style={{ padding: '12px 16px', color: 'var(--text-primary)', textDecoration: 'none', borderRadius: '8px' }}>
                {t('nav.explore')}
              </Link>
              <Link to="/map" onClick={() => setShowMobileMenu(false)} style={{ padding: '12px 16px', color: 'var(--text-primary)', textDecoration: 'none', borderRadius: '8px' }}>
                {t('nav.map')}
              </Link>
              <Link to="/calendar" onClick={() => setShowMobileMenu(false)} style={{ padding: '12px 16px', color: 'var(--text-primary)', textDecoration: 'none', borderRadius: '8px' }}>
                {t('nav.calendar')}
              </Link>
              <Link to="/subscribe" onClick={() => setShowMobileMenu(false)} style={{ padding: '12px 16px', color: 'var(--text-primary)', textDecoration: 'none', borderRadius: '8px' }}>
                {t('nav.subscribe')}
              </Link>
              {isAuthenticated && (
                <Link to="/contribute" onClick={() => setShowMobileMenu(false)} style={{ padding: '12px 16px', color: 'var(--brand-primary)', textDecoration: 'none', borderRadius: '8px', fontWeight: 600 }}>
                  + {t('nav.submit')}
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

