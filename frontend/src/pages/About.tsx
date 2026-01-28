import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Header, Footer } from '@/components/common';

export default function About() {
  const { t } = useTranslation();

  const features = [
    { icon: '📚', title: t('about.features.encyclopedia.title'), desc: t('about.features.encyclopedia.desc') },
    { icon: '🗺️', title: t('about.features.map.title'), desc: t('about.features.map.desc') },
    { icon: '📅', title: t('about.features.calendar.title'), desc: t('about.features.calendar.desc') },
    { icon: '🤝', title: t('about.features.community.title'), desc: t('about.features.community.desc') },
    { icon: '📡', title: t('about.features.subscription.title'), desc: t('about.features.subscription.desc') },
    { icon: '🌍', title: t('about.features.multilingual.title'), desc: t('about.features.multilingual.desc') },
  ];

  const values = [
    { icon: '🏛️', title: t('about.values.heritage.title'), desc: t('about.values.heritage.desc') },
    { icon: '📖', title: t('about.values.openness.title'), desc: t('about.values.openness.desc') },
    { icon: '✨', title: t('about.values.accuracy.title'), desc: t('about.values.accuracy.desc') },
    { icon: '🌱', title: t('about.values.sustainability.title'), desc: t('about.values.sustainability.desc') },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(135deg, var(--brand-primary) 0%, #E85A71 100%)',
          padding: '64px 16px',
          textAlign: 'center',
          color: 'white'
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🏮</div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '16px' }}>
              {t('about.title')}
            </h1>
            <p style={{ fontSize: '1.125rem', opacity: 0.9, lineHeight: 1.8 }}>
              {t('about.subtitle')}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '48px 16px' }}>
          {/* Mission */}
          <section style={{ marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '1.75rem', 
              fontWeight: 700, 
              color: 'var(--text-primary)', 
              marginBottom: '24px',
              textAlign: 'center'
            }}>
              {t('about.mission.title')}
            </h2>
            <div style={{
              background: 'var(--bg-elevated)',
              borderRadius: '16px',
              padding: '32px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <p style={{ 
                color: 'var(--text-secondary)', 
                lineHeight: 1.8, 
                fontSize: '1.0625rem',
                textAlign: 'center'
              }}>
                {t('about.mission.content')}
              </p>
            </div>
          </section>

          {/* Features */}
          <section style={{ marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '1.75rem', 
              fontWeight: 700, 
              color: 'var(--text-primary)', 
              marginBottom: '32px',
              textAlign: 'center'
            }}>
              {t('about.features.title')}
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {features.map((feature, index) => (
                <div key={index} style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>{feature.icon}</div>
                  <h3 style={{ 
                    fontSize: '1.125rem', 
                    fontWeight: 600, 
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}>
                    {feature.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Values */}
          <section style={{ marginBottom: '64px' }}>
            <h2 style={{ 
              fontSize: '1.75rem', 
              fontWeight: 700, 
              color: 'var(--text-primary)', 
              marginBottom: '32px',
              textAlign: 'center'
            }}>
              {t('about.values.title')}
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '24px'
            }}>
              {values.map((value, index) => (
                <div key={index} style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>{value.icon}</div>
                  <h3 style={{ 
                    fontSize: '1rem', 
                    fontWeight: 600, 
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}>
                    {value.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                    {value.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <section style={{ textAlign: 'center' }}>
            <div style={{
              background: 'linear-gradient(135deg, var(--brand-primary) 0%, #E85A71 100%)',
              borderRadius: '20px',
              padding: '48px 32px',
              color: 'white'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '16px' }}>
                {t('about.cta.title')}
              </h2>
              <p style={{ opacity: 0.9, marginBottom: '24px' }}>
                {t('about.cta.desc')}
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/register" style={{
                  padding: '12px 32px',
                  background: 'white',
                  color: 'var(--brand-primary)',
                  borderRadius: '12px',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}>
                  {t('about.cta.register')}
                </Link>
                <Link to="/entries" style={{
                  padding: '12px 32px',
                  background: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  borderRadius: '12px',
                  fontWeight: 600,
                  textDecoration: 'none'
                }}>
                  {t('about.cta.explore')}
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
