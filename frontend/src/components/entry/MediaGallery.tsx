import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { mediaApi } from '@/api/media';
import type { Media } from '@/api/media';
import { useAuthStore } from '@/store/authStore';

interface MediaGalleryProps {
  entryId: number;
  editable?: boolean;
}

export default function MediaGallery({ entryId, editable = false }: MediaGalleryProps) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const [mediaList, setMediaList] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<Media | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'image' | 'video'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadMedia();
  }, [entryId]);

  const loadMedia = async () => {
    try {
      const res = await mediaApi.getByEntry(entryId);
      if (res.code === 0) {
        setMediaList(res.data || []);
      }
    } catch (error) {
      console.error('Failed to load media:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isAuthenticated) {
      alert('请先登录');
      return;
    }

    setUploading(true);
    try {
      const res = await mediaApi.upload(entryId, file);
      if (res.code === 0) {
        loadMedia();
      }
    } catch (error) {
      console.error('Failed to upload:', error);
      alert(t('media.uploadFailed'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t('media.deleteConfirm'))) return;
    try {
      const res = await mediaApi.delete(id);
      if (res.code === 0) {
        loadMedia();
        setSelectedMedia(null);
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const filteredMedia = activeTab === 'all' 
    ? mediaList 
    : mediaList.filter(m => m.type === activeTab);

  const images = mediaList.filter(m => m.type === 'image');
  const videos = mediaList.filter(m => m.type === 'video');

  const getMediaUrl = (url: string) => {
    if (url.startsWith('http')) return url;
    // 开发环境通过代理访问，生产环境直接访问后端
    return url.startsWith('/uploads') ? url : `/uploads${url}`;
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('all')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'all' ? 'var(--brand-primary)' : 'var(--bg-secondary)',
              color: activeTab === 'all' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 500
            }}
          >
            {t('common.all')} ({mediaList.length})
          </button>
          <button
            onClick={() => setActiveTab('image')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'image' ? 'var(--brand-primary)' : 'var(--bg-secondary)',
              color: activeTab === 'image' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 500
            }}
          >
            📷 {t('common.images')} ({images.length})
          </button>
          <button
            onClick={() => setActiveTab('video')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === 'video' ? 'var(--brand-primary)' : 'var(--bg-secondary)',
              color: activeTab === 'video' ? 'white' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 500
            }}
          >
            🎬 {t('common.videos')} ({videos.length})
          </button>
        </div>

        {isAuthenticated && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleUpload}
              style={{ display: 'none' }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid var(--brand-primary)',
                background: 'transparent',
                color: 'var(--brand-primary)',
                cursor: 'pointer',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {uploading ? t('common.uploading') : `📤 ${t('media.uploadImage')}`}
            </button>
          </div>
        )}
      </div>

      {/* Gallery Grid */}
      {filteredMedia.length === 0 ? (
        <div style={{
          padding: '60px 20px',
          textAlign: 'center',
          background: 'var(--bg-secondary)',
          borderRadius: '12px',
          color: 'var(--text-tertiary)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📷</div>
          <p style={{ margin: '0 0 16px' }}>{t('media.noMedia')}</p>
          {isAuthenticated && (
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: '10px 20px',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--brand-primary)',
                color: 'white',
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              {t('media.uploadFirst')}
            </button>
          )}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '12px'
        }}>
          {filteredMedia.map((media) => (
            <div
              key={media.id}
              onClick={() => setSelectedMedia(media)}
              style={{
                position: 'relative',
                aspectRatio: '4/3',
                borderRadius: '12px',
                overflow: 'hidden',
                cursor: 'pointer',
                background: 'var(--bg-secondary)'
              }}
            >
              {media.type === 'image' ? (
                <img
                  src={getMediaUrl(media.url)}
                  alt={media.title || ''}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#000'
                }}>
                  <video
                    src={getMediaUrl(media.url)}
                    style={{ maxWidth: '100%', maxHeight: '100%' }}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem'
                  }}>
                    ▶️
                  </div>
                </div>
              )}
              
              {/* Overlay with info */}
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '8px',
                background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                color: 'white',
                fontSize: '0.75rem'
              }}>
                {media.title && (
                  <div style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {media.title}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedMedia && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.9)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column'
          }}
          onClick={() => setSelectedMedia(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setSelectedMedia(null)}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: 'none',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              fontSize: '1.5rem',
              cursor: 'pointer',
              zIndex: 10
            }}
          >
            ×
          </button>

          {/* Media content */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '60px 20px 20px'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {selectedMedia.type === 'image' ? (
              <img
                src={getMediaUrl(selectedMedia.url)}
                alt={selectedMedia.title || ''}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain',
                  borderRadius: '8px'
                }}
              />
            ) : (
              <video
                src={getMediaUrl(selectedMedia.url)}
                controls
                autoPlay
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  borderRadius: '8px'
                }}
              />
            )}
          </div>

          {/* Info bar */}
          <div
            style={{
              padding: '16px 20px',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {selectedMedia.title && (
                <div style={{ fontWeight: 500, marginBottom: '4px' }}>
                  {selectedMedia.title}
                </div>
              )}
              {selectedMedia.uploader && (
                <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                  {t('media.uploader')}：{selectedMedia.uploader.nickname}
                </div>
              )}
            </div>
            
            {isAuthenticated && editable && (
              <button
                onClick={() => handleDelete(selectedMedia.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #ef4444',
                  background: 'transparent',
                  color: '#ef4444',
                  cursor: 'pointer'
                }}
              >
                🗑️ {t('common.delete')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
