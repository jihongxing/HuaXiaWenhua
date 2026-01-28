import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components/common';

export default function Privacy() {
  const { t } = useTranslation();

  const sections = [
    { title: t('privacy.sections.collection.title'), content: t('privacy.sections.collection.content') },
    { title: t('privacy.sections.usage.title'), content: t('privacy.sections.usage.content') },
    { title: t('privacy.sections.sharing.title'), content: t('privacy.sections.sharing.content') },
    { title: t('privacy.sections.storage.title'), content: t('privacy.sections.storage.content') },
    { title: t('privacy.sections.security.title'), content: t('privacy.sections.security.content') },
    { title: t('privacy.sections.rights.title'), content: t('privacy.sections.rights.content') },
    { title: t('privacy.sections.cookies.title'), content: t('privacy.sections.cookies.content') },
    { title: t('privacy.sections.children.title'), content: t('privacy.sections.children.content') },
    { title: t('privacy.sections.changes.title'), content: t('privacy.sections.changes.content') },
    { title: t('privacy.sections.contact.title'), content: t('privacy.sections.contact.content') },
  ];

  const dataTypes = [
    { icon: '👤', title: t('privacy.dataTypes.personal'), desc: t('privacy.dataTypes.personalDesc') },
    { icon: '📱', title: t('privacy.dataTypes.device'), desc: t('privacy.dataTypes.deviceDesc') },
    { icon: '📊', title: t('privacy.dataTypes.usage'), desc: t('privacy.dataTypes.usageDesc') },
    { icon: '📝', title: t('privacy.dataTypes.content'), desc: t('privacy.dataTypes.contentDesc') },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, #13C2C2 0%, #36CFC9 100%)',
          padding: '64px 16px',
          textAlign: 'center',
          color: 'white'
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🔒</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '16px' }}>
              {t('privacy.title')}
            </h1>
            <p style={{ fontSize: '1.125rem', opacity: 0.9 }}>
              {t('privacy.lastUpdated')}: 2026-01-01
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
              {t('privacy.intro')}
            </p>
          </div>

          {/* Data Types Overview */}
          <div style={{ marginBottom: '48px' }}>
            <h2 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 700, 
              color: 'var(--text-primary)',
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              {t('privacy.dataTypesTitle')}
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              {dataTypes.map((type, index) => (
                <div key={index} style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  padding: '20px',
                  textAlign: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '12px' }}>{type.icon}</div>
                  <h3 style={{ 
                    fontSize: '1rem', 
                    fontWeight: 600, 
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}>
                    {type.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.5 }}>
                    {type.desc}
                  </p>
                </div>
              ))}
            </div>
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
                    background: '#13C2C2',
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

          {/* Your Rights */}
          <div style={{
            marginTop: '48px',
            padding: '32px',
            background: 'linear-gradient(135deg, #13C2C2 0%, #36CFC9 100%)',
            borderRadius: '20px',
            color: 'white',
            textAlign: 'center'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '16px' }}>
              {t('privacy.yourRights.title')}
            </h2>
            <p style={{ opacity: 0.9, marginBottom: '24px', lineHeight: 1.6 }}>
              {t('privacy.yourRights.desc')}
            </p>
            <div style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: '12px', 
              justifyContent: 'center' 
            }}>
              {['access', 'correct', 'delete', 'export', 'withdraw'].map((right) => (
                <span key={right} style={{
                  padding: '8px 16px',
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: '20px',
                  fontSize: '0.875rem'
                }}>
                  {t(`privacy.yourRights.${right}`)}
                </span>
              ))}
            </div>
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
              {t('privacy.footer')}
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
