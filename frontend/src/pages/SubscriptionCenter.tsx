import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Header, Footer } from '@/components/common';
import { baseDataApi } from '@/api/baseData';
import { useAuthStore } from '@/store/authStore';

type SubscriptionType = 'rss' | 'ical';
type FilterType = 'latest' | 'hot' | 'region' | 'solarTerm' | 'category';

interface Region {
  id: number;
  name: string;
  children?: Region[];
}

interface SolarTerm {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
}

export default function SubscriptionCenter() {
  const { t } = useTranslation();
  const { isAuthenticated, _hasHydrated } = useAuthStore();
  const [subscriptionType, setSubscriptionType] = useState<SubscriptionType>('rss');
  const [filterType, setFilterType] = useState<FilterType>('latest');
  const [selectedProvince, setSelectedProvince] = useState<number | null>(null);
  const [selectedCity, setSelectedCity] = useState<number | null>(null);
  const [selectedSolarTerm, setSelectedSolarTerm] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const [provinces, setProvinces] = useState<Region[]>([]);
  const [cities, setCities] = useState<Region[]>([]);
  const [solarTerms, setSolarTerms] = useState<SolarTerm[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';
  
  // 订阅链接需要完整 URL（供外部 RSS 阅读器使用）
  const getFullSubscriptionBaseUrl = () => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    // 如果是相对路径，拼接当前域名
    if (baseUrl.startsWith('/')) {
      return `${window.location.origin}${baseUrl}`;
    }
    return baseUrl;
  };

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    if (selectedProvince) {
      loadCities(selectedProvince);
    } else {
      setCities([]);
      setSelectedCity(null);
    }
  }, [selectedProvince]);

  const loadBaseData = async () => {
    try {
      const [regionsRes, termsRes, catsRes] = await Promise.all([
        baseDataApi.getRegions(),
        baseDataApi.getSolarTerms(),
        baseDataApi.getCategories(),
      ]);
      setProvinces(regionsRes.data || []);
      setSolarTerms(termsRes.data || []);
      setCategories(catsRes.data || []);
    } catch (error) {
      console.error('Failed to load base data:', error);
    }
  };

  const loadCities = async (provinceId: number) => {
    try {
      const res = await baseDataApi.getRegions({ parentId: provinceId });
      setCities(res.data || []);
    } catch (error) {
      console.error('Failed to load cities:', error);
    }
  };

  const generateSubscriptionUrl = (): string => {
    const base = getFullSubscriptionBaseUrl();
    
    if (subscriptionType === 'rss') {
      switch (filterType) {
        case 'latest':
          return `${base}/rss/latest`;
        case 'hot':
          return `${base}/rss/hot`;
        case 'region':
          if (!selectedProvince) return '';
          return selectedCity 
            ? `${base}/rss/region/${selectedProvince}/${selectedCity}`
            : `${base}/rss/region/${selectedProvince}`;
        case 'solarTerm':
          return selectedSolarTerm ? `${base}/rss/solar-term/${selectedSolarTerm}` : '';
        case 'category':
          return selectedCategory ? `${base}/rss/category/${selectedCategory}` : '';
        default:
          return '';
      }
    } else {
      switch (filterType) {
        case 'region':
          if (!selectedProvince) return '';
          return selectedCity 
            ? `${base}/ical/region/${selectedProvince}/${selectedCity}`
            : `${base}/ical/region/${selectedProvince}`;
        case 'solarTerm':
          return selectedSolarTerm ? `${base}/ical/solar-term/${selectedSolarTerm}` : '';
        default:
          return '';
      }
    }
  };

  const subscriptionUrl = generateSubscriptionUrl();

  const handleCopy = async () => {
    if (!subscriptionUrl) return;
    try {
      await navigator.clipboard.writeText(subscriptionUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const rssFilterOptions: FilterType[] = ['latest', 'hot', 'region', 'solarTerm', 'category'];
  const icalFilterOptions: FilterType[] = ['region', 'solarTerm'];

  const filterOptions = subscriptionType === 'rss' ? rssFilterOptions : icalFilterOptions;

  // Reset filter when switching subscription type
  useEffect(() => {
    if (subscriptionType === 'ical' && !icalFilterOptions.includes(filterType)) {
      setFilterType('region');
    }
  }, [subscriptionType]);

  // 等待 hydration 完成
  if (!_hasHydrated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
        <Header />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid var(--border-secondary)',
            borderTopColor: 'var(--brand-primary)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </main>
        <Footer />
      </div>
    );
  }

  // 未登录时显示登录提示
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
        <Header />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 16px' }}>
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '20px',
            padding: '48px',
            textAlign: 'center',
            maxWidth: '480px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '24px' }}>📡</div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
              {t('auth.loginRequired')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: 1.6 }}>
              {t('subscription.loginToSubscribe')}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <Link
                to="/login"
                style={{
                  padding: '12px 32px',
                  borderRadius: '12px',
                  background: 'var(--brand-primary)',
                  color: 'white',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'opacity 0.2s'
                }}
              >
                {t('auth.login')}
              </Link>
              <Link
                to="/register"
                style={{
                  padding: '12px 32px',
                  borderRadius: '12px',
                  border: '2px solid var(--border-primary)',
                  background: 'transparent',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.2s'
                }}
              >
                {t('auth.register')}
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1, maxWidth: '800px', margin: '0 auto', padding: '32px 16px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '8px' }}>
            📡 {t('subscription.title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>{t('subscription.description')}</p>
        </div>

        {/* Subscription Type Selection */}
        <div style={{ 
          backgroundColor: 'var(--bg-elevated)', 
          borderRadius: '12px', 
          padding: '24px', 
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid var(--border-secondary)'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>
            {t('subscription.selectType')}
          </h2>
          <div style={{ display: 'flex', gap: '16px' }}>
            <button
              onClick={() => setSubscriptionType('rss')}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '8px',
                border: subscriptionType === 'rss' ? '2px solid #C41E3A' : '2px solid var(--border-primary)',
                backgroundColor: subscriptionType === 'rss' ? 'rgba(196, 30, 58, 0.1)' : 'var(--bg-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📰</div>
              <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>RSS {t('subscription.feed')}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {t('subscription.rssDesc')}
              </div>
            </button>
            <button
              onClick={() => setSubscriptionType('ical')}
              style={{
                flex: 1,
                padding: '16px',
                borderRadius: '8px',
                border: subscriptionType === 'ical' ? '2px solid #C41E3A' : '2px solid var(--border-primary)',
                backgroundColor: subscriptionType === 'ical' ? 'rgba(196, 30, 58, 0.1)' : 'var(--bg-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📅</div>
              <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>iCal {t('subscription.calendar')}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                {t('subscription.icalDesc')}
              </div>
            </button>
          </div>
        </div>

        {/* Filter Selection */}
        <div style={{ 
          backgroundColor: 'var(--bg-elevated)', 
          borderRadius: '12px', 
          padding: '24px', 
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid var(--border-secondary)'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>
            {t('subscription.selectScope')}
          </h2>
          
          {/* Filter Type Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {filterOptions.map((option) => (
              <button
                key={option}
                onClick={() => setFilterType(option)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  border: 'none',
                  backgroundColor: filterType === option ? '#C41E3A' : 'var(--bg-secondary)',
                  color: filterType === option ? 'white' : 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
              >
                {t(`subscription.filters.${option}`)}
              </button>
            ))}
          </div>

          {/* Filter Details */}
          {filterType === 'region' && (
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <select
                value={selectedProvince || ''}
                onChange={(e) => setSelectedProvince(e.target.value ? Number(e.target.value) : null)}
                style={{
                  flex: 1,
                  minWidth: '150px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-primary)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                }}
              >
                <option value="">{t('subscription.selectProvince')}</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              {cities.length > 0 && (
                <select
                  value={selectedCity || ''}
                  onChange={(e) => setSelectedCity(e.target.value ? Number(e.target.value) : null)}
                  style={{
                    flex: 1,
                    minWidth: '150px',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-primary)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                  }}
                >
                  <option value="">{t('subscription.allCities')}</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              )}
            </div>
          )}

          {filterType === 'solarTerm' && (
            <select
              value={selectedSolarTerm || ''}
              onChange={(e) => setSelectedSolarTerm(e.target.value ? Number(e.target.value) : null)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-primary)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '14px',
              }}
            >
              <option value="">{t('subscription.selectSolarTerm')}</option>
              {solarTerms.map((term) => (
                <option key={term.id} value={term.id}>{term.name}</option>
              ))}
            </select>
          )}

          {filterType === 'category' && (
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value ? Number(e.target.value) : null)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-primary)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                fontSize: '14px',
              }}
            >
              <option value="">{t('subscription.selectCategory')}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          )}
        </div>

        {/* Generated URL */}
        {subscriptionUrl && (
          <div style={{ 
            backgroundColor: 'var(--bg-elevated)', 
            borderRadius: '12px', 
            padding: '24px', 
            marginBottom: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: '1px solid var(--border-secondary)'
          }}>
            <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>
              {t('subscription.yourLink')}
            </h2>
            <div style={{ 
              display: 'flex', 
              gap: '8px',
              alignItems: 'center',
            }}>
              <input
                type="text"
                value={subscriptionUrl}
                readOnly
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-primary)',
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontFamily: 'monospace',
                }}
              />
              <button
                onClick={handleCopy}
                style={{
                  padding: '12px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: copied ? '#10b981' : '#C41E3A',
                  color: 'white',
                  cursor: 'pointer',
                  fontWeight: '500',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.2s',
                }}
              >
                {copied ? t('subscription.copied') : t('subscription.copy')}
              </button>
            </div>
          </div>
        )}

        {/* Usage Instructions */}
        <div style={{ 
          backgroundColor: 'var(--bg-elevated)', 
          borderRadius: '12px', 
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid var(--border-secondary)'
        }}>
          <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>
            📖 {t('subscription.howToUse')}
          </h2>
          
          {subscriptionType === 'rss' ? (
            <div style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.8' }}>
              <p style={{ marginBottom: '12px' }}>{t('subscription.rssInstructions')}</p>
              <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text-primary)' }}>
                <li>Feedly</li>
                <li>Inoreader</li>
                <li>NetNewsWire</li>
                <li>Reeder</li>
              </ul>
            </div>
          ) : (
            <div style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.8' }}>
              <p style={{ marginBottom: '12px' }}>{t('subscription.icalInstructions')}</p>
              <ul style={{ paddingLeft: '20px', margin: 0, color: 'var(--text-primary)' }}>
                <li>Apple Calendar</li>
                <li>Google Calendar</li>
                <li>Microsoft Outlook</li>
              </ul>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
