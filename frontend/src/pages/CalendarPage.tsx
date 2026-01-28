import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Header, Footer } from '@/components/common';
import { baseDataApi } from '@/api/baseData';
import { entryApi } from '@/api/entry';
import type { SolarTerm, Entry } from '@/api/types';

// 节气对应的季节和图标
const solarTermInfo: Record<string, { season: string; icon: string; color: string }> = {
  '立春': { season: 'spring', icon: '🌱', color: '#73D13D' },
  '雨水': { season: 'spring', icon: '🌧️', color: '#73D13D' },
  '惊蛰': { season: 'spring', icon: '⚡', color: '#73D13D' },
  '春分': { season: 'spring', icon: '🌸', color: '#73D13D' },
  '清明': { season: 'spring', icon: '🍃', color: '#73D13D' },
  '谷雨': { season: 'spring', icon: '🌾', color: '#73D13D' },
  '立夏': { season: 'summer', icon: '☀️', color: '#FF7A45' },
  '小满': { season: 'summer', icon: '🌻', color: '#FF7A45' },
  '芒种': { season: 'summer', icon: '🌿', color: '#FF7A45' },
  '夏至': { season: 'summer', icon: '🔥', color: '#FF7A45' },
  '小暑': { season: 'summer', icon: '🌡️', color: '#FF7A45' },
  '大暑': { season: 'summer', icon: '🥵', color: '#FF7A45' },
  '立秋': { season: 'autumn', icon: '🍂', color: '#FFC53D' },
  '处暑': { season: 'autumn', icon: '🌅', color: '#FFC53D' },
  '白露': { season: 'autumn', icon: '💧', color: '#FFC53D' },
  '秋分': { season: 'autumn', icon: '🍁', color: '#FFC53D' },
  '寒露': { season: 'autumn', icon: '🥶', color: '#FFC53D' },
  '霜降': { season: 'autumn', icon: '❄️', color: '#FFC53D' },
  '立冬': { season: 'winter', icon: '🌨️', color: '#40A9FF' },
  '小雪': { season: 'winter', icon: '❄️', color: '#40A9FF' },
  '大雪': { season: 'winter', icon: '☃️', color: '#40A9FF' },
  '冬至': { season: 'winter', icon: '🧊', color: '#40A9FF' },
  '小寒': { season: 'winter', icon: '🥶', color: '#40A9FF' },
  '大寒': { season: 'winter', icon: '❄️', color: '#40A9FF' },
};

// 农历节日图标
const lunarFestivalIcons: Record<string, string> = {
  '正月初一': '🧧', '正月十五': '🏮', '二月初二': '🐲', '二月十五': '🌸',
  '三月初三': '🌊', '五月初五': '🐉', '七月初七': '💕', '七月十五': '👻',
  '八月十五': '🥮', '九月初九': '🏔️', '十月初一': '🧥', '十月十五': '💧',
  '腊月初八': '🥣', '腊月二十三': '🔥', '腊月三十': '🎆', '正月二十': '🫓',
};

const seasonColors = {
  spring: { bg: 'rgba(115, 209, 61, 0.1)', border: '#73D13D', text: '#52C41A' },
  summer: { bg: 'rgba(255, 122, 69, 0.1)', border: '#FF7A45', text: '#FA541C' },
  autumn: { bg: 'rgba(255, 197, 61, 0.1)', border: '#FFC53D', text: '#FAAD14' },
  winter: { bg: 'rgba(64, 169, 255, 0.1)', border: '#40A9FF', text: '#1890FF' },
};

interface LunarFestival extends Entry {
  lunarDate: string;
}

