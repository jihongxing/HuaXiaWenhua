import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components/common';
import { EntryCard, FilterPanel } from '@/components/entry';
import { entryApi } from '@/api/entry';
import type { EntryListParams } from '@/api/entry';
import type { Entry } from '@/api/types';

export default function EntryList() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [filters, setFilters] = useState<EntryListParams>({
    solarTermId: searchParams.get('solarTermId') ? Number(searchParams.get('solarTermId')) : undefined,
    provinceId: searchParams.get('provinceId') ? Number(searchParams.get('provinceId')) : undefined,
    cityId: searchParams.get('cityId') ? Number(searchParams.get('cityId')) : undefined,
    countyId: searchParams.get('countyId') ? Number(searchParams.get('countyId')) : undefined,
    categoryId: searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : undefined,
    heritageStatus: searchParams.get('heritageStatus') || undefined,
    sortBy: (searchParams.get('sortBy') as any) || 'heat',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 12,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    loadEntries();
  }, [filters, pagination.page]);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const response = await entryApi.getEntries({
        ...filters,
        keyword: keyword || undefined,
        page: pagination.page,
        pageSize: pagination.pageSize,
      });
      if (response.code === 0) {
        setEntries(response.data.list || []);
        setPagination(prev => ({
          ...prev,
          total: response.data.pagination?.total || 0,
          totalPages: response.data.pagination?.totalPages || 0,
        }));
      }
    } catch (error) {
      console.error('Failed to load entries:', error);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    loadEntries();
  };

  const handleFilterChange = (newFilters: any) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
    
    // Update URL params
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value !== undefined) params.set(key, String(value));
    });
    setSearchParams(params);
  };

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 获取当前筛选条件的描述
  const getFilterDescription = () => {
    const parts: string[] = [];
    if (filters.solarTermId) parts.push(t('search.solarTermFilter'));
    if (filters.provinceId) parts.push(t('search.regionFilter'));
    if (filters.categoryId) parts.push(t('search.categoryFilter'));
    if (filters.heritageStatus) parts.push(t('search.statusFilter'));
    return parts.length > 0 ? `${t('search.filterEnabled')}: ${parts.join('、')}` : '';
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      <Header />

      <main style={{ flex: 1 }}>
        {/* 页面头部 */}
        <div style={{ 
          background: 'linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-dark) 100%)',
          padding: '48px 0 32px'
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <span style={{ fontSize: '2rem' }}>📚</span>
              <h1 style={{ 
                fontSize: 'clamp(1.5rem, 4vw, 2rem)', 
                fontWeight: 700, 
                color: '#fff',
                fontFamily: 'var(--font-family-heading)'
              }}>
                {t('home.encyclopedia')}
              </h1>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9375rem', marginBottom: '24px' }}>
              {t('home.heroDesc')}
            </p>

            {/* 搜索框 */}
            <div style={{ 
              display: 'flex', 
              gap: '12px',
              maxWidth: '600px'
            }}>
              <div style={{ 
                flex: 1, 
                position: 'relative',
                display: 'flex',
                alignItems: 'center'
              }}>
                <span style={{ 
                  position: 'absolute', 
                  left: '16px', 
                  color: 'var(--text-tertiary)',
                  pointerEvents: 'none'
                }}>
                  🔍
                </span>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={t('search.placeholder')}
                  style={{
                    width: '100%',
                    padding: '14px 16px 14px 48px',
                    border: 'none',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.95)',
                    color: '#1a1a1a',
                    fontSize: '0.9375rem',
                    outline: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                />
              </div>
              <button 
                onClick={handleSearch} 
                style={{
                  padding: '14px 28px',
                  background: '#fff',
                  color: 'var(--brand-primary)',
                  border: 'none',
                  borderRadius: '12px',
                  fontWeight: 600,
                  fontSize: '0.9375rem',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  transition: 'transform 0.2s'
                }}
              >
                {t('common.search')}
              </button>
            </div>
          </div>
        </div>

        {/* 主内容区 */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
          {/* 统计信息 */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {t('search.found')} <strong style={{ color: 'var(--brand-primary)' }}>{pagination.total}</strong> {t('search.records')}
              </span>
              {getFilterDescription() && (
                <span style={{ 
                  fontSize: '0.75rem', 
                  color: 'var(--text-tertiary)',
                  background: 'var(--bg-secondary)',
                  padding: '4px 10px',
                  borderRadius: '12px'
                }}>
                  {getFilterDescription()}
                </span>
              )}
            </div>
            <Link
              to="/contribute"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                background: 'var(--brand-primary)',
                color: '#fff',
                borderRadius: '8px',
                fontSize: '0.875rem',
                fontWeight: 500,
                textDecoration: 'none'
              }}
            >
              <span>✍️</span>
              {t('common.contributeFolk')}
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {/* 侧边筛选栏 - 桌面端显示 */}
            <aside style={{ 
              width: '280px', 
              flexShrink: 0,
              display: 'none'
            }} className="filter-sidebar">
              <style>{`@media (min-width: 1024px) { .filter-sidebar { display: block !important; } }`}</style>
              <div style={{ position: 'sticky', top: '88px' }}>
                <FilterPanel filters={filters} onFilterChange={handleFilterChange} />
              </div>
            </aside>

            {/* 移动端筛选 - 始终显示 */}
            <div style={{ width: '100%', marginBottom: '16px' }} className="filter-mobile">
              <style>{`@media (min-width: 1024px) { .filter-mobile { display: none !important; } }`}</style>
              <FilterPanel filters={filters} onFilterChange={handleFilterChange} />
            </div>

            {/* 条目列表 */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {loading ? (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  padding: '80px 20px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '16px'
                }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    border: '3px solid var(--border-primary)',
                    borderTopColor: 'var(--brand-primary)',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <p style={{ marginTop: '16px', color: 'var(--text-secondary)' }}>
                    {t('common.loading')}
                  </p>
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </div>
              ) : entries.length > 0 ? (
                <>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '20px'
                  }}>
                    {entries.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} />
                    ))}
                  </div>

                  {/* 分页 */}
                  {pagination.totalPages > 1 && (
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      alignItems: 'center', 
                      gap: '8px',
                      marginTop: '40px',
                      flexWrap: 'wrap'
                    }}>
                      <button
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                        style={{
                          padding: '10px 16px',
                          border: '1px solid var(--border-primary)',
                          borderRadius: '8px',
                          background: 'var(--bg-elevated)',
                          color: pagination.page === 1 ? 'var(--text-disabled)' : 'var(--text-primary)',
                          cursor: pagination.page === 1 ? 'not-allowed' : 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        {t('common.prev')}
                      </button>
                      
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        let pageNum;
                        if (pagination.totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (pagination.page <= 3) {
                          pageNum = i + 1;
                        } else if (pagination.page >= pagination.totalPages - 2) {
                          pageNum = pagination.totalPages - 4 + i;
                        } else {
                          pageNum = pagination.page - 2 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '8px',
                              border: pagination.page === pageNum ? 'none' : '1px solid var(--border-primary)',
                              background: pagination.page === pageNum ? 'var(--brand-primary)' : 'var(--bg-elevated)',
                              color: pagination.page === pageNum ? '#fff' : 'var(--text-primary)',
                              cursor: 'pointer',
                              fontWeight: pagination.page === pageNum ? 600 : 400,
                              fontSize: '0.875rem'
                            }}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => handlePageChange(pagination.page + 1)}
                        disabled={pagination.page === pagination.totalPages}
                        style={{
                          padding: '10px 16px',
                          border: '1px solid var(--border-primary)',
                          borderRadius: '8px',
                          background: 'var(--bg-elevated)',
                          color: pagination.page === pagination.totalPages ? 'var(--text-disabled)' : 'var(--text-primary)',
                          cursor: pagination.page === pagination.totalPages ? 'not-allowed' : 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        {t('common.next')}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '80px 20px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '16px'
                }}>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>📭</div>
                  <h3 style={{ 
                    fontSize: '1.25rem', 
                    fontWeight: 600, 
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}>
                    {t('search.noResults')}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                    {t('search.tryAdjust')}
                  </p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => { setFilters({ sortBy: 'heat' }); setKeyword(''); }}
                      style={{
                        padding: '10px 20px',
                        background: 'var(--bg-elevated)',
                        color: 'var(--brand-primary)',
                        border: '1px solid var(--brand-primary)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 500
                      }}
                    >
                      {t('search.clearFilters')}
                    </button>
                    <Link
                      to="/contribute"
                      style={{
                        padding: '10px 20px',
                        background: 'var(--brand-primary)',
                        color: '#fff',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        fontWeight: 500
                      }}
                    >
                      {t('search.beFirstContributor')}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
