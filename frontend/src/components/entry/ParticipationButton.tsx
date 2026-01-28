import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { participationApi } from '@/api/participation';
import type { ParticipationType, ParticipationStats } from '@/api/participation';
import { useAuthStore } from '@/store/authStore';

interface ParticipationButtonProps {
  entryId: number;
  onUpdate?: () => void;
}

const typeConfig = {
  participated: { icon: '🙋', labelKey: 'participation.participated', color: '#52C41A' },
  witnessed: { icon: '👀', labelKey: 'participation.witnessed', color: '#1890FF' },
  heard: { icon: '👂', labelKey: 'participation.heard', color: '#FAAD14' },
};

export default function ParticipationButton({ entryId, onUpdate }: ParticipationButtonProps) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState<ParticipationStats | null>(null);
  const [myType, setMyType] = useState<ParticipationType | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showYearInput, setShowYearInput] = useState(false);
  const [selectedType, setSelectedType] = useState<ParticipationType | null>(null);
  const [year, setYear] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStats();
    if (isAuthenticated) {
      loadMyParticipation();
    }
  }, [entryId, isAuthenticated]);

  const loadStats = async () => {
    try {
      const res = await participationApi.getStats(entryId);
      if (res.code === 0) {
        setStats(res.data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadMyParticipation = async () => {
    try {
      const res = await participationApi.getMyParticipation(entryId);
      if (res.code === 0 && res.data) {
        setMyType(res.data.type);
      }
    } catch (error) {
      console.error('Failed to load my participation:', error);
    }
  };

  const handleSelectType = (type: ParticipationType) => {
    if (!isAuthenticated) {
      alert(t('error.unauthorized'));
      return;
    }
    setSelectedType(type);
    if (type === 'participated' || type === 'witnessed') {
      setShowYearInput(true);
    } else {
      submitParticipation(type);
    }
    setShowDropdown(false);
  };

  const submitParticipation = async (type: ParticipationType, participationYear?: number) => {
    setLoading(true);
    try {
      const res = await participationApi.addParticipation({
        entryId,
        type,
        year: participationYear,
      });
      if (res.code === 0) {
        setMyType(type);
        loadStats();
        onUpdate?.();
      }
    } catch (error) {
      console.error('Failed to add participation:', error);
    } finally {
      setLoading(false);
      setShowYearInput(false);
      setYear('');
    }
  };

  const handleRemove = async () => {
    if (!myType) return;
    setLoading(true);
    try {
      const res = await participationApi.removeParticipation(entryId);
      if (res.code === 0) {
        setMyType(null);
        loadStats();
        onUpdate?.();
      }
    } catch (error) {
      console.error('Failed to remove participation:', error);
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();

  return (
    <div style={{ position: 'relative' }}>
      {/* Stats Display */}
      {stats && stats.total > 0 && (
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '12px',
          fontSize: '0.8125rem',
          color: 'var(--text-secondary)'
        }}>
          {stats.participated > 0 && (
            <span>🙋 {stats.participated}人参与过</span>
          )}
          {stats.witnessed > 0 && (
            <span>👀 {stats.witnessed}人见过</span>
          )}
          {stats.heard > 0 && (
            <span>👂 {stats.heard}人听说过</span>
          )}
        </div>
      )}

      {/* Main Button */}
      {myType ? (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <div style={{
            padding: '10px 16px',
            borderRadius: '8px',
            background: `${typeConfig[myType].color}15`,
            border: `1px solid ${typeConfig[myType].color}`,
            color: typeConfig[myType].color,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>{typeConfig[myType].icon}</span>
            <span>{t(typeConfig[myType].labelKey)}</span>
          </div>
          <button
            onClick={handleRemove}
            disabled={loading}
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-secondary)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-tertiary)',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            {t('common.cancel')}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          disabled={loading}
          style={{
            padding: '10px 20px',
            borderRadius: '8px',
            border: '1px solid var(--brand-primary)',
            background: 'var(--bg-elevated)',
            color: 'var(--brand-primary)',
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span>✋</span>
          <span>我了解这个民俗</span>
          <span style={{ fontSize: '0.75rem' }}>▼</span>
        </button>
      )}

      {/* Dropdown */}
      {showDropdown && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          marginTop: '8px',
          background: 'var(--bg-elevated)',
          borderRadius: '12px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          overflow: 'hidden',
          zIndex: 100,
          minWidth: '200px'
        }}>
          {(Object.keys(typeConfig) as ParticipationType[]).map((type) => (
            <button
              key={type}
              onClick={() => handleSelectType(type)}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textAlign: 'left',
                transition: 'background 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontSize: '1.25rem' }}>{typeConfig[type].icon}</span>
              <div>
                <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                  {t(typeConfig[type].labelKey)}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Year Input Modal */}
      {showYearInput && selectedType && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '24px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.125rem', fontWeight: 600 }}>
              {typeConfig[selectedType].icon} {t(typeConfig[selectedType].labelKey)}
            </h3>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder={`${currentYear}`}
              min="1900"
              max={currentYear}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid var(--border-secondary)',
                fontSize: '1rem',
                marginBottom: '16px'
              }}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowYearInput(false);
                  setYear('');
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-secondary)',
                  background: 'transparent',
                  cursor: 'pointer'
                }}
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={() => submitParticipation(selectedType, year ? parseInt(year) : undefined)}
                disabled={loading}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--brand-primary)',
                  color: 'white',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                {loading ? t('common.loading') : t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Click outside to close dropdown */}
      {showDropdown && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 99
          }}
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
}
