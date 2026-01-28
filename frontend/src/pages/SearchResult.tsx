import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Header, Footer } from '@/components/common';
import { EntryCard, FilterPanel } from '@/components/entry';
import { entryApi } from '@/api/entry';
import type { EntryListParams } from '@/api/entry';
import type { Entry } from '@/api/types';

export default function SearchResult() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const keyword = searchParams.get('q') || '';
  const filters: EntryListParams = {
    keyword,
    solarTermId: searchParams.get('solarTermId') ? Number(searchParams.get('solarTermId')) : undefined,
    provinceId: searchParams.get('provinceId') ? Number(searchParams.get('provinceId')) : undefined,
    categoryId: searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : undefined,
    sortBy: (searchParams.get('sortBy') as any) || 'heat',
  };

  useEffect(() => {
    loadEntries();
  }, [searchParams]);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const response = await entryApi.getEntries({ ...filters, page, pageSize: 20 });
      if (response.code === 0) {
        setEntries(response.data.list);
        setTotal(response.data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to load entries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters: any) => {
    const params = new URLSearchParams();
    if (keyword) params.set('q', keyword);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) params.set(key, String(value));
    });
    setSearchParams(params);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-secondary)]">
      <style>{`
        .search-layout { display: flex; flex-direction: column; gap: 2rem; }
        .search-sidebar { width: 100%; }
        .search-content { width: 100%; }
        .search-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        @media (min-width: 768px) {
          .search-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (min-width: 1024px) {
          .search-layout { flex-direction: row; }
          .search-sidebar { width: 280px; flex-shrink: 0; }
          .search-content { flex: 1; }
        }
        @media (min-width: 1280px) {
          .search-grid { grid-template-columns: repeat(3, 1fr); }
        }
      `}</style>
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">
          搜索结果
        </h1>
        {keyword && (
          <p className="text-[var(--color-text-secondary)] mb-6">
            关键词: "{keyword}" - 共 {total} 条结果
          </p>
        )}
        <div className="search-layout">
          <div className="search-sidebar">
            <FilterPanel filters={filters} onFilterChange={handleFilterChange} />
          </div>
          <div className="search-content">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500 mx-auto"></div>
              </div>
            ) : entries.length > 0 ? (
              <div className="search-grid">
                {entries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-[var(--color-text-secondary)]">{t('search.noResults')}</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
