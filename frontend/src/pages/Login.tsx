import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api/auth';

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authApi.login({ phone, password });
      console.log('Login response:', response);
      // 后端返回结构: { code: 0, message: 'success', data: { message: '登录成功', data: {...} } }
      if (response.code === 0 && response.data) {
        const userData = (response as any).data?.data || (response as any).data || response;
        const { token, id, phone: userPhone, email, nickname, avatar, role, level, points } = userData;
        console.log('Token received:', token);
        
        if (!token) {
          console.error('Token is empty or undefined! Response:', response);
          setError('登录失败：未收到有效令牌');
          return;
        }
        
        login(token, {
          id,
          phone: userPhone,
          email,
          nickname,
          avatar,
          role: role as 'user' | 'reviewer' | 'admin',
          level: level || 1,
          points: points || 0,
          entryCount: 0,
          editCount: 0,
          createdAt: new Date().toISOString(),
        });
        
        navigate('/');
      }
    } catch (err) {
      setError(t('auth.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{ 
        minHeight: '100vh',
        display: 'flex',
        background: 'var(--bg-secondary)'
      }}
    >
      {/* Left Side - Branding */}
      <div 
        style={{
          width: '50%',
          background: 'linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-dark) 100%)',
          padding: '48px',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          display: 'none'
        }}
        className="login-branding"
      >
        <style>{`@media (min-width: 1024px) { .login-branding { display: flex !important; } }`}</style>
        {/* 装饰圆形 */}
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-50px',
          left: '-50px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.08)'
        }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <Link to="/" style={{ 
            color: '#fff', 
            fontSize: '1.5rem', 
            fontWeight: 700, 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            textDecoration: 'none'
          }}>
            <span style={{ fontSize: '2rem' }}>🏮</span>
            {t('app.title').split(' ')[0]}
          </Link>
        </div>
        
        <div style={{ color: '#fff', position: 'relative', zIndex: 1 }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '16px', lineHeight: 1.2 }}>
            {t('auth.brandingTitle')}
          </h2>
          <p style={{ fontSize: '1.125rem', opacity: 0.9, marginBottom: '32px', lineHeight: 1.6 }}>
            {t('auth.brandingSubtitle')}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                flexShrink: 0
              }}>📚</div>
              <div>
                <h3 style={{ fontWeight: 600, marginBottom: '4px' }}>{t('auth.brandingFeature1')}</h3>
                <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>{t('auth.brandingFeature1Desc')}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                flexShrink: 0
              }}>🗺️</div>
              <div>
                <h3 style={{ fontWeight: 600, marginBottom: '4px' }}>{t('auth.brandingFeature2')}</h3>
                <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>{t('auth.brandingFeature2Desc')}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                flexShrink: 0
              }}>🤝</div>
              <div>
                <h3 style={{ fontWeight: 600, marginBottom: '4px' }}>{t('auth.brandingFeature3')}</h3>
                <p style={{ opacity: 0.8, fontSize: '0.875rem' }}>{t('auth.brandingFeature3Desc')}</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', position: 'relative', zIndex: 1 }}>
          {t('auth.copyright')}
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Mobile Logo */}
          <div style={{ textAlign: 'center', marginBottom: '32px', display: 'block' }} className="login-mobile-logo">
            <style>{`@media (min-width: 1024px) { .login-mobile-logo { display: none !important; } }`}</style>
            <Link to="/" style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              fontSize: '1.5rem', 
              fontWeight: 700, 
              color: 'var(--text-primary)',
              textDecoration: 'none'
            }}>
              <span style={{ fontSize: '2rem' }}>🏮</span>
              {t('app.title').split(' ')[0]}
            </Link>
          </div>

          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '24px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.08), 0 8px 20px rgba(0,0,0,0.04)',
            border: '1px solid var(--border-secondary)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <h1 style={{ 
                fontSize: '1.75rem', 
                fontWeight: 700, 
                color: 'var(--text-primary)', 
                marginBottom: '8px' 
              }}>
                {t('auth.loginTitle')}
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                {t('auth.loginSubtitle')}
              </p>
            </div>

            {error && (
              <div style={{
                marginBottom: '24px',
                padding: '14px 16px',
                background: 'rgba(255, 77, 79, 0.08)',
                border: '1px solid rgba(255, 77, 79, 0.2)',
                borderRadius: '12px',
                color: 'var(--color-error)',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.125rem' }}>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: 500, 
                  color: 'var(--text-primary)', 
                  marginBottom: '8px' 
                }}>
                  {t('auth.phone')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('auth.phonePlaceholder')}
                  required
                  pattern="^1[3-9]\d{9}$"
                  maxLength={11}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '1.5px solid var(--border-primary)',
                    borderRadius: '12px',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9375rem',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--brand-primary)';
                    e.target.style.boxShadow = '0 0 0 4px rgba(196, 30, 58, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-primary)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  fontWeight: 500, 
                  color: 'var(--text-primary)', 
                  marginBottom: '8px' 
                }}>
                  {t('auth.password')}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('auth.passwordPlaceholder')}
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: '1.5px solid var(--border-primary)',
                    borderRadius: '12px',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9375rem',
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--brand-primary)';
                    e.target.style.boxShadow = '0 0 0 4px rgba(196, 30, 58, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--border-primary)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                marginBottom: '24px',
                fontSize: '0.875rem'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    style={{ 
                      width: '16px', 
                      height: '16px', 
                      borderRadius: '4px',
                      accentColor: 'var(--brand-primary)'
                    }} 
                  />
                  <span style={{ color: 'var(--text-secondary)' }}>{t('auth.rememberMe')}</span>
                </label>
                <Link 
                  to="/forgot-password" 
                  style={{ 
                    color: 'var(--brand-primary)', 
                    fontWeight: 500,
                    textDecoration: 'none'
                  }}
                >
                  {t('auth.forgotPassword')}
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: loading ? 'var(--text-tertiary)' : 'var(--brand-primary)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: loading ? 'none' : '0 4px 12px rgba(196, 30, 58, 0.3)'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 6px 16px rgba(196, 30, 58, 0.4)';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = loading ? 'none' : '0 4px 12px rgba(196, 30, 58, 0.3)';
                }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <span className="animate-spin">⏳</span>
                    {t('auth.loggingIn')}
                  </span>
                ) : (
                  t('auth.login')
                )}
              </button>
            </form>

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {t('auth.noAccount')}{' '}
                <Link 
                  to="/register" 
                  style={{ 
                    color: 'var(--brand-primary)', 
                    fontWeight: 500,
                    textDecoration: 'none'
                  }}
                >
                  {t('auth.registerNow')}
                </Link>
              </p>
            </div>

            <div style={{ 
              marginTop: '32px', 
              paddingTop: '24px', 
              borderTop: '1px solid var(--border-secondary)',
              textAlign: 'center'
            }}>
              <Link 
                to="/" 
                style={{ 
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.875rem', 
                  color: 'var(--text-secondary)',
                  textDecoration: 'none',
                  transition: 'color 0.2s'
                }}
              >
                <span>←</span>
                {t('auth.backToHome')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

