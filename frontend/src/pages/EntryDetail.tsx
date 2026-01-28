import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header, Footer } from '@/components/common';
import { VoteButton, FavoriteButton, CommentList, CommentInput, ParticipationButton, MediaGallery } from '@/components/entry';
import AddToCalendar from '@/components/entry/AddToCalendar';
import { entryApi } from '@/api/entry';
import type { Entry, Comment } from '@/api/types';
import { useAuthStore } from '@/store/authStore';

export default function EntryDetail() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuthStore();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [activeTab, setActiveTab] = useState<'intro' | 'culture' | 'history'>('intro');

  useEffect(() => {
    if (id) {
      loadEntry();
      loadComments();
    }
  }, [id]);

  const loadEntry = async () => {
    try {
      const response = await entryApi.getEntry(Number(id));
      if (response.code === 0) {
        setEntry(response.data);
      }
    } catch (error) {
      console.error('Failed to load entry:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    setCommentLoading(true);
    try {
      const response = await entryApi.getComments(Number(id), { sortBy: 'newest' });
      if (response.code === 0) {
        setComments(response.data?.list || []);
      }
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleVoteChange = (data: { upvoteCount: number; downvoteCount: number; approvalRate: number; userVote: number | null }) => {
    if (entry) {
      setEntry({ ...entry, upvoteCount: data.upvoteCount, downvoteCount: data.downvoteCount, approvalRate: data.approvalRate, userVote: data.userVote as 1 | -1 | null });
    }
  };

  const handleFavoriteChange = (data: { favorited: boolean; favoriteCount: number }) => {
    if (entry) {
      setEntry({ ...entry, userFavorited: data.favorited, favoriteCount: data.favoriteCount });
    }
  };

  const handleCommentSubmit = async (content: string) => {
    try {
      const response = await entryApi.createComment(Number(id), { content });
      if (response.code === 0) loadComments();
    } catch (error) {
      console.error('Failed to create comment:', error);
    }
  };

  const handleReport = async () => {
    if (!reportReason) return;
    try {
      await entryApi.report(Number(id), reportReason, reportDescription);
      setShowReportModal(false);
      setReportReason('');
      setReportDescription('');
      alert(t('report.submitted'));
    } catch (error) {
      console.error('Failed to report:', error);
    }
  };

  const getHeritageStatusInfo = (status?: string) => {
    const info: Record<string, { label: string; color: string; bg: string; icon: string }> = {
      active: { label: t('heritageStatus.active'), color: '#16a34a', bg: '#dcfce7', icon: '✅' },
      endangered: { label: t('heritageStatus.endangered'), color: '#dc2626', bg: '#fee2e2', icon: '⚠️' },
      extinct: { label: t('heritageStatus.extinct'), color: '#6b7280', bg: '#f3f4f6', icon: '💔' },
      reviving: { label: t('heritageStatus.reviving'), color: '#2563eb', bg: '#dbeafe', icon: '🌱' },
    };
    return info[status || ''] || { label: status || t('heritageStatus.unknown'), color: '#6b7280', bg: '#f3f4f6', icon: '❓' };
  };

  const getProtectionLevelInfo = (level?: string) => {
    const info: Record<string, { label: string; color: string }> = {
      national: { label: t('protectionLevel.national'), color: '#C41E3A' },
      provincial: { label: t('protectionLevel.provincial'), color: '#ea580c' },
      city: { label: t('protectionLevel.city'), color: '#0891b2' },
      county: { label: t('protectionLevel.county'), color: '#65a30d' },
      none: { label: t('protectionLevel.none'), color: '#6b7280' },
    };
    return info[level || 'none'] || { label: t('protectionLevel.none'), color: '#6b7280' };
  };

  // 获取 regionPath（兼容两种数据格式）
  const getRegionPath = () => {
    return entry?.region?.path || (entry as any)?.regionPath || null;
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
        <Header />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px', animation: 'pulse 2s infinite' }}>🏮</div>
            <p style={{ color: 'var(--text-secondary)' }}>{t('common.loading')}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!entry) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
        <Header />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🔍</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{t('entry.notExist')}</p>
            <Link to="/entries" style={{ display: 'inline-block', padding: '10px 24px', background: '#C41E3A', color: 'white', borderRadius: '8px', textDecoration: 'none' }}>{t('entry.backToList')}</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const heritageInfo = getHeritageStatusInfo(entry.heritageStatus);
  const protectionInfo = getProtectionLevelInfo(entry.protectionLevel);
  const regionPath = getRegionPath();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)' }}>
      <Header />

      <main style={{ flex: 1 }}>
        {/* Hero Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #C41E3A 0%, #E85A71 50%, #FF8A9B 100%)',
          padding: '48px 16px 32px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative elements */}
          <div style={{ position: 'absolute', top: '20px', left: '10%', fontSize: '4rem', opacity: 0.1 }}>🏮</div>
          <div style={{ position: 'absolute', bottom: '20px', right: '10%', fontSize: '3rem', opacity: 0.1 }}>🎭</div>
          
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {/* Breadcrumb */}
            <nav style={{ marginBottom: '24px', fontSize: '0.875rem' }}>
              <Link to="/" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>{t('nav.home')}</Link>
              <span style={{ margin: '0 8px', color: 'rgba(255,255,255,0.5)' }}>/</span>
              <Link to="/entries" style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none' }}>{t('nav.folkList')}</Link>
              <span style={{ margin: '0 8px', color: 'rgba(255,255,255,0.5)' }}>/</span>
              <span style={{ color: 'white' }}>{entry.title}</span>
            </nav>

            {/* Title & Tags */}
            <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'white', marginBottom: '16px' }}>
              {entry.title}
            </h1>
            
            {entry.aliases && entry.aliases.length > 0 && (
              <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '16px', fontSize: '1rem' }}>
                {t('entry.alsoKnownAs')}：{entry.aliases.join('、')}
              </p>
            )}

            {/* Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
              {entry.solarTerm && (
                <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: '20px', fontSize: '0.875rem', backdropFilter: 'blur(4px)' }}>
                  🌸 {entry.solarTerm.name}
                </span>
              )}
              {regionPath && (
                <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: '20px', fontSize: '0.875rem', backdropFilter: 'blur(4px)' }}>
                  📍 {regionPath}
                </span>
              )}
              {entry.category && (
                <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: '20px', fontSize: '0.875rem', backdropFilter: 'blur(4px)' }}>
                  📂 {entry.category.name}
                </span>
              )}
              {entry.lunarDate && (
                <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: '20px', fontSize: '0.875rem', backdropFilter: 'blur(4px)' }}>
                  📅 {entry.lunarDate}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Desktop: 2 columns, Mobile: 1 column */}
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              
              {/* Left Column - Main Content */}
              <div style={{ flex: '1 1 600px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Status Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                  {/* Heritage Status */}
                  <div style={{ background: heritageInfo.bg, borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{heritageInfo.icon}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{t('entry.heritageStatus')}</div>
                    <div style={{ fontWeight: 600, color: heritageInfo.color }}>{heritageInfo.label}</div>
                  </div>
                  
                  {/* Protection Level */}
                  <div style={{ background: 'var(--bg-elevated)', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🏛️</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{t('entry.protectionLevel')}</div>
                    <div style={{ fontWeight: 600, color: protectionInfo.color }}>{protectionInfo.label}</div>
                  </div>
                  
                  {/* Participant Scale */}
                  {entry.participantScale && (
                    <div style={{ background: 'var(--bg-elevated)', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                      <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>👥</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{t('entry.participantScale')}</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.participantScale}</div>
                    </div>
                  )}
                  
                  {/* Duration */}
                  {entry.duration && (
                    <div style={{ background: 'var(--bg-elevated)', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                      <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>⏱️</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>{t('entry.duration')}</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.duration}</div>
                    </div>
                  )}
                </div>

                {/* Summary Card */}
                {entry.summary && (
                  <div style={{ background: 'var(--bg-elevated)', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                    <p style={{ fontSize: '1.125rem', color: 'var(--text-primary)', lineHeight: 1.8, fontStyle: 'italic', borderLeft: '4px solid #C41E3A', paddingLeft: '16px' }}>
                      {entry.summary}
                    </p>
                  </div>
                )}

                {/* Content Tabs */}
                <div style={{ background: 'var(--bg-elevated)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  {/* Tab Headers */}
                  <div style={{ display: 'flex', borderBottom: '1px solid var(--border-primary)' }}>
                    {[
                      { key: 'intro', label: t('entry.detailIntro'), icon: '📖' },
                      { key: 'culture', label: t('entry.culturalMeaning'), icon: '🎭' },
                      { key: 'history', label: t('entry.historicalOrigin'), icon: '📜' },
                    ].map(tab => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key as any)}
                        style={{
                          flex: 1,
                          padding: '16px',
                          background: activeTab === tab.key ? 'var(--bg-elevated)' : 'transparent',
                          border: 'none',
                          borderBottom: activeTab === tab.key ? '3px solid #C41E3A' : '3px solid transparent',
                          color: activeTab === tab.key ? '#C41E3A' : 'var(--text-secondary)',
                          fontWeight: activeTab === tab.key ? 600 : 400,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          fontSize: '0.9rem'
                        }}
                      >
                        {tab.icon} {tab.label}
                      </button>
                    ))}
                  </div>
                  
                  {/* Tab Content */}
                  <div style={{ padding: '24px' }}>
                    {activeTab === 'intro' && (
                      <div>
                        {entry.description ? (
                          <p style={{ color: 'var(--text-primary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{entry.description}</p>
                        ) : (
                          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0' }}>{t('entry.noDetailIntro')}</p>
                        )}
                        
                        {/* Process Steps */}
                        {entry.process && entry.process.length > 0 && (
                          <div style={{ marginTop: '24px' }}>
                            <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>🎯 {t('entry.process')}</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {entry.process.map((step, index) => (
                                <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#C41E3A', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.875rem', flexShrink: 0 }}>
                                    {step.step}
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{step.title}</div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{step.content}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {activeTab === 'culture' && (
                      <div>
                        {entry.culturalMeaning ? (
                          <p style={{ color: 'var(--text-primary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{entry.culturalMeaning}</p>
                        ) : (
                          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0' }}>{t('entry.noCulturalMeaning')}</p>
                        )}
                      </div>
                    )}
                    
                    {activeTab === 'history' && (
                      <div>
                        {entry.historicalOrigin ? (
                          <p style={{ color: 'var(--text-primary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{entry.historicalOrigin}</p>
                        ) : (
                          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px 0' }}>{t('entry.noHistoricalOrigin')}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Media Gallery Section */}
                <div style={{ background: 'var(--bg-elevated)', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '20px' }}>
                    📷 {t('entry.mediaGallery')}
                  </h3>
                  <MediaGallery entryId={entry.id} editable={isAuthenticated && entry.author?.id === Number(localStorage.getItem('userId'))} />
                </div>

                {/* Comments Section */}
                <div style={{ background: 'var(--bg-elevated)', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '20px' }}>
                    💬 {t('entry.comments')} ({entry.commentCount || 0})
                  </h3>
                  
                  {isAuthenticated ? (
                    <div style={{ marginBottom: '24px' }}>
                      <CommentInput onSubmit={handleCommentSubmit} />
                    </div>
                  ) : (
                    <div style={{ marginBottom: '24px', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '8px', textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>{t('auth.loginToComment')}</p>
                      <Link to="/login" style={{ color: '#C41E3A', textDecoration: 'none', fontWeight: 500 }}>{t('auth.loginNow')} →</Link>
                    </div>
                  )}

                  {commentLoading ? (
                    <div style={{ textAlign: 'center', padding: '32px 0' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💭</div>
                      <p style={{ color: 'var(--text-secondary)' }}>{t('entry.loadingComments')}</p>
                    </div>
                  ) : (
                    <CommentList comments={comments} entryId={Number(id)} onCommentChange={loadComments} />
                  )}
                </div>
              </div>

              {/* Right Column - Sidebar */}
              <div style={{ flex: '0 0 320px', minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Stats Card */}
                <div style={{ background: 'var(--bg-elevated)', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', position: 'sticky', top: '100px' }}>
                  <h3 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    📊 {t('entry.statistics')}
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        👁️ {t('entry.viewCount')}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.viewCount?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        👍 {t('entry.approvalRate')}
                      </span>
                      <span style={{ fontWeight: 600, color: '#16a34a' }}>{Number(entry.approvalRate || 0).toFixed(0)}%</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        🔥 {t('entry.heatScore')}
                      </span>
                      <span style={{ fontWeight: 600, color: '#ea580c' }}>{entry.heatScore}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        ⭐ {t('entry.favorite')}
                      </span>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.favoriteCount}</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div style={{ height: '1px', background: 'var(--border-primary)', margin: '20px 0' }} />

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <VoteButton entryId={entry.id} type="up" count={entry.upvoteCount} active={entry.userVote === 1} onVoteChange={handleVoteChange} />
                      <VoteButton entryId={entry.id} type="down" count={entry.downvoteCount} active={entry.userVote === -1} onVoteChange={handleVoteChange} />
                    </div>
                    <FavoriteButton entryId={entry.id} favorited={entry.userFavorited || false} count={entry.favoriteCount} onFavoriteChange={handleFavoriteChange} />
                    <button
                      onClick={() => navigator.share?.({ title: entry.title, url: window.location.href }) || navigator.clipboard.writeText(window.location.href).then(() => alert(t('entry.linkCopied')))}
                      style={{ width: '100%', padding: '10px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      🔗 {t('entry.share')}
                    </button>
                    <AddToCalendar 
                      entryId={entry.id} 
                      entryTitle={entry.title}
                      provinceId={entry.region?.provinceId}
                      solarTermId={entry.solarTerm?.id}
                    />
                    <button
                      onClick={() => setShowReportModal(true)}
                      style={{ width: '100%', padding: '10px 16px', background: 'transparent', border: '1px solid #fee2e2', borderRadius: '8px', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      🚨 {t('entry.report')}
                    </button>
                  </div>

                  {/* Divider */}
                  <div style={{ height: '1px', background: 'var(--border-primary)', margin: '20px 0' }} />

                  {/* Participation Button */}
                  <div>
                    <h4 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>✋ {t('entry.iKnowThis')}</h4>
                    <ParticipationButton entryId={entry.id} onUpdate={loadEntry} />
                  </div>

                  {/* Divider */}
                  <div style={{ height: '1px', background: 'var(--border-primary)', margin: '20px 0' }} />

                  {/* Author Info */}
                  {entry.author && (
                    <div>
                      <h4 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>✍️ {t('entry.contributor')}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={entry.author.avatar || '/default-avatar.png'}
                          alt={entry.author.nickname}
                          style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-primary)' }}
                          onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23ddd"/><text x="50" y="60" text-anchor="middle" font-size="40" fill="%23999">👤</text></svg>'; }}
                        />
                        <div>
                          <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{entry.author.nickname}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Lv.{entry.author.level} · {t('entry.contributions')} {entry.author.entryCount || 0} {t('entry.items')}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Publish Info */}
                  {entry.publishedAt && (
                    <div style={{ marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                      {t('entry.publishedAt')} {new Date(entry.publishedAt).toLocaleDateString('zh-CN')}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Report Modal */}
      {showReportModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px' }}>
          <div style={{ background: 'var(--bg-elevated)', borderRadius: '16px', maxWidth: '400px', width: '100%', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-primary)' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>🚨 {t('report.title')}</h2>
            </div>
            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{t('report.reason')} *</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-primary)', borderRadius: '8px', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.9rem' }}
                >
                  <option value="">{t('report.selectReason')}</option>
                  <option value="inaccurate">{t('report.inaccurate')}</option>
                  <option value="inappropriate">{t('report.inappropriate')}</option>
                  <option value="spam">{t('report.spam')}</option>
                  <option value="copyright">{t('report.copyright')}</option>
                  <option value="other">{t('report.other')}</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>{t('report.description')}</label>
                <textarea
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--border-primary)', borderRadius: '8px', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '0.9rem', resize: 'vertical', minHeight: '80px' }}
                  placeholder={t('report.descPlaceholder')}
                />
              </div>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-primary)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setShowReportModal(false)} style={{ padding: '10px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer' }}>
                {t('common.cancel')}
              </button>
              <button onClick={handleReport} disabled={!reportReason} style={{ padding: '10px 20px', background: reportReason ? '#C41E3A' : '#ccc', border: 'none', borderRadius: '8px', color: 'white', cursor: reportReason ? 'pointer' : 'not-allowed' }}>
                {t('report.submitReport')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
