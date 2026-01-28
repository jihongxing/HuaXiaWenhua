import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import { Header, Footer } from '@/components/common';
import { entryApi } from '@/api/entry';
import { baseDataApi } from '@/api/baseData';
import { useAuthStore } from '@/store/authStore';
import type { CreateEntryData } from '@/api/entry';
import type { SolarTerm, Category, Region } from '@/api/types';

export default function EntryCreate() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, _hasHydrated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  
  // Base data
  const [solarTerms, setSolarTerms] = useState<SolarTerm[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [cities, setCities] = useState<Region[]>([]);
  const [counties, setCounties] = useState<Region[]>([]);

  const [formData, setFormData] = useState<CreateEntryData>({
    title: '',
    categoryId: 0,
    solarTermId: undefined,
    provinceId: undefined,
    cityId: undefined,
    countyId: undefined,
    summary: '',
    description: '',
  });

  // Load base data on mount
  useEffect(() => {
    loadBaseData();
  }, []);

  // Load cities when province changes
  useEffect(() => {
    if (formData.provinceId) {
      loadRegions(formData.provinceId, setCities);
    } else {
      setCities([]);
      setCounties([]);
    }
  }, [formData.provinceId]);

  // Load counties when city changes
  useEffect(() => {
    if (formData.cityId) {
      loadRegions(formData.cityId, setCounties);
    } else {
      setCounties([]);
    }
  }, [formData.cityId]);

  const loadBaseData = async () => {
    try {
      const [termsRes, categoriesRes, provincesRes] = await Promise.all([
        baseDataApi.getSolarTerms(),
        baseDataApi.getCategories(),
        baseDataApi.getRegions({ level: 1 }),
      ]);
      if (termsRes.code === 0) setSolarTerms(termsRes.data || []);
      if (categoriesRes.code === 0) setCategories(categoriesRes.data || []);
      if (provincesRes.code === 0) setProvinces(provincesRes.data || []);
    } catch (error) {
      console.error('Failed to load base data:', error);
    }
  };

  const loadRegions = async (parentId: number, setter: (regions: Region[]) => void) => {
    try {
      const response = await baseDataApi.getRegions({ parentId });
      if (response.code === 0) {
        setter(response.data || []);
      }
    } catch (error) {
      console.error('Failed to load regions:', error);
    }
  };

  const handleChange = (field: keyof CreateEntryData, value: any) => {
    const newData = { ...formData, [field]: value };
    // Clear child regions when parent changes
    if (field === 'provinceId') {
      newData.cityId = undefined;
      newData.countyId = undefined;
    } else if (field === 'cityId') {
      newData.countyId = undefined;
    }
    setFormData(newData);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // 清理数据，移除空值和无效值
      const submitData: CreateEntryData = {
        title: formData.title,
        categoryId: formData.categoryId,
      };
      
      // 只添加有值的可选字段
      if (formData.aliases?.length) submitData.aliases = formData.aliases;
      if (formData.summary) submitData.summary = formData.summary;
      if (formData.solarTermId) submitData.solarTermId = formData.solarTermId;
      if (formData.lunarDate) submitData.lunarDate = formData.lunarDate;
      if (formData.duration) submitData.duration = formData.duration;
      if (formData.frequency) submitData.frequency = formData.frequency;
      if (formData.provinceId) submitData.provinceId = formData.provinceId;
      if (formData.cityId) submitData.cityId = formData.cityId;
      if (formData.countyId) submitData.countyId = formData.countyId;
      if (formData.specificLocation) submitData.specificLocation = formData.specificLocation;
      if (formData.description) submitData.description = formData.description;
      if (formData.culturalMeaning) submitData.culturalMeaning = formData.culturalMeaning;
      if (formData.historicalOrigin) submitData.historicalOrigin = formData.historicalOrigin;
      if (formData.relatedLegends) submitData.relatedLegends = formData.relatedLegends;
      if (formData.taboos) submitData.taboos = formData.taboos;
      if (formData.heritageStatus) submitData.heritageStatus = formData.heritageStatus;
      if (formData.protectionLevel) submitData.protectionLevel = formData.protectionLevel;
      if (formData.lastHeldYear) submitData.lastHeldYear = formData.lastHeldYear;
      if (formData.participantScale) submitData.participantScale = formData.participantScale;
      
      console.log('Submitting entry:', submitData);
      
      const response = await entryApi.createEntry(submitData);
      console.log('Create entry response:', response);
      
      // 处理双层 data 包装
      const result = (response.data as any)?.data || response.data;
      if (response.code === 0 || result?.id) {
        alert(t('entry.submitSuccess'));
        navigate('/user/entries');
      }
    } catch (error: any) {
      console.error('Failed to create entry:', error);
      console.error('Error response:', error.response?.data);
      alert(t('entry.submitFailed') + (error.response?.data?.message ? `: ${error.response.data.message}` : ''));
    } finally {
      setLoading(false);
    }
  };

  // Styles
  const inputStyle = {
    width: '100%',
    padding: '12px 16px',
    border: '1.5px solid var(--border-primary)',
    borderRadius: '12px',
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontSize: '0.9375rem',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: '8px'
  };

  const selectStyle = {
    ...inputStyle,
    cursor: 'pointer'
  };

  const stepNames = [
    t('contribute.steps.basicInfo'),
    t('contribute.steps.timeLocation'),
    t('contribute.steps.detailContent'),
    t('contribute.steps.previewSubmit')
  ];

  // Get region display name
  const getRegionName = (id: number | undefined, list: Region[]) => {
    if (!id) return '';
    const region = list.find(r => r.id === id);
    return region?.name || '';
  };

  const getSolarTermName = (id: number | undefined) => {
    if (!id) return '';
    const term = solarTerms.find(t => t.id === id);
    return term?.name || '';
  };

  const getCategoryName = (id: number | undefined) => {
    if (!id) return '';
    const cat = categories.find(c => c.id === id);
    return cat?.name || '';
  };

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
            <div style={{ fontSize: '4rem', marginBottom: '24px' }}>🔐</div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
              {t('auth.loginRequired')}
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', lineHeight: 1.6 }}>
              {t('auth.loginToContribute')}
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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero Header */}
        <div style={{
          background: 'linear-gradient(135deg, #C41E3A 0%, #E85A71 50%, #D4A017 100%)',
          padding: '48px 16px',
          marginBottom: '32px'
        }}>
          <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✍️</div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'white', marginBottom: '12px' }}>
              {t('nav.submit')}
            </h1>
            <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.9)' }}>
              {t('contribute.heroSubtitle')}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 16px 48px' }}>
          {/* Step Indicator */}
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {[1, 2, 3, 4].map((s, index) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '1rem',
                      background: step >= s ? 'var(--brand-primary)' : 'var(--bg-secondary)',
                      color: step >= s ? 'white' : 'var(--text-tertiary)',
                      border: step >= s ? 'none' : '2px solid var(--border-primary)',
                      transition: 'all 0.3s'
                    }}>
                      {step > s ? '✓' : s}
                    </div>
                    <span style={{
                      fontSize: '0.75rem',
                      color: step >= s ? 'var(--brand-primary)' : 'var(--text-tertiary)',
                      marginTop: '8px',
                      fontWeight: step === s ? 600 : 400
                    }}>
                      {stepNames[index]}
                    </span>
                  </div>
                  {s < 4 && (
                    <div style={{
                      width: '60px',
                      height: '3px',
                      margin: '0 8px',
                      marginBottom: '24px',
                      borderRadius: '2px',
                      background: step > s ? 'var(--brand-primary)' : 'var(--border-primary)',
                      transition: 'background 0.3s'
                    }} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '1.5rem' }}>📝</span>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.basicInfoTitle')}</h2>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label style={labelStyle}>
                      {t('contribute.folkName')} <span style={{ color: 'var(--brand-primary)' }}>{t('contribute.required')}</span>
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleChange('title', e.target.value)}
                      style={inputStyle}
                      placeholder={t('contribute.folkNamePlaceholder')}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{t('contribute.aliases')}</label>
                    <input
                      type="text"
                      value={formData.aliases?.join('、') || ''}
                      onChange={(e) => handleChange('aliases', e.target.value ? e.target.value.split('、') : [])}
                      style={inputStyle}
                      placeholder={t('contribute.aliasesPlaceholder')}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>
                      {t('contribute.category')} <span style={{ color: 'var(--brand-primary)' }}>{t('contribute.required')}</span>
                    </label>
                    <select
                      value={formData.categoryId || ''}
                      onChange={(e) => handleChange('categoryId', e.target.value ? Number(e.target.value) : undefined)}
                      style={selectStyle}
                    >
                      <option value="">{t('contribute.selectCategory')}</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>{t('contribute.summary')}</label>
                    <textarea
                      value={formData.summary || ''}
                      onChange={(e) => handleChange('summary', e.target.value)}
                      rows={3}
                      style={{ ...inputStyle, resize: 'vertical' }}
                      placeholder={t('contribute.summaryPlaceholder')}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '32px' }}>
                  <button
                    onClick={() => setStep(2)}
                    disabled={!formData.title || !formData.categoryId}
                    style={{
                      padding: '12px 32px',
                      borderRadius: '12px',
                      border: 'none',
                      background: (!formData.title || !formData.categoryId) ? 'var(--bg-tertiary)' : 'var(--brand-primary)',
                      color: (!formData.title || !formData.categoryId) ? 'var(--text-tertiary)' : 'white',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: (!formData.title || !formData.categoryId) ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {t('contribute.nextStep')} →
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Location & Time */}
            {step === 2 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '1.5rem' }}>📍</span>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.timeLocationTitle')}</h2>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {/* Region Selection */}
                  <div style={{
                    background: 'var(--bg-secondary)',
                    borderRadius: '12px',
                    padding: '20px',
                    border: '1px solid var(--border-secondary)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                      <span>🗺️</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.regionSelection')}</span>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.province')}</label>
                        <select
                          value={formData.provinceId || ''}
                          onChange={(e) => handleChange('provinceId', e.target.value ? Number(e.target.value) : undefined)}
                          style={{ ...selectStyle, padding: '10px 12px' }}
                        >
                          <option value="">{t('contribute.selectProvince')}</option>
                          {provinces.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.city')}</label>
                        <select
                          value={formData.cityId || ''}
                          onChange={(e) => handleChange('cityId', e.target.value ? Number(e.target.value) : undefined)}
                          style={{ ...selectStyle, padding: '10px 12px' }}
                          disabled={cities.length === 0}
                        >
                          <option value="">{t('contribute.selectCity')}</option>
                          {cities.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.county')}</label>
                        <select
                          value={formData.countyId || ''}
                          onChange={(e) => handleChange('countyId', e.target.value ? Number(e.target.value) : undefined)}
                          style={{ ...selectStyle, padding: '10px 12px' }}
                          disabled={counties.length === 0}
                        >
                          <option value="">{t('contribute.selectCounty')}</option>
                          {counties.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ marginTop: '12px' }}>
                      <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.specificLocation')}</label>
                      <input
                        type="text"
                        value={formData.specificLocation || ''}
                        onChange={(e) => handleChange('specificLocation', e.target.value)}
                        style={{ ...inputStyle, padding: '10px 12px' }}
                        placeholder={t('contribute.specificLocationPlaceholder')}
                      />
                    </div>
                  </div>

                  {/* Time Selection */}
                  <div style={{
                    background: 'var(--bg-secondary)',
                    borderRadius: '12px',
                    padding: '20px',
                    border: '1px solid var(--border-secondary)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                      <span>🌿</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.timeInfo')}</span>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.solarTerm')}</label>
                        <select
                          value={formData.solarTermId || ''}
                          onChange={(e) => handleChange('solarTermId', e.target.value ? Number(e.target.value) : undefined)}
                          style={{ ...selectStyle, padding: '10px 12px' }}
                        >
                          <option value="">{t('contribute.selectSolarTerm')}</option>
                          {solarTerms.map((term) => (
                            <option key={term.id} value={term.id}>{term.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.lunarDate')}</label>
                        <input
                          type="text"
                          value={formData.lunarDate || ''}
                          onChange={(e) => handleChange('lunarDate', e.target.value)}
                          style={{ ...inputStyle, padding: '10px 12px' }}
                          placeholder={t('contribute.lunarDatePlaceholder')}
                        />
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.duration')}</label>
                        <input
                          type="text"
                          value={formData.duration || ''}
                          onChange={(e) => handleChange('duration', e.target.value)}
                          style={{ ...inputStyle, padding: '10px 12px' }}
                          placeholder={t('contribute.durationPlaceholder')}
                        />
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.frequency')}</label>
                        <input
                          type="text"
                          value={formData.frequency || ''}
                          onChange={(e) => handleChange('frequency', e.target.value)}
                          style={{ ...inputStyle, padding: '10px 12px' }}
                          placeholder={t('contribute.frequencyPlaceholder')}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
                  <button
                    onClick={() => setStep(1)}
                    style={{
                      padding: '12px 32px',
                      borderRadius: '12px',
                      border: '2px solid var(--border-primary)',
                      background: 'transparent',
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    ← {t('contribute.prevStep')}
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    style={{
                      padding: '12px 32px',
                      borderRadius: '12px',
                      border: 'none',
                      background: 'var(--brand-primary)',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {t('contribute.nextStep')} →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Content */}
            {step === 3 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '1.5rem' }}>📖</span>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.detailContentTitle')}</h2>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <label style={labelStyle}>{t('contribute.description')}</label>
                    <textarea
                      value={formData.description || ''}
                      onChange={(e) => handleChange('description', e.target.value)}
                      rows={6}
                      style={{ ...inputStyle, resize: 'vertical' }}
                      placeholder={t('contribute.descriptionPlaceholder')}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{t('contribute.culturalMeaning')}</label>
                    <textarea
                      value={formData.culturalMeaning || ''}
                      onChange={(e) => handleChange('culturalMeaning', e.target.value)}
                      rows={4}
                      style={{ ...inputStyle, resize: 'vertical' }}
                      placeholder={t('contribute.culturalMeaningPlaceholder')}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{t('contribute.historicalOrigin')}</label>
                    <textarea
                      value={formData.historicalOrigin || ''}
                      onChange={(e) => handleChange('historicalOrigin', e.target.value)}
                      rows={4}
                      style={{ ...inputStyle, resize: 'vertical' }}
                      placeholder={t('contribute.historicalOriginPlaceholder')}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{t('contribute.relatedLegends')}</label>
                    <textarea
                      value={formData.relatedLegends || ''}
                      onChange={(e) => handleChange('relatedLegends', e.target.value)}
                      rows={3}
                      style={{ ...inputStyle, resize: 'vertical' }}
                      placeholder={t('contribute.relatedLegendsPlaceholder')}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>{t('contribute.taboos')}</label>
                    <textarea
                      value={formData.taboos || ''}
                      onChange={(e) => handleChange('taboos', e.target.value)}
                      rows={2}
                      style={{ ...inputStyle, resize: 'vertical' }}
                      placeholder={t('contribute.taboosPlaceholder')}
                    />
                  </div>

                  {/* Heritage Status */}
                  <div style={{
                    background: 'var(--bg-secondary)',
                    borderRadius: '12px',
                    padding: '20px',
                    border: '1px solid var(--border-secondary)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                      <span>🏛️</span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.heritageStatusSection')}</span>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.heritageStatus')}</label>
                        <select
                          value={formData.heritageStatus || ''}
                          onChange={(e) => handleChange('heritageStatus', e.target.value || undefined)}
                          style={{ ...selectStyle, padding: '10px 12px' }}
                        >
                          <option value="">{t('contribute.selectStatus')}</option>
                          <option value="active">{t('contribute.statusActive')}</option>
                          <option value="endangered">{t('contribute.statusEndangered')}</option>
                          <option value="reviving">{t('contribute.statusReviving')}</option>
                          <option value="extinct">{t('contribute.statusExtinct')}</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.protectionLevel')}</label>
                        <select
                          value={formData.protectionLevel || ''}
                          onChange={(e) => handleChange('protectionLevel', e.target.value || undefined)}
                          style={{ ...selectStyle, padding: '10px 12px' }}
                        >
                          <option value="">{t('contribute.selectLevel')}</option>
                          <option value="national">{t('contribute.levelNational')}</option>
                          <option value="provincial">{t('contribute.levelProvincial')}</option>
                          <option value="city">{t('contribute.levelMunicipal')}</option>
                          <option value="county">{t('contribute.levelCounty')}</option>
                          <option value="none">{t('contribute.levelNone')}</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.lastHeldYear')}</label>
                        <input
                          type="number"
                          value={formData.lastHeldYear || ''}
                          onChange={(e) => handleChange('lastHeldYear', e.target.value ? Number(e.target.value) : undefined)}
                          style={{ ...inputStyle, padding: '10px 12px' }}
                          placeholder={t('contribute.lastHeldYearPlaceholder')}
                        />
                      </div>

                      <div>
                        <label style={{ ...labelStyle, fontSize: '0.8125rem' }}>{t('contribute.participantScale')}</label>
                        <input
                          type="text"
                          value={formData.participantScale || ''}
                          onChange={(e) => handleChange('participantScale', e.target.value)}
                          style={{ ...inputStyle, padding: '10px 12px' }}
                          placeholder={t('contribute.participantScalePlaceholder')}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  <div>
                    <label style={labelStyle}>{t('contribute.tags')}</label>
                    <input
                      type="text"
                      value={formData.tagNames?.join('、') || ''}
                      onChange={(e) => handleChange('tagNames', e.target.value ? e.target.value.split('、') : [])}
                      style={inputStyle}
                      placeholder={t('contribute.tagsPlaceholder')}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
                  <button
                    onClick={() => setStep(2)}
                    style={{
                      padding: '12px 32px',
                      borderRadius: '12px',
                      border: '2px solid var(--border-primary)',
                      background: 'transparent',
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: 'pointer'
                    }}
                  >
                    ← {t('contribute.prevStep')}
                  </button>
                  <button
                    onClick={() => setStep(4)}
                    style={{
                      padding: '12px 32px',
                      borderRadius: '12px',
                      border: 'none',
                      background: 'var(--brand-primary)',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: 'pointer'
                    }}
                  >
                    {t('contribute.nextStep')} →
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Preview & Submit */}
            {step === 4 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '1.5rem' }}>👁️</span>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{t('contribute.previewTitle')}</h2>
                </div>
                
                {/* Preview Card */}
                <div style={{
                  background: 'var(--bg-secondary)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid var(--border-secondary)'
                }}>
                  {/* Preview Header */}
                  <div style={{
                    background: 'linear-gradient(135deg, #C41E3A 0%, #E85A71 100%)',
                    padding: '24px',
                    color: 'white'
                  }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px' }}>
                      {formData.title}
                    </h3>
                    {formData.aliases && formData.aliases.length > 0 && (
                      <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                        {t('contribute.previewAliases')}：{formData.aliases.join('、')}
                      </p>
                    )}
                  </div>

                  {/* Preview Content */}
                  <div style={{ padding: '24px' }}>
                    {/* Tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                      {formData.categoryId && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          background: 'rgba(196, 30, 58, 0.1)',
                          color: 'var(--brand-primary)',
                          fontSize: '0.8125rem',
                          fontWeight: 500
                        }}>
                          📂 {getCategoryName(formData.categoryId)}
                        </span>
                      )}
                      {formData.solarTermId && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          background: 'rgba(46, 139, 87, 0.1)',
                          color: '#2E8B57',
                          fontSize: '0.8125rem',
                          fontWeight: 500
                        }}>
                          🌿 {getSolarTermName(formData.solarTermId)}
                        </span>
                      )}
                      {formData.provinceId && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          background: 'rgba(24, 144, 255, 0.1)',
                          color: '#1890FF',
                          fontSize: '0.8125rem',
                          fontWeight: 500
                        }}>
                          📍 {getRegionName(formData.provinceId, provinces)}
                          {formData.cityId && ` · ${getRegionName(formData.cityId, cities)}`}
                        </span>
                      )}
                      {formData.heritageStatus && (
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          background: formData.heritageStatus === 'active' ? 'rgba(82, 196, 26, 0.1)' : 
                                     formData.heritageStatus === 'endangered' ? 'rgba(255, 77, 79, 0.1)' : 'rgba(250, 173, 20, 0.1)',
                          color: formData.heritageStatus === 'active' ? '#52C41A' : 
                                formData.heritageStatus === 'endangered' ? '#FF4D4F' : '#FAAD14',
                          fontSize: '0.8125rem',
                          fontWeight: 500
                        }}>
                          🏛️ {formData.heritageStatus === 'active' ? t('contribute.statusActive') : 
                              formData.heritageStatus === 'endangered' ? t('contribute.statusEndangered') : 
                              formData.heritageStatus === 'reviving' ? t('contribute.statusReviving') : t('contribute.statusExtinct')}
                        </span>
                      )}
                    </div>

                    {/* Summary */}
                    {formData.summary && (
                      <div style={{ marginBottom: '20px' }}>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6 }}>
                          {formData.summary}
                        </p>
                      </div>
                    )}

                    {/* Info Grid */}
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(2, 1fr)', 
                      gap: '12px',
                      marginBottom: '20px'
                    }}>
                      {formData.lunarDate && (
                        <div style={{ 
                          padding: '12px', 
                          background: 'var(--bg-primary)', 
                          borderRadius: '8px',
                          border: '1px solid var(--border-secondary)'
                        }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>{t('contribute.lunarDate')}</div>
                          <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{formData.lunarDate}</div>
                        </div>
                      )}
                      {formData.duration && (
                        <div style={{ 
                          padding: '12px', 
                          background: 'var(--bg-primary)', 
                          borderRadius: '8px',
                          border: '1px solid var(--border-secondary)'
                        }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>{t('contribute.duration')}</div>
                          <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{formData.duration}</div>
                        </div>
                      )}
                      {formData.frequency && (
                        <div style={{ 
                          padding: '12px', 
                          background: 'var(--bg-primary)', 
                          borderRadius: '8px',
                          border: '1px solid var(--border-secondary)'
                        }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>{t('contribute.frequency')}</div>
                          <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{formData.frequency}</div>
                        </div>
                      )}
                      {formData.participantScale && (
                        <div style={{ 
                          padding: '12px', 
                          background: 'var(--bg-primary)', 
                          borderRadius: '8px',
                          border: '1px solid var(--border-secondary)'
                        }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>{t('contribute.participantScale')}</div>
                          <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{formData.participantScale}</div>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    {formData.description && (
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                          {t('contribute.description')}
                        </h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                          {formData.description}
                        </p>
                      </div>
                    )}

                    {/* Cultural Meaning */}
                    {formData.culturalMeaning && (
                      <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                          {t('contribute.culturalMeaning')}
                        </h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                          {formData.culturalMeaning}
                        </p>
                      </div>
                    )}

                    {/* Tags */}
                    {formData.tagNames && formData.tagNames.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {formData.tagNames.map((tag, index) => (
                          <span key={index} style={{
                            padding: '4px 10px',
                            borderRadius: '4px',
                            background: 'var(--bg-primary)',
                            color: 'var(--text-secondary)',
                            fontSize: '0.8125rem',
                            border: '1px solid var(--border-primary)'
                          }}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Notice */}
                <div style={{
                  marginTop: '20px',
                  padding: '16px',
                  background: 'rgba(250, 173, 20, 0.1)',
                  borderRadius: '12px',
                  border: '1px solid rgba(250, 173, 20, 0.3)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ fontSize: '1.25rem' }}>💡</span>
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{t('entry.submitNotice')}</p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {t('entry.submitNoticeDesc')}
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
                  <button
                    onClick={() => setStep(3)}
                    style={{
                      padding: '12px 32px',
                      borderRadius: '12px',
                      border: '2px solid var(--border-primary)',
                      background: 'transparent',
                      color: 'var(--text-secondary)',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: 'pointer'
                    }}
                  >
                    ← {t('contribute.prevStep')}
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    style={{
                      padding: '14px 40px',
                      borderRadius: '12px',
                      border: 'none',
                      background: loading ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, #C41E3A 0%, #E85A71 100%)',
                      color: 'white',
                      fontWeight: 600,
                      fontSize: '1rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      boxShadow: loading ? 'none' : '0 4px 12px rgba(196, 30, 58, 0.3)',
                      transition: 'all 0.2s'
                    }}
                  >
                    {loading ? t('entry.submitting') : `✨ ${t('entry.submitEntry')}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
