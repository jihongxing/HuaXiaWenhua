import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface AddToCalendarProps {
  entryId: number;
  entryTitle: string;
  provinceId?: number;
  solarTermId?: number;
}

export default function AddToCalendar({ entryId, entryTitle, provinceId, solarTermId }: AddToCalendarProps) {
  const { t } = useTranslation();
  const [showDropdown, setShowDropdown] = useState(false);
  
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

  const handleDownloadIcs = () => {
    const url = `${apiBaseUrl}/ical/entry/${entryId}`;
    window.open(url, '_blank');
    setShowDropdown(false);
  };

  const handleSubscribeRegion = () => {
    if (provinceId) {
      const url = `${apiBaseUrl}/ical/region/${provinceId}`;
      navigator.clipboard.writeText(url);
      alert(t('subscription.linkCopied'));
    }
    setShowDropdown(false);
  };

  const handleSubscribeSolarTerm = () => {
    if (solarTermId) {
      const url = `${apiBaseUrl}/ical/solar-term/${solarTermId}`;
      navigator.clipboard.writeText(url);
      alert(t('subscription.linkCopied'));
    }
    setShowDropdown(false);
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          width: '100%',
          padding: '10px 16px',
          borderRadius: '8px',
          border: '1px solid var(--border-primary)',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          fontSize: '14px',
          transition: 'all 0.2s',
        }}
      >
        <span>📅</span>
        <span>{t('subscription.addToCalendar')}</span>
      </button>

      {showDropdown && (
        <>
          {/* Backdrop */}
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 40,
            }}
            onClick={() => setShowDropdown(false)}
          />
          
          {/* Dropdown Menu */}
          <div
            style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '4px',
              backgroundColor: 'var(--bg-elevated)',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              border: '1px solid var(--border-secondary)',
              minWidth: '200px',
              zIndex: 50,
              overflow: 'hidden',
            }}
          >
            <button
              onClick={handleDownloadIcs}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: 'none',
                backgroundColor: 'var(--bg-elevated)',
                textAlign: 'left',
                cursor: 'pointer',
                fontSize: '14px',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'}
            >
              <span>⬇️</span>
              <span>{t('subscription.downloadIcs')}</span>
            </button>
            
            {provinceId && (
              <button
                onClick={handleSubscribeRegion}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: 'none',
                  borderTop: '1px solid var(--border-secondary)',
                  backgroundColor: 'var(--bg-elevated)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'}
              >
                <span>🗺️</span>
                <span>{t('subscription.subscribeRegion')}</span>
              </button>
            )}
            
            {solarTermId && (
              <button
                onClick={handleSubscribeSolarTerm}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: 'none',
                  borderTop: '1px solid var(--border-secondary)',
                  backgroundColor: 'var(--bg-elevated)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: 'var(--text-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-elevated)'}
              >
                <span>🌿</span>
                <span>{t('subscription.subscribeSolarTerm')}</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
