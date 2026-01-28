import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Header, Footer } from '@/components/common';
import * as echarts from 'echarts';
import { baseDataApi } from '@/api/baseData';
import { entryApi } from '@/api/entry';
import type { SolarTerm, Category, Region, Entry } from '@/api/types';

// 内联的中国地图组件
function InlineChinaMap({ data, selectedProvince, onProvinceClick, maxValue }: {
  data: Record<string, number>;
  selectedProvince: string | null;
  onProvinceClick: (code: string, name: string) => void;
  maxValue: number;
}) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMap = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json'
        );
        if (!response.ok) throw new Error('Failed to load map data');
        const geoJson = await response.json();
        echarts.registerMap('china', geoJson);
        setMapLoaded(true);
      } catch (err) {
        console.error('Failed to load China map:', err);
        setError('地图数据加载失败');
      } finally {
        setLoading(false);
      }
    };
    loadMap();
  }, []);

  useEffect(() => {
    if (!chartRef.current || !mapLoaded) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    const mapData = Object.entries(data).map(([name, value]) => ({ name, value }));

    chartInstance.current.setOption({
      tooltip: { trigger: 'item' },
      visualMap: {
        min: 0,
        max: maxValue || 100,
        left: 'left',
        bottom: 'bottom',
        text: ['多', '少'],
        inRange: { color: ['#FFF0F0', '#FFCCD2', '#FF99A5', '#E85A71', '#C41E3A'] },
      },
      series: [{
        type: 'map',
        map: 'china',
        roam: true,
        label: { show: true, fontSize: 10 },
        emphasis: { label: { show: true }, itemStyle: { areaColor: '#FFD700' } },
        data: mapData,
      }],
    });

    chartInstance.current.on('click', (params: any) => {
      if (params.componentType === 'series') {
        onProvinceClick(params.name, params.name);
      }
    });

    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [data, maxValue, onProvinceClick, mapLoaded]);

  useEffect(() => {
    return () => { chartInstance.current?.dispose(); };
  }, []);

  if (loading) {
    return (
      <div style={{ width: '100%', height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', borderRadius: '12px' }}>
        ⏳ 加载地图数据中...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ width: '100%', height: '450px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', borderRadius: '12px' }}>
        ❌ {error}
      </div>
    );
  }

  return <div ref={chartRef} style={{ width: '100%', height: '450px' }} />;
}

