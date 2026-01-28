import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components/common';
import { EntryCard } from '@/components/entry';
import { entryApi } from '@/api/entry';
import { baseDataApi } from '@/api/baseData';
import type { Entry, SolarTerm, Category } from '@/api/types';

// 图标组件
const ChevronRightIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export default function Home() {
  const { t } = useTranslation();
  const [hotEntries, setHotEntries] = useState<Entry[]>([]);
  const [nearbyEntries, setNearbyEntries] = useState<Entry[]>([]);
  const [nearbyLocation, setNearbyLocation] = useState<{ provinceName: string | null; located: boolean }>({ provinceName: null, located: false });
  const [currentSolarTerm, setCurrentSolarTerm] = useState<SolarTerm | null>(null);
  const [loading, setLoading] = useState(true);
  const [nearbyLoading, setNearbyLoading] = useState(true);
  
  // Quick filter states
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'heat' | 'newest' | 'approval'>('heat');

  useEffect(() => {
    loadData();
    loadNearbyEntries();
    loadCategories();
  }, []);
  
  // Reload entries when filter changes
  useEffect(() => {
    loadFilteredEntries();
  }, [selectedCategory, sortBy]);

  const loadData = async () => {
    try {
      const [entriesRes, solarTermRes] = await Promise.all([
        entryApi.getHotEntries('week', 6),
        baseDataApi.getCurrentSolarTerm(),
      ]);
      
      if (entriesRes.code === 0) {
        setHotEntries(entriesRes.data || []);
      }
      if (solarTermRes.code === 0 && solarTermRes.data) {
        setCurrentSolarTerm(solarTermRes.data.current || solarTermRes.data);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadNearbyEntries = async () => {
    try {
      const res = await entryApi.getNearbyEntries(6);
      if (res.code === 0 && res.data) {
        setNearbyEntries(res.data.entries || []);
        setNearbyLocation({
          provinceName: res.data.provinceName,
          located: res.data.located,
        });
      }
    } catch (error) {
      console.error('Failed to load nearby entries:', error);
    } finally {
      setNearbyLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await baseDataApi.getCategories();
      if (res.code === 0 && res.data) {
        setCategories(res.data);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadFilteredEntries = async () => {
    setLoading(true);
    try {
      const res = await entryApi.getEntries({
        categoryId: selectedCategory || undefined,
        sortBy: sortBy,
        pageSize: 6,
      });
      if (res.code === 0 && res.data) {
        setHotEntries(res.data.list || []);
      }
    } catch (error) {
      console.error('Failed to load filtered entries:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <Header />

      <main className="flex-1">
        {/* ===== Hero区域 ===== */}
        <section 
          className="relative overflow-hidden"
          style={{ 
            background: 'linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-dark) 100%)'
          }}
        >
          {/* 装饰图案 */}
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div 
              className="absolute top-0 right-0 rounded-full" 
              style={{ 
                width: '300px', 
                height: '300px',
                background: 'var(--brand-secondary)', 
                transform: 'translate(30%, -30%)' 
              }} 
            />
            <div 
              className="absolute bottom-0 left-0 rounded-full" 
              style={{ 
                width: '200px', 
                height: '200px',
                background: 'var(--brand-accent)', 
                transform: 'translate(-30%, 30%)' 
              }} 
            />
          </div>

          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }} className="container relative z-10 hero-content">
            <style>{`
              .hero-content { padding-top: 64px; padding-bottom: 64px; }
              @media (min-width: 768px) { .hero-content { padding-top: 96px; padding-bottom: 96px; } }
              @media (min-width: 1024px) { .hero-content { padding-top: 128px; padding-bottom: 128px; } }
            `}</style>
            <div className="max-w-3xl">
              {/* 当前节气标签 */}
              {currentSolarTerm && (
                <div 
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
                  style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)' }}
                >
                  <span style={{ fontSize: '18px', lineHeight: 1 }}>🌿</span>
                  <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 'var(--font-size-sm)' }}>
                    {t('home.currentSolarTerm')}: {currentSolarTerm.name}
                  </span>
                </div>
              )}

              {/* 主标题 */}
              <h1 
                className="mb-6"
                style={{ 
                  fontFamily: 'var(--font-family-heading)',
                  fontSize: 'clamp(1.75rem, 5vw, 3rem)',
                  fontWeight: 'var(--font-weight-bold)',
                  lineHeight: 'var(--line-height-tight)',
                  color: '#FFFFFF'
                }}
              >
                {t('app.title')}
              </h1>

              {/* 副标题 */}
              <p 
                className="mb-8"
                style={{ 
                  fontSize: 'clamp(0.875rem, 2vw, 1.125rem)',
                  lineHeight: 'var(--line-height-relaxed)',
                  color: 'rgba(255,255,255,0.85)',
                  maxWidth: '540px'
                }}
              >
                {t('home.heroDesc')}
              </p>

              {/* 操作按钮 - 更醒目的设计 */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '32px' }}>
                <Link
                  to="/entries"
                  style={{ 
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px 32px',
                    background: '#FFFFFF',
                    color: 'var(--brand-primary)',
                    borderRadius: '14px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)';
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>🔍</span>
                  {t('home.exploreBtn')}
                  <ChevronRightIcon size={18} />
                </Link>
                <Link
                  to="/contribute"
                  style={{ 
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '16px 32px',
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(10px)',
                    color: '#FFFFFF',
                    borderRadius: '14px',
                    fontSize: '1rem',
                    fontWeight: 600,
                    textDecoration: 'none',
                    border: '2px solid rgba(255,255,255,0.3)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.25)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>✍️</span>
                  {t('home.contributeBtn')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 快捷入口 ===== */}
        <section style={{ padding: '48px 0', background: 'var(--bg-secondary)' }}>
          <div className="container">
            <div 
              style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '16px'
              }}
            >
              {/* 地图探索 */}
              <Link
                to="/map"
                className="group flex items-center gap-4 p-4 rounded-xl transition-all hover:shadow-md"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-secondary)' }}
              >
                <div 
                  className="flex-shrink-0 flex items-center justify-center rounded-lg"
                  style={{ width: '44px', height: '44px', background: 'rgba(24, 144, 255, 0.1)' }}
                >
                  <span style={{ fontSize: '22px', lineHeight: 1 }}>🗺️</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)', marginBottom: '2px' }}>
                    {t('nav.map')}
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                    {t('home.mapShort')}
                  </p>
                </div>
                <div className="flex-shrink-0 text-gray-400 group-hover:translate-x-1 transition-transform">
                  <ChevronRightIcon size={18} />
                </div>
              </Link>

              {/* 节气日历 */}
              <Link
                to="/calendar"
                className="group flex items-center gap-4 p-4 rounded-xl transition-all hover:shadow-md"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-secondary)' }}
              >
                <div 
                  className="flex-shrink-0 flex items-center justify-center rounded-lg"
                  style={{ width: '44px', height: '44px', background: 'rgba(115, 209, 61, 0.1)' }}
                >
                  <span style={{ fontSize: '22px', lineHeight: 1 }}>📅</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)', marginBottom: '2px' }}>
                    {t('nav.calendar')}
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                    {t('home.calendarShort')}
                  </p>
                </div>
                <div className="flex-shrink-0 text-gray-400 group-hover:translate-x-1 transition-transform">
                  <ChevronRightIcon size={18} />
                </div>
              </Link>

              {/* 民俗百科 */}
              <Link
                to="/entries"
                className="group flex items-center gap-4 p-4 rounded-xl transition-all hover:shadow-md"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-secondary)' }}
              >
                <div 
                  className="flex-shrink-0 flex items-center justify-center rounded-lg"
                  style={{ width: '44px', height: '44px', background: 'rgba(196, 30, 58, 0.1)' }}
                >
                  <span style={{ fontSize: '22px', lineHeight: 1 }}>📚</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)', marginBottom: '2px' }}>
                    {t('home.encyclopedia')}
                  </h3>
                  <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                    {t('home.encyclopediaShort')}
                  </p>
                </div>
                <div className="flex-shrink-0 text-gray-400 group-hover:translate-x-1 transition-transform">
                  <ChevronRightIcon size={18} />
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* ===== 附近的民俗 ===== */}
        {(nearbyLoading || nearbyEntries.length > 0) && (
          <section style={{ padding: '56px 0' }}>
            <div className="container">
              {/* 标题栏 */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--text-primary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>📍</span>
                    {nearbyLocation.located && nearbyLocation.provinceName 
                      ? `${nearbyLocation.provinceName}的民俗` 
                      : '你身边的民俗'}
                  </h2>
                  <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                    {nearbyLocation.located 
                      ? '发现你所在地区的特色民俗文化' 
                      : '探索各地丰富多彩的民俗传统'}
                  </p>
                </div>
                {nearbyLocation.located && (
                  <Link
                    to={`/entries?provinceId=${nearbyLocation.provinceName}`}
                    style={{ 
                      color: 'var(--brand-primary)', 
                      fontSize: 'var(--font-size-sm)',
                      alignItems: 'center',
                      gap: '4px',
                      fontWeight: 500,
                      textDecoration: 'none',
                      display: 'none'
                    }}
                    className="view-more-desktop"
                  >
                    <style>{`@media (min-width: 640px) { .view-more-desktop { display: flex !important; } }`}</style>
                    {t('common.viewMore')}
                    <ChevronRightIcon size={16} />
                  </Link>
                )}
              </div>

              {/* 条目列表 */}
              {nearbyLoading ? (
                <div 
                  style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '20px'
                  }}
                >
                  {[1, 2, 3].map((i) => (
                    <div key={i} style={{ background: 'var(--bg-elevated)', borderRadius: '12px', padding: '16px' }}>
                      <div className="skeleton h-5 rounded mb-2" style={{ width: '60%' }} />
                      <div className="skeleton h-4 rounded mb-2" style={{ width: '40%' }} />
                      <div className="skeleton h-4 rounded" style={{ width: '80%' }} />
                    </div>
                  ))}
                </div>
              ) : nearbyEntries.length > 0 ? (
                <div 
                  style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '20px'
                  }}
                >
                  {nearbyEntries.map((entry) => (
                    <EntryCard key={entry.id} entry={entry} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        )}

        {/* ===== 热门条目 ===== */}
        <section style={{ padding: '56px 0', background: 'var(--bg-secondary)' }}>
          <div className="container">
            {/* 标题栏 */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {t('home.hotEntries')}
                </h2>
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                  {t('home.hotEntriesDesc')}
                </p>
              </div>
              <Link
                to="/entries?sortBy=heat"
                style={{ 
                  color: 'var(--brand-primary)', 
                  fontSize: 'var(--font-size-sm)',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 500,
                  textDecoration: 'none',
                  display: 'none'
                }}
                className="view-more-hot-desktop"
              >
                <style>{`@media (min-width: 640px) { .view-more-hot-desktop { display: flex !important; } }`}</style>
                {t('common.viewMore')}
                <ChevronRightIcon size={16} />
              </Link>
            </div>

            {/* 快速筛选 */}
            <div style={{ 
              display: 'flex', 
              flexWrap: 'wrap', 
              alignItems: 'center', 
              gap: '12px', 
              marginBottom: '20px',
              padding: '16px',
              background: 'var(--bg-elevated)',
              borderRadius: '12px',
              border: '1px solid var(--border-secondary)'
            }}>
              {/* 分类筛选 */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', flex: 1 }}>
                <button
                  onClick={() => setSelectedCategory(null)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 500,
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    background: selectedCategory === null ? 'var(--brand-primary)' : 'var(--bg-secondary)',
                    color: selectedCategory === null ? '#fff' : 'var(--text-secondary)',
                  }}
                >
                  {t('common.all')}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: 'var(--font-size-sm)',
                      fontWeight: 500,
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      background: selectedCategory === cat.id ? 'var(--brand-primary)' : 'var(--bg-secondary)',
                      color: selectedCategory === cat.id ? '#fff' : 'var(--text-secondary)',
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* 分隔线 */}
              <div style={{ width: '1px', height: '24px', background: 'var(--border-primary)' }} />

              {/* 排序选项 */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-tertiary)' }}>{t('filter.sortBy')}:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'heat' | 'newest' | 'approval')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: 'var(--font-size-sm)',
                    border: '1px solid var(--border-primary)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                >
                  <option value="heat">{t('filter.sortByHeat')}</option>
                  <option value="newest">{t('filter.sortByNewest')}</option>
                  <option value="approval">{t('filter.sortByApproval')}</option>
                </select>
              </div>
            </div>

            {/* 条目列表 */}
            {loading ? (
              <div 
                style={{ 
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '20px'
                }}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="card p-4">
                    <div className="skeleton aspect-video rounded-lg mb-3" />
                    <div className="skeleton h-5 rounded mb-2" />
                    <div className="skeleton h-4 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : hotEntries.length > 0 ? (
              <div 
                style={{ 
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '20px'
                }}
              >
                {hotEntries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>📝</div>
                <h3 className="mb-2" style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                  {t('home.noEntries')}
                </h3>
                <p className="mb-5" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                  {t('home.noEntriesDesc')}
                </p>
                <Link to="/contribute" className="btn btn-primary btn-sm">
                  {t('home.beFirstContributor')}
                </Link>
              </div>
            )}

            {/* 移动端查看更多 */}
            <div style={{ marginTop: '20px', textAlign: 'center', display: 'block' }} className="view-more-mobile">
              <style>{`@media (min-width: 640px) { .view-more-mobile { display: none !important; } }`}</style>
              <Link
                to="/entries?sortBy=heat"
                className="inline-flex items-center gap-1 font-medium"
                style={{ color: 'var(--brand-primary)', fontSize: 'var(--font-size-sm)' }}
              >
                {t('common.viewMore')}
                <ChevronRightIcon size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* ===== 平台介绍 ===== */}
        <section style={{ padding: '64px 0' }}>
          <div className="container">
            {/* 特点列表 - 居中 */}
            <div 
              style={{ 
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '16px',
                maxWidth: '960px',
                margin: '0 auto'
              }}
            >
              <div className="p-5 rounded-xl" style={{ background: 'var(--bg-elevated)', width: '280px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '10px' }}>🎯</div>
                <h3 className="mb-2" style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                  {t('home.feature1Title')}
                </h3>
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
                  {t('home.feature1Desc')}
                </p>
              </div>
              <div className="p-5 rounded-xl" style={{ background: 'var(--bg-elevated)', width: '280px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '10px' }}>🌾</div>
                <h3 className="mb-2" style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                  {t('home.feature2Title')}
                </h3>
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
                  {t('home.feature2Desc')}
                </p>
              </div>
              <div className="p-5 rounded-xl" style={{ background: 'var(--bg-elevated)', width: '280px', textAlign: 'center' }}>
                <div style={{ fontSize: '28px', marginBottom: '10px' }}>🤝</div>
                <h3 className="mb-2" style={{ fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--text-primary)' }}>
                  {t('home.feature3Title')}
                </h3>
                <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
                  {t('home.feature3Desc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== 加入我们 ===== */}
        <section style={{ padding: '64px 0 80px' }}>
          <div className="container">
            <div 
              style={{ 
                background: 'linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-primary-dark) 100%)',
                borderRadius: '16px',
                padding: '40px 24px',
                textAlign: 'center'
              }}
            >
              <h2 style={{ 
                fontSize: 'clamp(1.25rem, 3vw, 1.5rem)', 
                fontWeight: 'var(--font-weight-bold)', 
                color: '#FFFFFF',
                marginBottom: '12px'
              }}>
                {t('home.ctaTitle')}
              </h2>
              <p style={{ 
                fontSize: 'var(--font-size-sm)', 
                lineHeight: 'var(--line-height-relaxed)', 
                color: 'rgba(255,255,255,0.9)',
                maxWidth: '480px',
                margin: '0 auto 24px auto'
              }}>
                {t('home.ctaDesc')}
              </p>
              <Link
                to="/register"
                style={{ 
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 28px',
                  background: '#FFFFFF',
                  color: 'var(--brand-primary)',
                  borderRadius: '10px',
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}
              >
                {t('home.joinNow')}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
