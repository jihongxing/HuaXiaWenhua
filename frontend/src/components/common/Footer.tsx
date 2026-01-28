import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();

  const linkStyle = {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    transition: 'color 0.2s'
  };

  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-secondary)',
      marginTop: 'auto'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '32px'
        }}>
          {/* About */}
          <div>
            <h3 style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '16px'
            }}>
              {t('app.title')}
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {t('app.description')}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '16px'
            }}>
              {t('footer.quickLinks')}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>
                <Link to="/entries" style={linkStyle}>
                  {t('nav.explore')}
                </Link>
              </li>
              <li>
                <Link to="/map" style={linkStyle}>
                  {t('nav.map')}
                </Link>
              </li>
              <li>
                <Link to="/calendar" style={linkStyle}>
                  {t('nav.calendar')}
                </Link>
              </li>
              <li>
                <Link to="/contribute" style={linkStyle}>
                  {t('nav.submit')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 style={{
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '16px'
            }}>
              {t('footer.help')}
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>
                <Link to="/about" style={linkStyle}>
                  {t('footer.about')}
                </Link>
              </li>
              <li>
                <Link to="/contact" style={linkStyle}>
                  {t('footer.contact')}
                </Link>
              </li>
              <li>
                <Link to="/terms" style={linkStyle}>
                  {t('footer.terms')}
                </Link>
              </li>
              <li>
                <Link to="/privacy" style={linkStyle}>
                  {t('footer.privacy')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 style={{
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '16px'
            }}>
              {t('footer.contact')}
            </h4>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              邮箱: jhx800@163.com
            </p>
          </div>
        </div>

        <div style={{
          marginTop: '32px',
          paddingTop: '32px',
          borderTop: '1px solid var(--border-secondary)',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>
            {t('footer.copyright')}
          </p>
        </div>
      </div>
    </footer>
  );
}
