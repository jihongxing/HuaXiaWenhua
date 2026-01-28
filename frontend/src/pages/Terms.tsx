import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components/common';

export default function Terms() {
  const { t } = useTranslation();

  const sections = [
    { title: t('terms.sections.acceptance.title'), content: t('terms.sections.acceptance.content') },
    { title: t('terms.sections.services.title'), content: t('terms.sections.services.content') },
    { title: t('terms.sections.account.title'), content: t('terms.sections.account.content') },
    { title: t('terms.sections.content.title'), content: t('terms.sections.content.content') },
    { title: t('terms.sections.intellectual.title'), content: t('terms.sections.intellectual.content') },
    { title: t('terms.sections.prohibited.title'), content: t('terms.sections.prohibited.content') },
    { title: t('terms.sections.disclaimer.title'), content: t('terms.sections.disclaimer.content') },
    { title: t('terms.sections.termination.title'), content: t('terms.sections.termination.content') },
    { title: t('terms.sections.changes.title'), content: t('terms.sections.changes.content') },
    { title: t('terms.sections.contact.title'), content: t('terms.sections.contact.content') },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, #722ED1 0%, #B37FEB 100%)',
          padding: '64px 16px',
          textAlign: 'center',
          color: 'white'
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📜</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '16px' }}>
              {t('terms.title')}
            </h1>
            <p style={{ fontSize: '1.125rem', opacity: 0.9 }}>
              {t('terms.lastUpdated')}: 2026-01-01
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '48px 16px' }}>
          {/* Introduction */}
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '32px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              {t('terms.intro')}
            </p>
          </div>

          {/* Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {sections.map((section, index) => (
              <div key={index} style={{
                background: 'var(--bg-elevated)',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <h2 style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: 700, 
                  color: 'var(--text-primary)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <span style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'var(--brand-primary)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.875rem',
                    fontWeight: 700
                  }}>
                    {index + 1}
                  </span>
                  {section.title}
                </h2>
                <p style={{ 
                  color: 'var(--text-secondary)', 
                  lineHeight: 1.8,
                  whiteSpace: 'pre-line'
                }}>
                  {section.content}
                </p>
              </div>
            ))}
          </div>

          {/* Footer Note */}
          <div style={{
            marginTop: '48px',
            padding: '24px',
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              {t('terms.footer')}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
