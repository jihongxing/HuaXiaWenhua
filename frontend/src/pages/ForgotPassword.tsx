import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { authApi } from '@/api/auth';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authApi.forgotPassword(phone);
      setSent(true);
    } catch (err) {
      setError('发送失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div 
        style={{ 
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-secondary)',
          padding: '24px'
        }}
      >
        <div style={{
          background: 'var(--bg-elevated)',
          borderRadius: '24px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.08), 0 8px 20px rgba(0,0,0,0.04)',
          border: '1px solid var(--border-secondary)',
          width: '100%',
          maxWidth: '420px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>📱</div>
          <h1 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 700, 
            marginBottom: '16px', 
            color: 'var(--text-primary)' 
          }}>
            短信已发送
          </h1>
          <p style={{ 
            color: 'var(--text-secondary)', 
            marginBottom: '24px',
            lineHeight: 1.6
          }}>
            如果该手机号已注册，您将收到重置密码的短信验证码。
          </p>
          <Link 
            to="/login" 
            style={{
              display: 'inline-block',
              padding: '12px 32px',
              background: 'var(--brand-primary)',
              color: '#fff',
              borderRadius: '12px',
              fontWeight: 600,
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(196, 30, 58, 0.3)'
            }}
          >
            返回登录
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div 
      style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-secondary)',
        padding: '24px'
      }}
    >
      <div style={{
        background: 'var(--bg-elevated)',
        borderRadius: '24px',
        padding: '40px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.08), 0 8px 20px rgba(0,0,0,0.04)',
        border: '1px solid var(--border-secondary)',
        width: '100%',
        maxWidth: '420px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ 
            fontSize: '1.75rem', 
            fontWeight: 700, 
            color: 'var(--text-primary)',
            marginBottom: '8px'
          }}>
            {t('auth.forgotPassword') || '忘记密码'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
            输入您的手机号，我们将发送重置密码的验证码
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
          <div style={{ marginBottom: '24px' }}>
            <label style={{ 
              display: 'block', 
              fontSize: '0.875rem', 
              fontWeight: 500, 
              color: 'var(--text-primary)', 
              marginBottom: '8px' 
            }}>
              手机号
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="请输入注册时使用的手机号"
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
          >
            {loading ? '发送中...' : '发送验证码'}
          </button>
        </form>

        <div style={{ 
          marginTop: '24px', 
          textAlign: 'center' 
        }}>
          <Link 
            to="/login" 
            style={{ 
              color: 'var(--brand-primary)', 
              fontWeight: 500,
              textDecoration: 'none',
              fontSize: '0.875rem'
            }}
          >
            返回登录
          </Link>
        </div>
      </div>
    </div>
  );
}
