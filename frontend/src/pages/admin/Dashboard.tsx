import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { adminApi } from '@/api/admin';
import type { AdminStats, TrendData, DistributionData } from '@/api/admin';

export default function Dashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [categoryDist, setCategoryDist] = useState<DistributionData[]>([]);
  const [regionDist, setRegionDist] = useState<DistributionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, trendsRes, categoryRes, regionRes] = await Promise.all([
        adminApi.getStatistics(),
        adminApi.getTrends(),
        adminApi.getDistribution('category'),
        adminApi.getDistribution('region'),
      ]);

      // 处理响应数据
      if (statsRes.code === 0 && statsRes.data) {
        setStats(statsRes.data as AdminStats);
      }
      if (trendsRes.code === 0 && trendsRes.data) {
        setTrends(Array.isArray(trendsRes.data) ? trendsRes.data : []);
      }
      if (categoryRes.code === 0 && categoryRes.data) {
        setCategoryDist(Array.isArray(categoryRes.data) ? categoryRes.data : []);
      }
      if (regionRes.code === 0 && regionRes.data) {
        setRegionDist(Array.isArray(regionRes.data) ? regionRes.data : []);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '16rem' 
      }}>
        <div style={{
          width: '3rem',
          height: '3rem',
          border: '3px solid var(--border-primary)',
          borderTopColor: 'var(--brand-primary)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center', 
        color: 'var(--color-error)' 
      }}>
        {error}
        <button 
          onClick={loadData}
          style={{
            marginLeft: '1rem',
            padding: '0.5rem 1rem',
            background: 'var(--brand-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          重试
        </button>
      </div>
    );
  }

  const statCards = [
    { label: '总条目数', value: stats?.totalEntries || 0, icon: '📚', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
    { label: '总用户数', value: stats?.totalUsers || 0, icon: '👥', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.1)' },
    { label: '待审核', value: stats?.pendingReviews || 0, icon: '📝', color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)' },
    { label: '待处理举报', value: stats?.pendingReports || 0, icon: '🚨', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
    { label: '今日新增条目', value: stats?.todayNewEntries || 0, icon: '📈', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
    { label: '今日新增用户', value: stats?.todayNewUsers || 0, icon: '🆕', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)' },
    { label: '周活跃用户', value: stats?.weeklyActiveUsers || 0, icon: '🔥', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
    { label: '总评论数', value: stats?.totalComments || 0, icon: '💬', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.1)' },
  ];

  // 计算趋势图的最大值
  const maxTrendValue = Math.max(...trends.map(t => Math.max(t.entries, t.users)), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <style>{`
        .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; }
        .charts-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        @media (min-width: 768px) {
          .stats-grid { grid-template-columns: repeat(4, 1fr); }
        }
        @media (min-width: 1024px) {
          .charts-grid { grid-template-columns: repeat(2, 1fr); }
        }
        .stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,0,0,0.1); }
      `}</style>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
          📊 数据概览
        </h1>
        <button 
          onClick={loadData}
          style={{
            padding: '0.5rem 1rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-primary)',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--text-secondary)'
          }}
        >
          🔄 刷新
        </button>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {statCards.map((card, index) => (
          <div 
            key={index} 
            className="stat-card"
            style={{ 
              padding: '1.25rem',
              background: 'var(--bg-primary)',
              borderRadius: '16px',
              border: '1px solid var(--border-secondary)',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <p style={{ 
                  fontSize: '0.875rem', 
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem'
                }}>
                  {card.label}
                </p>
                <p style={{ 
                  fontSize: '1.75rem', 
                  fontWeight: 'bold', 
                  color: card.color,
                  lineHeight: 1
                }}>
                  {card.value.toLocaleString()}
                </p>
              </div>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: card.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem'
              }}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Trends Chart */}
        <div style={{ 
          padding: '1.5rem',
          background: 'var(--bg-primary)',
          borderRadius: '16px',
          border: '1px solid var(--border-secondary)'
        }}>
          <h2 style={{ 
            fontSize: '1.125rem', 
            fontWeight: '600', 
            color: 'var(--text-primary)', 
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            📈 近7日增长趋势
          </h2>
          
          {trends.length > 0 ? (
            <div>
              {/* 图例 */}
              <div style={{ 
                display: 'flex', 
                gap: '1.5rem', 
                marginBottom: '1rem',
                fontSize: '0.875rem'
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '12px', height: '12px', background: '#3b82f6', borderRadius: '2px' }} />
                  新增条目
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '12px', height: '12px', background: '#22c55e', borderRadius: '2px' }} />
                  新增用户
                </span>
              </div>
              
              {/* 简易柱状图 */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'flex-end', 
                gap: '8px',
                height: '180px',
                paddingTop: '20px'
              }}>
                {trends.map((item, index) => (
                  <div key={index} style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      gap: '2px', 
                      alignItems: 'flex-end',
                      height: '140px'
                    }}>
                      <div style={{
                        width: '16px',
                        height: `${Math.max((item.entries / maxTrendValue) * 140, 4)}px`,
                        background: '#3b82f6',
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.3s ease'
                      }} title={`条目: ${item.entries}`} />
                      <div style={{
                        width: '16px',
                        height: `${Math.max((item.users / maxTrendValue) * 140, 4)}px`,
                        background: '#22c55e',
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.3s ease'
                      }} title={`用户: ${item.users}`} />
                    </div>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      color: 'var(--text-tertiary)',
                      whiteSpace: 'nowrap'
                    }}>
                      {item.date.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ 
              height: '12rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: 'var(--bg-secondary)',
              borderRadius: '12px',
              color: 'var(--text-tertiary)'
            }}>
              暂无趋势数据
            </div>
          )}
        </div>

        {/* Category Distribution */}
        <div style={{ 
          padding: '1.5rem',
          background: 'var(--bg-primary)',
          borderRadius: '16px',
          border: '1px solid var(--border-secondary)'
        }}>
          <h2 style={{ 
            fontSize: '1.125rem', 
            fontWeight: '600', 
            color: 'var(--text-primary)', 
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            📂 分类分布
          </h2>
          
          {categoryDist.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {categoryDist.slice(0, 6).map((item, index) => {
                const maxValue = Math.max(...categoryDist.map(d => d.value), 1);
                const percentage = (item.value / maxValue) * 100;
                const colors = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#06b6d4', '#f59e0b'];
                return (
                  <div key={index}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      marginBottom: '4px',
                      fontSize: '0.875rem'
                    }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{item.value}</span>
                    </div>
                    <div style={{
                      height: '8px',
                      background: 'var(--bg-secondary)',
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${percentage}%`,
                        background: colors[index % colors.length],
                        borderRadius: '4px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ 
              height: '12rem', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: 'var(--bg-secondary)',
              borderRadius: '12px',
              color: 'var(--text-tertiary)'
            }}>
              暂无分类数据
            </div>
          )}
        </div>
      </div>

      {/* Region Distribution */}
      <div style={{ 
        padding: '1.5rem',
        background: 'var(--bg-primary)',
        borderRadius: '16px',
        border: '1px solid var(--border-secondary)'
      }}>
        <h2 style={{ 
          fontSize: '1.125rem', 
          fontWeight: '600', 
          color: 'var(--text-primary)', 
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          🗺️ 地区分布 TOP 10
        </h2>
        
        {regionDist.length > 0 ? (
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '12px'
          }}>
            {regionDist.slice(0, 10).map((item, index) => (
              <div 
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '10px'
                }}
              >
                <span style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  color: 'var(--text-secondary)'
                }}>
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '6px',
                    background: index < 3 ? 'var(--brand-primary)' : 'var(--text-tertiary)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {index + 1}
                  </span>
                  {item.name}
                </span>
                <span style={{ 
                  fontWeight: '600', 
                  color: 'var(--text-primary)' 
                }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ 
            padding: '3rem', 
            textAlign: 'center',
            background: 'var(--bg-secondary)',
            borderRadius: '12px',
            color: 'var(--text-tertiary)'
          }}>
            暂无地区数据
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div style={{ 
        padding: '1.5rem',
        background: 'var(--bg-primary)',
        borderRadius: '16px',
        border: '1px solid var(--border-secondary)'
      }}>
        <h2 style={{ 
          fontSize: '1.125rem', 
          fontWeight: '600', 
          color: 'var(--text-primary)', 
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          ⚡ 快捷操作
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
          <Link 
            to="/admin/reviews"
            style={{
              padding: '12px 20px',
              background: (stats?.pendingReviews || 0) > 0 ? 'var(--brand-primary)' : 'var(--bg-secondary)',
              color: (stats?.pendingReviews || 0) > 0 ? 'white' : 'var(--text-secondary)',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease'
            }}
          >
            📝 处理待审核
            {(stats?.pendingReviews || 0) > 0 && (
              <span style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '0.875rem'
              }}>
                {stats?.pendingReviews}
              </span>
            )}
          </Link>
          <Link 
            to="/admin/reports"
            style={{
              padding: '12px 20px',
              background: (stats?.pendingReports || 0) > 0 ? '#ef4444' : 'var(--bg-secondary)',
              color: (stats?.pendingReports || 0) > 0 ? 'white' : 'var(--text-secondary)',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s ease'
            }}
          >
            🚨 处理举报
            {(stats?.pendingReports || 0) > 0 && (
              <span style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '0.875rem'
              }}>
                {stats?.pendingReports}
              </span>
            )}
          </Link>
          <Link 
            to="/admin/users"
            style={{
              padding: '12px 20px',
              background: 'var(--bg-secondary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-primary)',
              borderRadius: '10px',
              textDecoration: 'none',
              fontWeight: '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            👥 用户管理
          </Link>
        </div>
      </div>
    </div>
  );
}