export default function MapPage() {
  const { t } = useTranslation();
  
  // Data states
  const [provinces, setProvinces] = useState<Region[]>([]);
  const [solarTerms, setSolarTerms] = useState<SolarTerm[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [provinceData, setProvinceData] = useState<Record<string, number>>({});
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [selectedProvinceName, setSelectedProvinceName] = useState<string>('');
  const [provinceEntries, setProvinceEntries] = useState<Entry[]>([]);
  const [entriesLoading, setEntriesLoading] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    solarTermId: undefined as number | undefined,
    categoryId: undefined as number | undefined,
    heritageStatus: undefined as string | undefined,
  });

  // Stats
  const [stats, setStats] = useState({
    totalEntries: 0,
    coveredProvinces: 0,
    activeEntries: 0,
  });

  useEffect(() => {
    loadBaseData();
  }, []);

  useEffect(() => {
    loadProvinceData();
  }, [filters]);

  useEffect(() => {
    if (selectedProvince) {
      loadProvinceEntries();
    }
  }, [selectedProvince, filters]);

  const loadBaseData = async () => {
    try {
      const [provincesRes, termsRes, categoriesRes] = await Promise.all([
        baseDataApi.getRegions({ level: 1 }),
        baseDataApi.getSolarTerms(),
        baseDataApi.getCategories(),
      ]);

      if (provincesRes.code === 0) setProvinces(provincesRes.data || []);
      if (termsRes.code === 0) setSolarTerms(termsRes.data || []);
      if (categoriesRes.code === 0) setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Failed to load base data:', error);
    }
  };

  const loadProvinceData = async () => {
    try {
      // 从 API 获取所有条目，按省份统计数量
      // 由于后端限制 pageSize 最大为 100，需要分页获取
      const allEntries: any[] = [];
      let page = 1;
      const pageSize = 100;
      let hasMore = true;
      
      while (hasMore) {
        const response = await entryApi.getEntries({ page, pageSize });
        
        if (response.code === 0 && response.data?.list) {
          const entries = response.data.list as any[];
          allEntries.push(...entries);
          
          // 检查是否还有更多数据
          const pagination = response.data.pagination;
          hasMore = pagination && page < pagination.totalPages;
          page++;
        } else {
          hasMore = false;
        }
        
        // 安全限制：最多获取 10 页（1000 条）
        if (page > 10) break;
      }
      
      const countByProvince: Record<string, number> = {};
      
      // 统计每个省份的条目数量
      for (const entry of allEntries) {
        // 后端返回的是 regionPath 字段
        const regionPath = entry.regionPath || entry.region?.path;
        if (regionPath) {
          const provinceName = regionPath.split('/')[0];
          countByProvince[provinceName] = (countByProvince[provinceName] || 0) + 1;
        } else if (entry.region?.provinceName) {
          countByProvince[entry.region.provinceName] = (countByProvince[entry.region.provinceName] || 0) + 1;
        }
      }
      
      setProvinceData(countByProvince);
      
      // 计算统计数据
      const total = allEntries.length;
      const covered = Object.keys(countByProvince).length;
      const activeCount = allEntries.filter(e => e.heritageStatus === 'active').length;
      
      setStats({
        totalEntries: total,
        coveredProvinces: covered,
        activeEntries: activeCount,
      });
    } catch (error) {
      console.error('Failed to load province data:', error);
      // 如果 API 失败，使用空数据
      setProvinceData({});
      setStats({ totalEntries: 0, coveredProvinces: 0, activeEntries: 0 });
    }
  };

  const loadProvinceEntries = async () => {
    if (!selectedProvince) return;
    
    setEntriesLoading(true);
    try {
      // 查找省份 ID
      const province = provinces.find(p => 
        p.name === selectedProvinceName || p.name.includes(selectedProvinceName.replace('省', '').replace('市', ''))
      );
      
      if (province) {
        const response = await entryApi.getEntries({
          provinceId: province.id,
          ...filters,
          pageSize: 6,
        });
        
        if (response.code === 0) {
          setProvinceEntries(response.data?.list || []);
        }
      } else {
        // 如果找不到省份，显示空列表
        setProvinceEntries([]);
      }
    } catch (error) {
      console.error('Failed to load province entries:', error);
      setProvinceEntries([]);
    } finally {
      setEntriesLoading(false);
    }
  };

  const handleProvinceClick = (code: string, name: string) => {
    setSelectedProvince(code);
    setSelectedProvinceName(name);
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value || undefined }));
  };

  const clearFilters = () => {
    setFilters({
      solarTermId: undefined,
      categoryId: undefined,
      heritageStatus: undefined,
    });
  };

  // 获取热门省份排行
  const topProvinces = Object.entries(provinceData)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const maxValue = Math.max(...Object.values(provinceData), 1);

  const selectStyle = {
    padding: '8px 12px',
    border: '1px solid var(--border-primary)',
    borderRadius: '8px',
    background: 'var(--bg-primary)',
    color: 'var(--text-primary)',
    fontSize: '0.875rem',
    outline: 'none',
    cursor: 'pointer',
    minWidth: '120px'
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />
      
      <main style={{ flex: 1 }}>
        {/* Hero Header */}
        <div style={{
          background: 'linear-gradient(135deg, #C41E3A 0%, #E85A71 50%, #1890FF 100%)',
          padding: '48px 16px',
          marginBottom: '32px'
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🗺️</div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: 'white', marginBottom: '12px' }}>
              {t('nav.map')}
            </h1>
            <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.9)', maxWidth: '600px', margin: '0 auto' }}>
              {t('map.description') || '探索中华大地上的民俗文化分布，发现各地独特的传统习俗'}
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px 48px' }}>
          {/* Filter Bar */}
          <div style={{
            background: 'var(--bg-elevated)',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            alignItems: 'center'
          }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              🔍 筛选:
            </span>
            
            <select
              value={filters.solarTermId || ''}
              onChange={(e) => handleFilterChange('solarTermId', e.target.value ? Number(e.target.value) : undefined)}
              style={selectStyle}
            >
              <option value="">全部节气</option>
              {solarTerms.map(term => (
                <option key={term.id} value={term.id}>{term.name}</option>
              ))}
            </select>

            <select
              value={filters.categoryId || ''}
              onChange={(e) => handleFilterChange('categoryId', e.target.value ? Number(e.target.value) : undefined)}
              style={selectStyle}
            >
              <option value="">全部分类</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            <select
              value={filters.heritageStatus || ''}
              onChange={(e) => handleFilterChange('heritageStatus', e.target.value || undefined)}
              style={selectStyle}
            >
              <option value="">全部状态</option>
              <option value="active">活跃传承</option>
              <option value="endangered">濒危</option>
              <option value="reviving">复兴中</option>
              <option value="extinct">已消失</option>
            </select>

            {(filters.solarTermId || filters.categoryId || filters.heritageStatus) && (
              <button
                onClick={clearFilters}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  borderRadius: '8px',
                  background: 'var(--bg-secondary)',
                  color: 'var(--brand-primary)',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                {t('search.clearFilters')}
              </button>
            )}
          </div>

          {/* Main Content: Map + Side Panel */}
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {/* Map Section */}
            <div style={{ flex: '1 1 600px', minWidth: '300px' }}>
              <div style={{
                background: 'var(--bg-elevated)',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <h2 style={{
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>🇨🇳</span> 中国民俗分布图
                </h2>
                
                <InlineChinaMap
                  data={provinceData}
                  selectedProvince={selectedProvince}
                  onProvinceClick={handleProvinceClick}
                  maxValue={maxValue}
                />

                <p style={{
                  fontSize: '0.8125rem',
                  color: 'var(--text-tertiary)',
                  textAlign: 'center',
                  marginTop: '12px'
                }}>
                  {t('map.selectProvince')}
                </p>
              </div>
            </div>

            {/* Side Panel */}
            <div style={{ flex: '1 1 350px', minWidth: '280px' }}>
              {selectedProvince ? (
                <div style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}>
                  {/* Province Header */}
                  <div style={{
                    background: 'linear-gradient(135deg, var(--brand-primary), #E85A71)',
                    padding: '24px',
                    color: 'white'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
                          📍 {selectedProvinceName}
                        </h3>
                        <p style={{ fontSize: '0.9375rem', opacity: 0.9, marginTop: '8px' }}>
                          民俗条目: {provinceData[selectedProvinceName] || 0} 条
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedProvince(null);
                          setSelectedProvinceName('');
                        }}
                        style={{
                          background: 'rgba(255,255,255,0.2)',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '0.875rem'
                        }}
                      >
                        ✕ {t('common.close')}
                      </button>
                    </div>
                  </div>

                  {/* Province Entries */}
                  <div style={{ padding: '20px' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '16px'
                    }}>
                      <h4 style={{
                        fontSize: '0.9375rem',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        margin: 0
                      }}>
                        📜 {t('calendar.relatedFolk')}
                      </h4>
                      <Link
                        to={`/entries?province=${encodeURIComponent(selectedProvinceName)}`}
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
                    ) : provinceEntries.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {provinceEntries.map(entry => (
                          <Link
                            key={entry.id}
                            to={`/entry/${entry.id}`}
                            style={{
                              display: 'block',
                              padding: '12px 14px',
                              background: 'var(--bg-secondary)',
                              borderRadius: '10px',
                              textDecoration: 'none',
                              transition: 'all 0.2s'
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
                              gap: '8px',
                              fontSize: '0.75rem',
                              color: 'var(--text-tertiary)'
                            }}>
                              {entry.solarTerm && <span>🌿 {entry.solarTerm.name}</span>}
                              {entry.category && <span>📂 {entry.category.name}</span>}
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div style={{
                        textAlign: 'center',
                        padding: '32px 16px',
                        color: 'var(--text-tertiary)'
                      }}>
                        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📭</div>
                        <p style={{ margin: 0 }}>{t('calendar.noRelatedFolk')}</p>
                        <Link
                          to="/contribute"
                          style={{
                            display: 'inline-block',
                            marginTop: '12px',
                            padding: '8px 16px',
                            background: 'var(--brand-primary)',
                            color: 'white',
                            borderRadius: '8px',
                            textDecoration: 'none',
                            fontSize: '0.8125rem'
                          }}
                        >
                          ✍️ {t('common.contributeFolk')}
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '16px',
                  padding: '32px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>👆</div>
                  <h3 style={{
                    fontSize: '1.125rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}>
                    {t('map.selectProvince')}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                    {t('map.clickToView') || '点击地图上的省份，查看该地区的民俗文化'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Statistics Section */}
          <div style={{
            marginTop: '32px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            {[
              { icon: '📚', label: '总条目数', value: stats.totalEntries, color: '#C41E3A' },
              { icon: '🗺️', label: '覆盖省份', value: stats.coveredProvinces, suffix: '个', color: '#1890FF' },
              { icon: '✨', label: '活跃传承', value: stats.activeEntries, color: '#52C41A' },
              { icon: '🔥', label: '本月新增', value: 156, color: '#FAAD14' },
            ].map((stat, index) => (
              <div
                key={index}
                style={{
                  background: 'var(--bg-elevated)',
                  borderRadius: '12px',
                  padding: '20px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: `${stat.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem'
                }}>
                  {stat.icon}
                </div>
                <div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>{stat.label}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: stat.color }}>
                    {stat.value.toLocaleString()}{stat.suffix || ''}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Top Provinces Ranking */}
          <div style={{
            marginTop: '32px',
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <h2 style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>🏆</span> 热门地区排行
            </h2>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '12px'
            }}>
              {topProvinces.map(([name, count], index) => (
                <button
                  key={name}
                  onClick={() => handleProvinceClick(name, name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    background: selectedProvinceName === name ? 'var(--brand-primary)' : 'var(--bg-secondary)',
                    color: selectedProvinceName === name ? 'white' : 'var(--text-primary)',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textAlign: 'left'
                  }}
                >
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: index < 3 
                      ? ['#FFD700', '#C0C0C0', '#CD7F32'][index] 
                      : 'var(--bg-tertiary)',
                    color: index < 3 ? '#000' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700
                  }}>
                    {index + 1}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.9375rem' }}>{name}</div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      opacity: selectedProvinceName === name ? 0.9 : 0.6 
                    }}>
                      {count} 条民俗
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Info Section */}
          <div style={{
            marginTop: '32px',
            background: 'var(--bg-elevated)',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <h2 style={{
              fontSize: '1.125rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span>💡</span> 关于地图探索
            </h2>
            <p style={{
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              fontSize: '0.9375rem',
              margin: 0
            }}>
              地图视图展示了中国各省份的民俗文化分布情况。颜色越深表示该地区收录的民俗条目越多。
              您可以通过点击省份查看详细信息，也可以使用筛选功能按节气、分类或传承状态筛选。
              我们鼓励您记录家乡的民俗文化，让更多人了解中华大地上丰富多彩的传统习俗。
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
