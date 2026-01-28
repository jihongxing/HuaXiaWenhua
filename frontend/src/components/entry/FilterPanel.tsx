import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { baseDataApi } from '@/api/baseData';
import type { SolarTerm, Category, Region } from '@/api/types';

interface FilterPanelProps {
  filters: {
    solarTermId?: number;
    provinceId?: number;
    cityId?: number;
    countyId?: number;
    categoryId?: number;
    heritageStatus?: string;
    sortBy?: string;
  };
  onFilterChange: (filters: any) => void;
}

export default function FilterPanel({ filters, onFilterChange }: FilterPanelProps) {
  const { t } = useTranslation();
  const [solarTerms, setSolarTerms] = useState<SolarTerm[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [cities, setCities] = useState<Region[]>([]);
  const [counties, setCounties] = useState<Region[]>([]);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    loadBaseData();
  }, []);

  // 加载城市
  useEffect(() => {
    if (filters.provinceId) {
      loadRegions(filters.provinceId, setCities);
    } else {
      setCities([]);
      setCounties([]);
    }
  }, [filters.provinceId]);

  // 加载区县
  useEffect(() => {
    if (filters.cityId) {
      loadRegions(filters.cityId, setCounties);
    } else {
      setCounties([]);
    }
  }, [filters.cityId]);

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

  const handleChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value || undefined };
    
    // 清除下级筛选
    if (key === 'provinceId') {
      newFilters.cityId = undefined;
      newFilters.countyId = undefined;
    } else if (key === 'cityId') {
      newFilters.countyId = undefined;
    }
    
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    onFilterChange({ sortBy: 'heat' });
  };

  const hasActiveFilters = Object.entries(filters).some(([k, v]) => v !== undefined && k !== 'sortBy');

  const selectStyle = {
    width: '100%',
    padding: '10px 12px',
    border: '1.5px solid var(--border-primary)',
    borderRadius: '10px',
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
    outline: 'none',
    cursor: 'pointer',
    transition: 'border-color 0.2s'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.8125rem',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: '6px'
  };

  return (
    <div style={{
      background: 'var(--bg-elevated)',
      borderRadius: '16px',
      border: '1px solid var(--border-secondary)',
      overflow: 'hidden',
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
    }}>
      {/* 标题栏 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px',
        borderBottom: '1px solid var(--border-secondary)',
        background: 'var(--bg-secondary)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.125rem' }}>🔍</span>
          <h3 style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9375rem' }}>
            {t('search.filters')}
          </h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              style={{
                fontSize: '0.8125rem',
                color: 'var(--brand-primary)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              {t('search.clearFilters')}
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '4px',
              display: 'block'
            }}
            className="filter-toggle-btn"
          >
            <style>{`@media (min-width: 1024px) { .filter-toggle-btn { display: none !important; } }`}</style>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d={isExpanded ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} />
            </svg>
          </button>
        </div>
      </div>

      {/* 筛选内容 */}
      <div 
        style={{ 
          padding: '16px',
          display: isExpanded ? 'block' : 'none'
        }}
        className="filter-content"
      >
        <style>{`@media (min-width: 1024px) { .filter-content { display: block !important; } }`}</style>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* 地区筛选 - 四级联动 */}
          <div style={{ 
            background: 'var(--bg-secondary)', 
            borderRadius: '12px', 
            padding: '14px',
            border: '1px solid var(--border-secondary)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              marginBottom: '12px',
              color: 'var(--text-primary)',
              fontWeight: 600,
              fontSize: '0.875rem'
            }}>
              <span>📍</span>
              <span>地区</span>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {/* 省份 */}
              <div>
                <label style={labelStyle}>省/自治区/直辖市</label>
                <select
                  value={filters.provinceId || ''}
                  onChange={(e) => handleChange('provinceId', e.target.value ? Number(e.target.value) : undefined)}
                  style={selectStyle}
                >
                  <option value="">全部省份</option>
                  {provinces.map((province) => (
                    <option key={province.id} value={province.id}>
                      {province.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 城市 */}
              {cities.length > 0 && (
                <div>
                  <label style={labelStyle}>市/地区</label>
                  <select
                    value={filters.cityId || ''}
                    onChange={(e) => handleChange('cityId', e.target.value ? Number(e.target.value) : undefined)}
                    style={selectStyle}
                  >
                    <option value="">全部城市</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* 区县 */}
              {counties.length > 0 && (
                <div>
                  <label style={labelStyle}>区/县</label>
                  <select
                    value={filters.countyId || ''}
                    onChange={(e) => handleChange('countyId', e.target.value ? Number(e.target.value) : undefined)}
                    style={selectStyle}
                  >
                    <option value="">全部区县</option>
                    {counties.map((county) => (
                      <option key={county.id} value={county.id}>
                        {county.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* 节气筛选 */}
          <div>
            <label style={labelStyle}>
              <span style={{ marginRight: '6px' }}>🌿</span>
              {t('entry.solarTerm')}
            </label>
            <select
              value={filters.solarTermId || ''}
              onChange={(e) => handleChange('solarTermId', e.target.value ? Number(e.target.value) : undefined)}
              style={selectStyle}
            >
              <option value="">全部节气</option>
              {solarTerms.map((term) => (
                <option key={term.id} value={term.id}>
                  {term.name}
                </option>
              ))}
            </select>
          </div>

          {/* 分类筛选 */}
          <div>
            <label style={labelStyle}>
              <span style={{ marginRight: '6px' }}>📂</span>
              {t('entry.category')}
            </label>
            <select
              value={filters.categoryId || ''}
              onChange={(e) => handleChange('categoryId', e.target.value ? Number(e.target.value) : undefined)}
              style={selectStyle}
            >
              <option value="">全部分类</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* 传承状态 */}
          <div>
            <label style={labelStyle}>
              <span style={{ marginRight: '6px' }}>🏛️</span>
              {t('entry.heritageStatus')}
            </label>
            <select
              value={filters.heritageStatus || ''}
              onChange={(e) => handleChange('heritageStatus', e.target.value || undefined)}
              style={selectStyle}
            >
              <option value="">全部状态</option>
              <option value="active">{t('heritageStatus.active')}</option>
              <option value="endangered">{t('heritageStatus.endangered')}</option>
              <option value="reviving">{t('heritageStatus.reviving')}</option>
              <option value="extinct">{t('heritageStatus.extinct')}</option>
            </select>
          </div>

          {/* 排序 */}
          <div>
            <label style={labelStyle}>
              <span style={{ marginRight: '6px' }}>📊</span>
              {t('search.sortBy')}
            </label>
            <select
              value={filters.sortBy || 'heat'}
              onChange={(e) => handleChange('sortBy', e.target.value)}
              style={selectStyle}
            >
              <option value="heat">{t('search.sortOptions.heat')}</option>
              <option value="approval">{t('search.sortOptions.approval')}</option>
              <option value="newest">{t('search.sortOptions.newest')}</option>
              <option value="views">{t('search.sortOptions.views')}</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
