import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components/common';

export default function Contact() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 模拟提交
    setSubmitted(true);
  };

  const contactMethods = [
    { icon: '📧', title: t('contact.methods.email.title'), value: 'jhx800@163.com', desc: t('contact.methods.email.desc') },
    { icon: '💬', title: t('contact.methods.wechat.title'), value: 'HuaXiaWeiguan', desc: t('contact.methods.wechat.desc') },
    { icon: '🐦', title: t('contact.methods.weibo.title'), value: '@华夏微观', desc: t('contact.methods.weibo.desc') },
  ];

  const faqs = [
    { q: t('contact.faq.q1'), a: t('contact.faq.a1') },
    { q: t('contact.faq.q2'), a: t('contact.faq.a2') },
    { q: t('contact.faq.q3'), a: t('contact.faq.a3') },
    { q: t('contact.faq.q4'), a: t('contact.faq.a4') },
  ];

  const inputStyle = {
    width: '100%',
    padding: '14px 16px',
    border: '1.5px solid var(--border-primary)',
    borderRadius: '12px',
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontSize: '0.9375rem',
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box' as const
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, #1890FF 0%, #36CFC9 100%)',
          padding: '64px 16px',
          textAlign: 'center',
          color: 'white'
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📬</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '16px' }}>
              {t('contact.title')}
            </h1>
            <p style={{ fontSize: '1.125rem', opacity: 0.9 }}>
              {t('contact.subtitle')}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '48px 16px' }}>
          <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap' }}>
            {/* Contact Form */}
            <div style={{ flex: '1 1 400px', minWidth: '300px' }}>
              <div style={{
                background: 'var(--bg-elevated)',
                borderRadius: '20px',
                padding: '32px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <h2 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: 700, 
                  color: 'var(--text-primary)',
                  marginBottom: '24px'
                }}>
                  {t('contact.form.title')}
                </h2>

                {submitted ? (
                  <div style={{ textAlign: 'center', padding: '32px 0' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>✅</div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                      {t('contact.form.success')}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      {t('contact.form.successDesc')}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        {t('contact.form.name')} *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        style={inputStyle}
                        placeholder={t('contact.form.namePlaceholder')}
                      />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        {t('contact.form.email')} *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={inputStyle}
                        placeholder={t('contact.form.emailPlaceholder')}
                      />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        {t('contact.form.subject')} *
                      </label>
                      <select
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        style={inputStyle}
                      >
                        <option value="">{t('contact.form.subjectPlaceholder')}</option>
                        <option value="feedback">{t('contact.form.subjects.feedback')}</option>
                        <option value="bug">{t('contact.form.subjects.bug')}</option>
                        <option value="cooperation">{t('contact.form.subjects.cooperation')}</option>
                        <option value="other">{t('contact.form.subjects.other')}</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        {t('contact.form.message')} *
                      </label>
                      <textarea
                        required
                        rows={5}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        style={{ ...inputStyle, resize: 'vertical' }}
                        placeholder={t('contact.form.messagePlaceholder')}
                      />
                    </div>

                    <button
                      type="submit"
                      style={{
                        width: '100%',
                        padding: '14px',
                        background: 'var(--brand-primary)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        fontSize: '1rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {t('contact.form.submit')}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div style={{ flex: '1 1 300px', minWidth: '280px' }}>
              <h2 style={{ 
                fontSize: '1.5rem', 
                fontWeight: 700, 
                color: 'var(--text-primary)',
                marginBottom: '24px'
              }}>
                {t('contact.methods.title')}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '48px' }}>
                {contactMethods.map((method, index) => (
                  <div key={index} style={{
                    background: 'var(--bg-elevated)',
                    borderRadius: '16px',
                    padding: '20px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '1.5rem' }}>{method.icon}</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{method.title}</span>
                    </div>
                    <p style={{ color: 'var(--brand-primary)', fontWeight: 500, marginBottom: '4px' }}>{method.value}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{method.desc}</p>
                  </div>
                ))}
              </div>

              {/* FAQ */}
              <h2 style={{ 
                fontSize: '1.5rem', 
                fontWeight: 700, 
                color: 'var(--text-primary)',
                marginBottom: '24px'
              }}>
                {t('contact.faq.title')}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {faqs.map((faq, index) => (
                  <div key={index} style={{
                    background: 'var(--bg-elevated)',
                    borderRadius: '12px',
                    padding: '16px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                  }}>
                    <h4 style={{ 
                      fontSize: '0.9375rem', 
                      fontWeight: 600, 
                      color: 'var(--text-primary)',
                      marginBottom: '8px'
                    }}>
                      {faq.q}
                    </h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
