import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/api/admin';

interface ReviewEntry {
  id: number;
  type: 'entry' | 'revision';
  title?: string;
  entryTitle?: string;
  entryId?: number;
  author?: { id: number; nickname: string };
  editor?: { id: number; nickname: string };
  category?: string;
  editSummary?: string;
  version?: number;
  createdAt: string;
}

export default function Reviews() {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'entry' | 'revision'>('entry');
  const [actionModal, setActionModal] = useState<{ type: 'approve' | 'reject'; review: ReviewEntry } | null>(null);
  const [feedback, setFeedback] = useState('');
  const [processing, setProcessing] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });

  useEffect(() => {
    loadReviews();
  }, [activeTab, pagination.page]);

  const loadReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.getReviews({
        type: activeTab as any,
        page: pagination.page,
        pageSize: pagination.pageSize,
      });
      
      if (response.code === 0 && response.data) {
        const list = response.data.list || [];
        const pag = response.data.pagination || { page: 1, pageSize: 10, total: 0, totalPages: 0 };
        
        setReviews(list);
        setPagination(prev => ({ 
          ...prev, 
          total: pag.total,
          totalPages: pag.totalPages
        }));
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
      setError('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!actionModal) return;
    
    setProcessing(true);
    try {
      const { type, review } = actionModal;
      if (type === 'approve') {
        await adminApi.approveReview(review.id, feedback);
      } else {
        if (!feedback.trim()) {
          alert('请填写拒绝原因');
          setProcessing(false);
          return;
        }
        await adminApi.rejectReview(review.id, feedback);
      }
      setActionModal(null);
      setFeedback('');
      loadReviews();
    } catch (err) {
      console.error('Failed to process review:', err);
      alert('操作失败');
    } finally {
      setProcessing(false);
    }
  };

  const getDisplayTitle = (review: ReviewEntry) => {
    return review.title || review.entryTitle || '未命名条目';
  };

  const getSubmitter = (review: ReviewEntry) => {
    return review.author || review.editor;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <style>{`
        .tab-btn { 
          padding: 12px 20px; 
          font-weight: 500; 
          border: none;
          background: none;
          cursor: pointer;
          transition: all 0.2s;
          border-bottom: 2px solid transparent;
          color: var(--text-secondary);
        }
        .tab-btn.active { 
          color: var(--brand-primary); 
          border-bottom-color: var(--brand-primary);
        }
        .tab-btn:hover:not(.active) {
          color: var(--text-primary);
        }
        .review-card {
          background: var(--bg-primary);
          border: 1px solid var(--border-secondary);
          border-radius: 12px;
          padding: 1.25rem;
          transition: all 0.2s;
        }
        .review-card:hover {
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
          📝 内容审核
        </h1>
        <button 
          onClick={loadReviews}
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

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid var(--border-secondary)',
        gap: '8px'
      }}>
        <button
          onClick={() => { setActiveTab('entry'); setPagination(p => ({ ...p, page: 1 })); }}
          className={`tab-btn ${activeTab === 'entry' ? 'active' : ''}`}
        >
          📚 新增条目
        </button>
        <button
          onClick={() => { setActiveTab('revision'); setPagination(p => ({ ...p, page: 1 })); }}
          className={`tab-btn ${activeTab === 'revision' ? 'active' : ''}`}
        >
          ✏️ 编辑修改
        </button>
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
            onClick={loadReviews}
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
      ) : reviews.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem',
          background: 'var(--bg-secondary)',
          borderRadius: '12px'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>
            暂无待审核的{activeTab === 'entry' ? '新增条目' : '编辑修改'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.map((review) => (
            <div key={`${review.type}-${review.id}`} className="review-card">
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1rem',
                flexWrap: 'wrap'
              }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      background: review.type === 'entry' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(249, 115, 22, 0.1)',
                      color: review.type === 'entry' ? '#3b82f6' : '#f97316'
                    }}>
                      {review.type === 'entry' ? '新增' : `修改 v${review.version || ''}`}
                    </span>
                    {review.category && (
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        background: 'var(--bg-secondary)',
                        color: 'var(--text-tertiary)'
                      }}>
                        {review.category}
                      </span>
                    )}
                  </div>
                  
                  <h3 style={{ 
                    fontSize: '1.125rem', 
                    fontWeight: '600', 
                    color: 'var(--text-primary)',
                    marginBottom: '8px'
                  }}>
                    {getDisplayTitle(review)}
                  </h3>
                  
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap',
                    gap: '12px',
                    fontSize: '0.875rem', 
                    color: 'var(--text-tertiary)' 
                  }}>
                    <span>
                      👤 {getSubmitter(review)?.nickname || '未知用户'}
                    </span>
                    <span>
                      🕐 {new Date(review.createdAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                  
                  {review.editSummary && (
                    <p style={{ 
                      marginTop: '8px',
                      padding: '8px 12px',
                      background: 'var(--bg-secondary)',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)'
                    }}>
                      📝 {review.editSummary}
                    </p>
                  )}
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  gap: '8px',
                  flexShrink: 0
                }}>
                  <Link
                    to={`/entry/${review.entryId || review.id}`}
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
                  <button
                    onClick={() => setActionModal({ type: 'approve', review })}
                    className="action-btn"
                    style={{
                      background: '#22c55e',
                      color: 'white'
                    }}
                  >
                    ✓ 通过
                  </button>
                  <button
                    onClick={() => setActionModal({ type: 'reject', review })}
                    className="action-btn"
                    style={{
                      background: '#ef4444',
                      color: 'white'
                    }}
                  >
                    ✗ 拒绝
                  </button>
                </div>
              </div>
            </div>
          ))}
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

      {/* Action Modal */}
      {actionModal && (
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
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {actionModal.type === 'approve' ? '✅ 审核通过' : '❌ 审核拒绝'}
              </h2>
              <button 
                onClick={() => { setActionModal(null); setFeedback(''); }}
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
                  审核条目
                </div>
                <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>
                  {getDisplayTitle(actionModal.review)}
                </div>
              </div>
              
              <label style={{ 
                display: 'block', 
                fontSize: '0.875rem', 
                color: 'var(--text-secondary)', 
                marginBottom: '8px' 
              }}>
                {actionModal.type === 'approve' ? '审核意见（可选）' : '拒绝原因（必填）'}
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid var(--border-primary)',
                  borderRadius: '8px',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9375rem',
                  resize: 'vertical',
                  minHeight: '100px',
                  boxSizing: 'border-box'
                }}
                placeholder={actionModal.type === 'approve' ? '输入审核意见...' : '请说明拒绝原因，以便作者改进...'}
              />
            </div>
            
            <div style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--border-secondary)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button 
                onClick={() => { setActionModal(null); setFeedback(''); }}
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
                onClick={handleAction}
                disabled={processing || (actionModal.type === 'reject' && !feedback.trim())}
                style={{
                  padding: '10px 20px',
                  background: actionModal.type === 'approve' ? '#22c55e' : '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: processing || (actionModal.type === 'reject' && !feedback.trim()) ? 'not-allowed' : 'pointer',
                  opacity: processing || (actionModal.type === 'reject' && !feedback.trim()) ? 0.5 : 1,
                  fontWeight: '500'
                }}
              >
                {processing ? '处理中...' : '确认'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
