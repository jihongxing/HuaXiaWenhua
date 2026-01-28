import { useState, useEffect } from 'react';
import { adminApi } from '@/api/admin';
import { getLocalAvatar } from '@/utils/avatars';

interface UserItem {
  id: number;
  phone?: string;
  email?: string;
  nickname: string;
  avatar?: string;
  role: 'user' | 'reviewer' | 'admin';
  status?: 'active' | 'muted' | 'banned';
  level: number;
  points?: number;
  entryCount: number;
  editCount?: number;
  createdAt: string;
  lastLoginAt?: string;
}

export default function Users() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [actionModal, setActionModal] = useState<{ type: 'status' | 'role'; user: UserItem } | null>(null);
  const [newStatus, setNewStatus] = useState<'active' | 'muted' | 'banned'>('active');
  const [newRole, setNewRole] = useState<'user' | 'reviewer' | 'admin'>('user');
  const [processing, setProcessing] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, totalPages: 0 });

  useEffect(() => {
    loadUsers();
  }, [roleFilter, statusFilter, pagination.page]);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await adminApi.getUsers({
        keyword: keyword || undefined,
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        page: pagination.page,
        pageSize: pagination.pageSize,
      });
      
      if (response.code === 0 && response.data) {
        const list = response.data.list || [];
        const pag = response.data.pagination || { page: 1, pageSize: 10, total: 0, totalPages: 0 };
        
        setUsers(list);
        setPagination(prev => ({ 
          ...prev, 
          total: pag.total,
          totalPages: pag.totalPages
        }));
      }
    } catch (err) {
      console.error('Failed to load users:', err);
      setError('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }));
    loadUsers();
  };

  const handleStatusChange = async () => {
    if (!actionModal || actionModal.type !== 'status') return;
    
    setProcessing(true);
    try {
      await adminApi.updateUserStatus(actionModal.user.id, newStatus);
      setActionModal(null);
      loadUsers();
    } catch (err) {
      console.error('Failed to update user status:', err);
      alert('操作失败');
    } finally {
      setProcessing(false);
    }
  };

  const handleRoleChange = async () => {
    if (!actionModal || actionModal.type !== 'role') return;
    
    setProcessing(true);
    try {
      await adminApi.updateUserRole(actionModal.user.id, newRole);
      setActionModal(null);
      loadUsers();
    } catch (err) {
      console.error('Failed to update user role:', err);
      alert('操作失败');
    } finally {
      setProcessing(false);
    }
  };

  const getRoleInfo = (role: string) => {
    const info: Record<string, { label: string; color: string; bg: string; icon: string }> = {
      admin: { label: '管理员', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', icon: '👑' },
      reviewer: { label: '审核员', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', icon: '✅' },
      user: { label: '普通用户', color: '#6b7280', bg: 'rgba(107, 114, 128, 0.1)', icon: '👤' },
    };
    return info[role] || info.user;
  };

  const getStatusInfo = (status?: string) => {
    const info: Record<string, { label: string; color: string; bg: string }> = {
      active: { label: '正常', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.1)' },
      muted: { label: '禁言', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
      banned: { label: '封禁', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' },
    };
    return info[status || 'active'] || info.active;
  };

  const getUserAvatar = (user: UserItem) => {
    if (user.avatar && user.avatar.startsWith('http')) return user.avatar;
    return getLocalAvatar(user.nickname || user.id.toString());
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <style>{`
        .filter-select {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid var(--border-primary);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
          cursor: pointer;
          min-width: 120px;
        }
        .search-input {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid var(--border-primary);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 0.875rem;
          flex: 1;
          min-width: 200px;
        }
        .search-input:focus {
          outline: none;
          border-color: var(--brand-primary);
        }
        .user-card {
          background: var(--bg-primary);
          border: 1px solid var(--border-secondary);
          border-radius: 12px;
          padding: 1rem 1.25rem;
          transition: all 0.2s;
        }
        .user-card:hover {
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }
        .action-btn {
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 0.8125rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
          👥 用户管理
        </h1>
        <button 
          onClick={loadUsers}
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

      {/* Search and Filters */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        flexWrap: 'wrap',
        padding: '1rem',
        background: 'var(--bg-secondary)',
        borderRadius: '12px'
      }}>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="搜索昵称、手机号或邮箱..."
          className="search-input"
        />
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
          className="filter-select"
        >
          <option value="">全部角色</option>
          <option value="admin">👑 管理员</option>
          <option value="reviewer">✅ 审核员</option>
          <option value="user">👤 普通用户</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
          className="filter-select"
        >
          <option value="">全部状态</option>
          <option value="active">🟢 正常</option>
          <option value="muted">🟡 禁言</option>
          <option value="banned">🔴 封禁</option>
        </select>
        <button 
          onClick={handleSearch}
          style={{
            padding: '10px 20px',
            background: 'var(--brand-primary)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '500'
          }}
        >
          🔍 搜索
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '16rem' }}>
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
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-error)' }}>
          {error}
          <button onClick={loadUsers} style={{ marginLeft: '1rem', padding: '8px 16px', background: 'var(--brand-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
            重试
          </button>
        </div>
      ) : users.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--bg-secondary)', borderRadius: '12px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem' }}>暂无用户数据</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {users.map((user) => {
            const roleInfo = getRoleInfo(user.role);
            const statusInfo = getStatusInfo(user.status);
            return (
              <div key={user.id} className="user-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '200px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: 'var(--bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem',
                      flexShrink: 0
                    }}>
                      {getUserAvatar(user).startsWith('http') ? (
                        <img src={getUserAvatar(user)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        getUserAvatar(user)
                      )}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{user.nickname}</span>
                        <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', background: roleInfo.bg, color: roleInfo.color }}>
                          {roleInfo.icon} {roleInfo.label}
                        </span>
                        <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', background: statusInfo.bg, color: statusInfo.color }}>
                          {statusInfo.label}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {user.phone && <span>📱 {user.phone}</span>}
                        {user.email && <span>📧 {user.email}</span>}
                        <span>Lv.{user.level}</span>
                        <span>📚 {user.entryCount || 0} 条目</span>
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                    <button onClick={() => setSelectedUser(user)} className="action-btn" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                      📋 详情
                    </button>
                    <button onClick={() => { setActionModal({ type: 'role', user }); setNewRole(user.role); }} className="action-btn" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
                      🏷️ 角色
                    </button>
                    <button onClick={() => { setActionModal({ type: 'status', user }); setNewStatus(user.status || 'active'); }} className="action-btn" style={{ background: 'rgba(249, 115, 22, 0.1)', color: '#f97316' }}>
                      ⚙️ 状态
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.total > pagination.pageSize && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '1rem' }}>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={pagination.page === 1}
            style={{ padding: '8px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', cursor: pagination.page === 1 ? 'not-allowed' : 'pointer', opacity: pagination.page === 1 ? 0.5 : 1, color: 'var(--text-secondary)' }}
          >
            ← 上一页
          </button>
          <span style={{ padding: '8px 16px', color: 'var(--text-secondary)' }}>
            {pagination.page} / {pagination.totalPages}
          </span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page >= pagination.totalPages}
            style={{ padding: '8px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', cursor: pagination.page >= pagination.totalPages ? 'not-allowed' : 'pointer', opacity: pagination.page >= pagination.totalPages ? 0.5 : 1, color: 'var(--text-secondary)' }}
          >
            下一页 →
          </button>
        </div>
      )}

      {/* User Detail Modal */}
      {selectedUser && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'var(--bg-primary)', borderRadius: '16px', width: '100%', maxWidth: '480px', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--text-primary)' }}>👤 用户详情</h2>
              <button onClick={() => setSelectedUser(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-tertiary)', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '1.5rem' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '16px', overflow: 'hidden', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                  {getUserAvatar(selectedUser).startsWith('http') ? (
                    <img src={getUserAvatar(selectedUser)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    getUserAvatar(selectedUser)
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>{selectedUser.nickname}</h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', background: getRoleInfo(selectedUser.role).bg, color: getRoleInfo(selectedUser.role).color }}>
                      {getRoleInfo(selectedUser.role).icon} {getRoleInfo(selectedUser.role).label}
                    </span>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', background: getStatusInfo(selectedUser.status).bg, color: getStatusInfo(selectedUser.status).color }}>
                      {getStatusInfo(selectedUser.status).label}
                    </span>
                  </div>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  { label: '手机号', value: selectedUser.phone || '-' },
                  { label: '邮箱', value: selectedUser.email || '-' },
                  { label: '等级', value: `Lv.${selectedUser.level}` },
                  { label: '积分', value: selectedUser.points || 0 },
                  { label: '投稿数', value: selectedUser.entryCount || 0 },
                  { label: '编辑数', value: selectedUser.editCount || 0 },
                  { label: '注册时间', value: new Date(selectedUser.createdAt).toLocaleDateString('zh-CN') },
                  { label: '最后登录', value: selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleDateString('zh-CN') : '-' },
                ].map((item, i) => (
                  <div key={i} style={{ padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: '2px' }}>{item.label}</div>
                    <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-secondary)', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedUser(null)} style={{ padding: '10px 20px', background: 'var(--brand-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>关闭</button>
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
          <div style={{ background: 'var(--bg-primary)', borderRadius: '16px', width: '100%', maxWidth: '400px', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                {actionModal.type === 'status' ? '⚙️ 修改状态' : '🏷️ 修改角色'}
              </h2>
              <button onClick={() => setActionModal(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-tertiary)', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '4px' }}>用户</div>
                <div style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{actionModal.user.nickname}</div>
              </div>
              
              {actionModal.type === 'status' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { value: 'active', label: '🟢 正常', desc: '用户可正常使用所有功能' },
                    { value: 'muted', label: '🟡 禁言', desc: '禁止发布内容和评论' },
                    { value: 'banned', label: '🔴 封禁', desc: '禁止登录和所有操作' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setNewStatus(opt.value as any)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `2px solid ${newStatus === opt.value ? 'var(--brand-primary)' : 'var(--border-primary)'}`,
                        background: newStatus === opt.value ? 'rgba(196, 30, 58, 0.05)' : 'var(--bg-primary)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)', marginBottom: '2px' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{opt.desc}</div>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    { value: 'user', label: '👤 普通用户', desc: '基础权限，可投稿和编辑' },
                    { value: 'reviewer', label: '✅ 审核员', desc: '可审核内容，管理评论' },
                    { value: 'admin', label: '👑 管理员', desc: '最高权限，可管理用户和系统' },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setNewRole(opt.value as any)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: '8px',
                        border: `2px solid ${newRole === opt.value ? 'var(--brand-primary)' : 'var(--border-primary)'}`,
                        background: newRole === opt.value ? 'rgba(196, 30, 58, 0.05)' : 'var(--bg-primary)',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div style={{ fontWeight: '500', color: 'var(--text-primary)', marginBottom: '2px' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{opt.desc}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-secondary)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setActionModal(null)} style={{ padding: '10px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button
                onClick={actionModal.type === 'status' ? handleStatusChange : handleRoleChange}
                disabled={processing}
                style={{ padding: '10px 20px', background: 'var(--brand-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: processing ? 'not-allowed' : 'pointer', opacity: processing ? 0.5 : 1, fontWeight: '500' }}
              >
                {processing ? '处理中...' : '确认修改'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
