import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/api/admin';

interface ReportItem {
  id: number;
  targetType: 'entry' | 'comment';
  targetId: number;
  reason: string;
  description?: string;
  reporter: { id: number; nickname: string };
  status: 'pending' | 'resolved' | 'ignored';
  createdAt: string;
}

export default function Reports() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [handleModal, setHandleModal] = useState<ReportItem | null>(null);
  const [handleAction, setHandleAction] = useState<'ignore' | 'resolve'>('resolve');
  const [handleResult, setHandleResult] = useState('');
  const [processing, setProcessing] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });

  useEffect(() => {
    loadReports();
  }, [statusFilter, pagination.page]);

  const loadReports = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.getReports({
        status: statusFilter || undefined,
        page: pagination.page,
        pageSize: pagination.pageSize,
      });
      
      if (response.code === 0 && response.data) {
        const list = response.data.list || [];
        const pag = response.data.pagination || { page: 1, pageSize: 10, total: 0, totalPages: 0 };
        
        setReports(list);
        setPagination(prev => ({ 
          ...prev, 
          total: pag.total,
          totalPages: pag.totalPages
        }));
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
      setError('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!handleModal) return;
    
    setProcessing(true);
    try {
      await adminApi.handleReport(handleModal.id, {
        action: handleAction as any,
        reason: handleResult,
      });
      setHandleModal(null);
      setHandleAction('resolve');
      setHandleResult('');
      loadReports();
    } catch (err) {
      console.error('Failed to handle report:', err);
      alert('处理失败');
    } finally {
      setProcessing(false);
    }
  };

  const getReasonLabel = (reason: string) => {
    const labels: Record<string, string> = {
      inaccurate: '内容不准确',
      inappropriate: '内容不当',
      spam: '垃圾信息',
      copyright: '侵权内容',
      offensive: '冒犯性内容',
      misleading: '误导信息',
      other: '其他',
    };
    return labels[reason] || reason;
  };

  const getStatusInfo = (status: string) => {
    const info: Record<string, { label: string; color: string; bg: string }> = {
      pending: { label: '待处理', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
      resolved: { label: '已处理', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.1)' },
      ignored: { label: '已忽略', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)' },
    };
    return info[status] || info.pending;
  };

  const getTargetTypeLabel = (type: string) => {
    return type === 'entry' ? '📚 条目' : '💬 评论';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <style>{`
        .filter-btn {
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid var(--border-primary);
          background: var(--bg-primary);
          color: var(--text-secondary);
          cursor: pointer;
          font-size: 0.875rem;
          transition: all 0.2s;
        }
        .filter-btn.active {
          background: var(--brand-primary);
          color: white;
          border-color: var(--brand-primary);
        }
        .filter-btn:hover:not(.active) {
          background: var(--bg-secondary);
        }
        .report-card {
          background: var(--bg-primary);
          border: 1px solid var(--border-secondary);
          border-radius: 12px;
          padding: 1.25rem;
          transition: all 0.2s;
        }
        .report-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .action-btn {
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }
        .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
          🚨 举报管理
        </h1>
        <button 
          onClick={loadReports}
          style={{
            padding: '8px 16px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-primary)',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--text-secondary)'
          }}
        >
          🔄 刷新
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { value: 'pending', label: '⏳ 待处理' },
          { value: 'resolved', label: '✅ 已处理' },
          { value: 'ignored', label: '🚫 已忽略' },
          { value: '', label: '📋 全部' },
        ].map(item => (
          <button
            key={item.value}
            onClick={() => { setStatusFilter(item.value); setPagination(p => ({ ...p, page: 1 })); }}
            className={`filter-btn ${statusFilter === item.value ? 'active' : ''}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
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
      ) : error ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem',
          color: 'var(--color-error)'
        }}>
          {error}
          <button 
            onClick={loadReports}
            style={{
              marginLeft: '1rem',
              padding: '8px 16px',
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
      ) : reports.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem',
          background: 'var(--bg-secondary)',
          borderRadius: '12px'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
            暂无{statusFilter === 'pending' ? '待处理的' : statusFilter === 'resolved' ? '已处理的' : statusFilter === 'ignored' ? '已忽略的' : ''}举报记录
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reports.map((report) => {
            const statusInfo = getStatusInfo(report.status);
            return (
              <div key={report.id} className="report-card">
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        background: statusInfo.bg,
                        color: statusInfo.color
                      }}>
                        {statusInfo.label}
                      </span>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-tertiary)'
                      }}>
                        {getTargetTypeLabel(report.targetType)}
                      </span>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: '#ef4444'
                      }}>
                        {getReasonLabel(report.reason)}
                      </span>
                    </div>
                    
                    <div style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap',
                      gap: '16px',
                      fontSize: '0.875rem', 
                      color: 'var(--text-secondary)',
                      marginBottom: '8px'
                    }}>
                      <span>
                        🎯 目标ID: <strong style={{ color: 'var(--text-primary)' }}>{report.targetId}</strong>
                      </span>
                      <span>
                        👤 举报人: <strong style={{ color: 'var(--text-primary)' }}>{report.reporter?.nickname || '未知'}</strong>
                      </span>
                      <span>
                        🕐 {new Date(report.createdAt).toLocaleString('zh-CN')}
                      </span>
                    </div>
                    
                    {report.description && (
                      <p style={{ 
                        padding: '10px 14px',
                        background: 'var(--bg-secondary)',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        color: 'var(--text-secondary)',
                        borderLeft: '3px solid var(--brand-primary)'
                      }}>
                        {report.description}
                      </p>
                    )}
                  </div>
                  
                  <div style={{ 
                    display: 'flex', 
                    gap: '8px',
                    flexShrink: 0
                  }}>
                    {report.targetType === 'entry' && (
                      <Link
                        to={`/entry/${report.targetId}`}
                        target="_blank"
                        className="action-btn"
                        style={{
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-secondary)',
                          textDecoration: 'none'
                        }}
                      >
                        👁️ 查看
                      </Link>
                    )}
                    <button
                      onClick={() => setSelectedReport(report)}
                      className="action-btn"
                      style={{
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      📋 详情
                    </button>
                    {report.status === 'pending' && (
                      <button
                        onClick={() => setHandleModal(report)}
                        className="action-btn"
                        style={{
                          background: 'var(--brand-primary)',
                          color: 'white'
                        }}
                      >
                        ⚡ 处理
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.total > pagination.pageSize && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          gap: '12px',
          marginTop: '1rem'
        }}>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={pagination.page === 1}
            style={{
              padding: '8px 16px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-primary)',
              borderRadius: '8px',
              cursor: pagination.page === 1 ? 'not-allowed' : 'pointer',
              opacity: pagination.page === 1 ? 0.5 : 1,
              color: 'var(--text-secondary)'
            }}
          >
            ← 上一页
          </button>
          <span style={{ 
            padding: '8px 16px',
            color: 'var(--text-secondary)'
          }}>
            {pagination.page} / {pagination.totalPages}
          </span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page >= pagination.totalPages}
            style={{
              padding: '8px 16px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-primary)',
              borderRadius: '8px',
              cursor: pagination.page >= pagination.totalPages ? 'not-allowed' : 'pointer',
              opacity: pagination.page >= pagination.totalPages ? 0.5 : 1,
              color: 'var(--text-secondary)'
            }}
          >
            下一页 →
          </button>
        </div>
      )}

      {/* Detail Modal */}
      {selectedReport && (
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
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div style={{
            background: 'var(--bg-primary)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-secondary)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ 
                fontSize: '1.25rem', 
                fontWeight: '600', 
                color: 'var(--text-primary)'
              }}>
                📋 举报详情
              </h2>
              <button 
                onClick={() => setSelectedReport(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: 'var(--text-tertiary)',
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ padding: '1.5rem' }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  padding: '12px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                    举报类型
                  </div>
                  <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                    {getTargetTypeLabel(selectedReport.targetType)}
                  </div>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                    目标ID
                  </div>
                  <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                    {selectedReport.targetId}
                  </div>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                    举报原因
                  </div>
                  <div style={{ fontWeight: '500', color: '#ef4444' }}>
                    {getReasonLabel(selectedReport.reason)}
                  </div>
                </div>
                <div style={{
                  padding: '12px',
                  background: 'var(--bg-secondary)',
                  borderRadius: '8px'
                }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                    举报人
                  </div>
                  <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                    {selectedReport.reporter?.nickname || '未知'}
                  </div>
                </div>
              </div>
              
              {selectedReport.description && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '8px' }}>
                    详细说明
                  </div>
                  <div style={{
                    padding: '12px',
                    background: 'var(--bg-secondary)',
                    borderRadius: '8px',
                    color: 'var(--text-primary)',
                    lineHeight: 1.6
                  }}>
                    {selectedReport.description}
                  </div>
                </div>
              )}
              
              <div style={{ 
                fontSize: '0.875rem', 
                color: 'var(--text-tertiary)',
                display: 'flex',
                justifyContent: 'space-between'
              }}>
                <span>状态: {getStatusInfo(selectedReport.status).label}</span>
                <span>提交时间: {new Date(selectedReport.createdAt).toLocaleString('zh-CN')}</span>
              </div>
            </div>
            
            <div style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--border-secondary)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              {selectedReport.targetType === 'entry' && (
                <Link
                  to={`/entry/${selectedReport.targetId}`}
                  target="_blank"
                  style={{
                    padding: '10px 20px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px',
                    color: 'var(--text-secondary)',
                    textDecoration: 'none'
                  }}
                >
                  查看内容
                </Link>
              )}
              <button 
                onClick={() => setSelectedReport(null)}
                style={{
                  padding: '10px 20px',
                  background: 'var(--brand-primary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Handle Modal */}
      {handleModal && (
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
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div style={{
            background: 'var(--bg-primary)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '480px',
            overflow: 'hidden'
          }}>
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-secondary)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{ 
                fontSize: '1.25rem', 
                fontWeight: '600', 
                color: 'var(--text-primary)'
              }}>
                ⚡ 处理举报
              </h2>
              <button 
                onClick={() => { setHandleModal(null); setHandleResult(''); }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  color: 'var(--text-tertiary)',
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ padding: '1.5rem' }}>
              <div style={{
                padding: '12px 16px',
                background: 'var(--bg-secondary)',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>
                  举报内容
                </div>
                <div style={{ color: 'var(--text-primary)' }}>
                  {getTargetTypeLabel(handleModal.targetType)} #{handleModal.targetId} - {getReasonLabel(handleModal.reason)}
                </div>
              </div>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  color: 'var(--text-secondary)', 
                  marginBottom: '8px' 
                }}>
                  处理方式
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setHandleAction('resolve')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '8px',
                      border: `2px solid ${handleAction === 'resolve' ? '#22c55e' : 'var(--border-primary)'}`,
                      background: handleAction === 'resolve' ? 'rgba(34, 197, 94, 0.1)' : 'var(--bg-primary)',
                      color: handleAction === 'resolve' ? '#22c55e' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    ✅ 确认违规
                  </button>
                  <button
                    onClick={() => setHandleAction('ignore')}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '8px',
                      border: `2px solid ${handleAction === 'ignore' ? '#6b7280' : 'var(--border-primary)'}`,
                      background: handleAction === 'ignore' ? 'rgba(107, 114, 128, 0.1)' : 'var(--bg-primary)',
                      color: handleAction === 'ignore' ? '#6b7280' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    🚫 忽略举报
                  </button>
                </div>
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  fontSize: '0.875rem', 
                  color: 'var(--text-secondary)', 
                  marginBottom: '8px' 
                }}>
                  处理说明
                </label>
                <textarea
                  value={handleResult}
                  onChange={(e) => setHandleResult(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9375rem',
                    resize: 'vertical',
                    minHeight: '80px',
                    boxSizing: 'border-box'
                  }}
                  placeholder="输入处理说明（可选）..."
                />
              </div>
            </div>
            
            <div style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--border-secondary)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button 
                onClick={() => { setHandleModal(null); setHandleResult(''); }}
                style={{
                  padding: '10px 20px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-primary)',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)'
                }}
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={processing}
                style={{
                  padding: '10px 20px',
                  background: handleAction === 'resolve' ? '#22c55e' : '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: processing ? 'not-allowed' : 'pointer',
                  opacity: processing ? 0.5 : 1,
                  fontWeight: '500'
                }}
              >
                {processing ? '处理中...' : '确认处理'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