export default function CalendarPage() {
  const { t } = useTranslation();
  const [solarTerms, setSolarTerms] = useState<SolarTerm[]>([]);
  const [currentTerm, setCurrentTerm] = useState<SolarTerm | null>(null);
  const [nextTerm, setNextTerm] = useState<SolarTerm | null>(null);
  const [selectedTerm, setSelectedTerm] = useState<SolarTerm | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [lunarFestivals, setLunarFestivals] = useState<LunarFestival[]>([]);
  const [, setLoading] = useState(true);
  const [entriesLoading, setEntriesLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'solar' | 'lunar'>('solar');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedTerm && viewMode === 'solar') {
      loadEntries(selectedTerm.id);
    }
  }, [selectedTerm, viewMode]);

  const loadData = async () => {
    try {
      const [termsRes, currentRes, lunarRes] = await Promise.all([
        baseDataApi.getSolarTerms(),
        baseDataApi.getCurrentSolarTerm(),
        entryApi.getLunarFestivals({ pageSize: 50 }),
      ]);

      if (termsRes.code === 0) setSolarTerms(termsRes.data || []);
      if (currentRes.code === 0) {
        setCurrentTerm(currentRes.data?.current || null);
        setNextTerm(currentRes.data?.next || null);
        setSelectedTerm(currentRes.data?.current || null);
      }
      if (lunarRes.code === 0) {
        setLunarFestivals((lunarRes.data?.list || []) as LunarFestival[]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEntries = async (termId: number) => {
    setEntriesLoading(true);
    try {
      const response = await entryApi.getEntriesBySolarTerm(termId, { pageSize: 12 });
      if (response.code === 0) {
        setEntries(response.data?.list || []);
      }
    } catch (error) {
      console.error('Failed to load entries:', error);
    } finally {
      setEntriesLoading(false);
    }
  };

  const getTermInfo = (name: string) => {
    return solarTermInfo[name] || { season: 'spring', icon: '📅', color: '#73D13D' };
  };

  const getSeasonTerms = (season: string) => {
    return solarTerms.filter(term => getTermInfo(term.name).season === season);
  };

  const getLunarIcon = (lunarDate: string) => {
    return lunarFestivalIcons[lunarDate] || '🎊';
  };

  // 按农历月份分组节日
  const groupedLunarFestivals = lunarFestivals.reduce((acc, festival) => {
    const month = festival.lunarDate?.match(/^(正月|二月|三月|四月|五月|六月|七月|八月|九月|十月|冬月|腊月)/)?.[0] || '其他';
    if (!acc[month]) acc[month] = [];
    acc[month].push(festival);
    return acc;
  }, {} as Record<string, LunarFestival[]>);

  const lunarMonths = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];

  // 计算节气在圆形轮盘上的位置
  const getWheelPosition = (index: number, total: number, radius: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    return { x, y, angle };
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero Header */}
        <div style={{
          background: 'linear-gradient(135deg, #2E8B57 0%, #73D13D 50%, #FFC53D 100%)',
          padding: '48px 16px',
          marginBottom: '32px'
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📅</div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'white', marginBottom: '12px' }}>
              {t('nav.calendar')}
            </h1>
            <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.9)', maxWidth: '600px', margin: '0 auto' }}>
              {t('calendar.description') || '以二十四节气和农历节日为时间线索，探索中华民俗文化的四季轮回'}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px 48px' }}>
          {/* Current Term Banner */}
          {currentTerm && (
            <div style={{
              background: 'var(--bg-elevated)',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '24px',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${getTermInfo(currentTerm.name).color}20, ${getTermInfo(currentTerm.name).color}40)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2rem'
                }}>
                  {getTermInfo(currentTerm.name).icon}
                </div>
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>{t('home.currentSolarTerm')}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {currentTerm.name}
                  </div>
                  {currentTerm.typicalDate && (
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {currentTerm.typicalDate}
                    </div>
                  )}
                </div>
              </div>
              
              {nextTerm && (
                <div style={{
                  padding: '16px 24px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <span style={{ fontSize: '1.5rem' }}>{getTermInfo(nextTerm.name).icon}</span>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>下一节气</div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{nextTerm.name}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* View Mode Toggle */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '24px'
          }}>
            <div style={{
              display: 'inline-flex',
              background: 'var(--bg-elevated)',
              borderRadius: '12px',
              padding: '4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <button
                onClick={() => setViewMode('solar')}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  background: viewMode === 'solar' ? 'var(--brand-primary)' : 'transparent',
                  color: viewMode === 'solar' ? 'white' : 'var(--text-secondary)',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>🌞</span> {t('calendar.solarTerms')}
              </button>
              <button
                onClick={() => setViewMode('lunar')}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  background: viewMode === 'lunar' ? 'var(--brand-primary)' : 'transparent',
                  color: viewMode === 'lunar' ? 'white' : 'var(--text-secondary)',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>🌙</span> {t('calendar.lunarFestivals')}
              </button>
            </div>
          </div>

          {viewMode === 'solar' ? (
            /* Solar Term View */
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              {/* Left: Solar Terms Wheel */}
              <div style={{ flex: '1 1 500px', minWidth: '300px' }}>
                <div style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  padding: '32px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}>
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '400px',
                    margin: '0 auto',
                    aspectRatio: '1',
                    minHeight: '300px'
                  }}
                  className="solar-wheel-container"
                  >
                    <style>{`
                      @media (max-width: 480px) {
                        .solar-wheel-container { transform: scale(0.8); transform-origin: center center; }
                      }
                    `}</style>
                    {/* Center Circle */}
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '120px',
                      height: '120px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, var(--brand-primary), #E85A71)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      boxShadow: '0 4px 20px rgba(196, 30, 58, 0.3)',
                      zIndex: 10
                    }}>
                      <div style={{ fontSize: '2rem' }}>
                        {selectedTerm ? getTermInfo(selectedTerm.name).icon : '📅'}
                      </div>
                      <div style={{ fontSize: '1rem', fontWeight: 600, marginTop: '4px' }}>
                        {selectedTerm?.name || '节气'}
                      </div>
                    </div>

                    {/* Season Rings */}
                    {['spring', 'summer', 'autumn', 'winter'].map((season, seasonIndex) => {
                      const seasonTerms = getSeasonTerms(season);
                      const startIndex = seasonIndex * 6;
                      const colors = seasonColors[season as keyof typeof seasonColors];
                      
                      return seasonTerms.map((term, i) => {
                        const globalIndex = startIndex + i;
                        const pos = getWheelPosition(globalIndex, 24, 160);
                        const isSelected = selectedTerm?.id === term.id;
                        const isCurrent = currentTerm?.id === term.id;
                        
                        return (
                          <button
                            key={term.id}
                            onClick={() => setSelectedTerm(term)}
                            style={{
                              position: 'absolute',
                              top: '50%',
                              left: '50%',
                              transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))`,
                              width: isSelected ? '56px' : '48px',
                              height: isSelected ? '56px' : '48px',
                              borderRadius: '50%',
                              border: `3px solid ${isSelected ? colors.border : isCurrent ? colors.border : 'transparent'}`,
                              background: isSelected ? colors.border : colors.bg,
                              color: isSelected ? 'white' : colors.text,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              transition: 'all 0.3s',
                              boxShadow: isSelected ? `0 4px 12px ${colors.border}40` : isCurrent ? `0 0 0 4px ${colors.border}30` : 'none',
                              zIndex: isSelected ? 5 : 1
                            }}
                          >
                            <span style={{ fontSize: '1rem' }}>{getTermInfo(term.name).icon}</span>
                          </button>
                        );
                      });
                    })}

                    {/* Season Labels */}
                    <div style={{ position: 'absolute', top: '8px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.75rem', color: seasonColors.winter.text, fontWeight: 600 }}>冬</div>
                    <div style={{ position: 'absolute', bottom: '8px', left: '50%', transform: 'translateX(-50%)', fontSize: '0.75rem', color: seasonColors.summer.text, fontWeight: 600 }}>夏</div>
                    <div style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: seasonColors.autumn.text, fontWeight: 600 }}>秋</div>
                    <div style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.75rem', color: seasonColors.spring.text, fontWeight: 600 }}>春</div>
                  </div>

                  {/* Legend */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '16px',
                    marginTop: '24px',
                    flexWrap: 'wrap'
                  }}>
                    {Object.entries(seasonColors).map(([season, colors]) => (
                      <div key={season} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          background: colors.border
                        }} />
                        <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                          {season === 'spring' ? '春' : season === 'summer' ? '夏' : season === 'autumn' ? '秋' : '冬'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Selected Term Details */}
              <div style={{ flex: '1 1 400px', minWidth: '300px' }}>
                {selectedTerm && (
                  <div style={{
                    background: 'var(--bg-elevated)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                  }}>
                    {/* Term Header */}
                    <div style={{
                      background: `linear-gradient(135deg, ${getTermInfo(selectedTerm.name).color}, ${getTermInfo(selectedTerm.name).color}CC)`,
                      padding: '24px',
                      color: 'white'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <span style={{ fontSize: '2.5rem' }}>{getTermInfo(selectedTerm.name).icon}</span>
                        <div>
                          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>{selectedTerm.name}</h2>
                          {selectedTerm.typicalDate && (
                            <div style={{ fontSize: '0.9375rem', opacity: 0.9, marginTop: '4px' }}>
                              {selectedTerm.typicalDate}
                            </div>
                          )}
                        </div>
                      </div>
                      {selectedTerm.description && (
                        <p style={{ fontSize: '0.9375rem', lineHeight: 1.6, margin: 0, opacity: 0.95 }}>
                          {selectedTerm.description}
                        </p>
                      )}
                    </div>

                    {/* Related Entries */}
                    <div style={{ padding: '20px' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '16px'
                      }}>
                        <h3 style={{
                          fontSize: '1rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          margin: 0
                        }}>
                          <span>📜</span> {t('calendar.relatedFolk')}
                          <span style={{
                            fontSize: '0.75rem',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-tertiary)'
                          }}>
                            {entries.length}
                          </span>
                        </h3>
                        <Link
                          to={`/entries?solarTermId=${selectedTerm.id}`}
                          style={{
                            fontSize: '0.8125rem',
                            color: 'var(--brand-primary)',
                            textDecoration: 'none',
                            fontWeight: 500
                          }}
                        >
                          {t('map.viewAll')} →
                        </Link>
                      </div>

                      {entriesLoading ? (
                        <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-tertiary)' }}>
                          {t('common.loading')}
                        </div>
                      ) : entries.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {entries.slice(0, 6).map((entry) => (
                            <Link
                              key={entry.id}
                              to={`/entry/${entry.id}`}
                              style={{
                                display: 'block',
                                padding: '14px 16px',
                                background: 'var(--bg-secondary)',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                transition: 'all 0.2s',
                                border: '1px solid transparent'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = `${getTermInfo(selectedTerm.name).color}15`;
                                e.currentTarget.style.borderColor = `${getTermInfo(selectedTerm.name).color}40`;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'var(--bg-secondary)';
                                e.currentTarget.style.borderColor = 'transparent';
                              }}
                            >
                              <div style={{
                                fontWeight: 500,
                                color: 'var(--text-primary)',
                                marginBottom: '4px',
                                fontSize: '0.9375rem'
                              }}>
                                {entry.title}
                              </div>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                fontSize: '0.8125rem',
                                color: 'var(--text-tertiary)'
                              }}>
                                {entry.region?.path && (
                                  <span>📍 {entry.region.path}</span>
                                )}
                                {entry.category && (
                                  <span>📂 {entry.category.name}</span>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div style={{
                          textAlign: 'center',
                          padding: '40px 20px',
                          color: 'var(--text-tertiary)'
                        }}>
                          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
                          <p style={{ margin: 0 }}>{t('calendar.noRelatedFolk')}</p>
                          <Link
                            to="/contribute"
                            style={{
                              display: 'inline-block',
                              marginTop: '16px',
                              padding: '10px 20px',
                              background: 'var(--brand-primary)',
                              color: 'white',
                              borderRadius: '8px',
                              textDecoration: 'none',
                              fontSize: '0.875rem',
                              fontWeight: 500
                            }}
                          >
                            ✍️ {t('calendar.beFirstRecord')}
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (

            /* Lunar Festival View */
            <div style={{
              background: 'var(--bg-elevated)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '24px'
              }}>
                <span style={{ fontSize: '2rem' }}>🌙</span>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    农历节日
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    按农历月份排列的传统节日，包括龙抬头、七夕、腊八等
                  </p>
                </div>
              </div>

              {lunarFestivals.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-tertiary)' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📭</div>
                  <p>{t('common.noData')}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {lunarMonths.map((month) => {
                    const festivals = groupedLunarFestivals[month];
                    if (!festivals || festivals.length === 0) return null;
                    
                    return (
                      <div key={month}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '12px',
                          paddingBottom: '8px',
                          borderBottom: '2px solid var(--brand-primary)'
                        }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: 'var(--brand-primary)',
                            color: 'white',
                            fontSize: '0.875rem',
                            fontWeight: 600
                          }}>
                            {month.replace('月', '')}
                          </span>
                          <span style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {month}
                          </span>
                          <span style={{
                            fontSize: '0.75rem',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-tertiary)'
                          }}>
                            {festivals.length} 个节日
                          </span>
                        </div>
                        
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                          gap: '12px'
                        }}>
                          {festivals.map((festival) => (
                            <Link
                              key={festival.id}
                              to={`/entry/${festival.id}`}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '12px',
                                padding: '16px',
                                background: 'var(--bg-secondary)',
                                borderRadius: '12px',
                                textDecoration: 'none',
                                transition: 'all 0.2s',
                                border: '1px solid transparent'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(196, 30, 58, 0.08)';
                                e.currentTarget.style.borderColor = 'rgba(196, 30, 58, 0.3)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'var(--bg-secondary)';
                                e.currentTarget.style.borderColor = 'transparent';
                              }}
                            >
                              <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #C41E3A20, #C41E3A40)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.5rem',
                                flexShrink: 0
                              }}>
                                {getLunarIcon(festival.lunarDate)}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{
                                  fontWeight: 600,
                                  color: 'var(--text-primary)',
                                  marginBottom: '4px',
                                  fontSize: '1rem'
                                }}>
                                  {festival.title}
                                </div>
                                <div style={{
                                  fontSize: '0.8125rem',
                                  color: 'var(--brand-primary)',
                                  marginBottom: '4px'
                                }}>
                                  📅 {festival.lunarDate}
                                </div>
                                {festival.summary && (
                                  <div style={{
                                    fontSize: '0.8125rem',
                                    color: 'var(--text-tertiary)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                  }}>
                                    {festival.summary}
                                  </div>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Info Section */}
          <div style={{
            marginTop: '48px',
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <h2 style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>📚</span> 关于中华传统历法
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                  🌞 二十四节气
                </h3>
                <p style={{
                  color: 'var(--text-secondary)',
                  lineHeight: 1.8,
                  fontSize: '0.9375rem',
                  margin: 0
                }}>
                  二十四节气是中国古代订立的一种用来指导农事的补充历法，把太阳周年运动轨迹划分为24等份。
                  2016年被列入联合国教科文组织人类非物质文化遗产代表作名录。
                </p>
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                  🌙 农历节日
                </h3>
                <p style={{
                  color: 'var(--text-secondary)',
                  lineHeight: 1.8,
                  fontSize: '0.9375rem',
                  margin: 0
                }}>
                  农历节日是按照农历（阴阳合历）日期确定的传统节日，如春节、元宵、端午、中秋等。
                  这些节日承载着中华民族的文化记忆和精神寄托。
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
