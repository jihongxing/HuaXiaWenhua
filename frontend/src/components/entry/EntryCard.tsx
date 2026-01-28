import { Link } from 'react-router-dom';
import type { Entry } from '@/api/types';

interface EntryCardProps {
  entry: Entry;
}

export default function EntryCard({ entry }: EntryCardProps) {
  const hasCover = !!entry.coverImage;

  return (
    <Link
      to={`/entry/${entry.id}`}
      style={{
        display: 'block',
        background: 'var(--bg-elevated)',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        transition: 'all 0.2s ease',
        textDecoration: 'none',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Cover Image - 只在有图片时显示 */}
      {hasCover && (
        <div style={{ position: 'relative', aspectRatio: '16/9', overflow: 'hidden' }}>
          <img
            src={entry.coverImage}
            alt={entry.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
          {entry.solarTerm && (
            <span style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              padding: '4px 8px',
              background: 'var(--brand-primary)',
              color: 'white',
              fontSize: '0.75rem',
              borderRadius: '4px',
            }}>
              {entry.solarTerm.name}
            </span>
          )}
        </div>
      )}

      {/* Content */}
      <div style={{ padding: '16px' }}>
        {/* 没有图片时，节气标签显示在这里 */}
        {!hasCover && entry.solarTerm && (
          <span style={{
            display: 'inline-block',
            padding: '4px 8px',
            background: 'var(--brand-primary)',
            color: 'white',
            fontSize: '0.75rem',
            borderRadius: '4px',
            marginBottom: '8px',
          }}>
            {entry.solarTerm.name}
          </span>
        )}

        <h3 style={{
          fontSize: '1.125rem',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '8px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {entry.title}
        </h3>

        {(entry.region?.path || (entry as any).regionPath) && (
          <p style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            marginBottom: '8px',
          }}>
            📍 {entry.region?.path || (entry as any).regionPath}
          </p>
        )}

        {entry.summary && (
          <p style={{
            fontSize: '0.875rem',
            color: 'var(--text-secondary)',
            marginBottom: '12px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: 1.5,
          }}>
            {entry.summary}
          </p>
        )}

        {/* Stats */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.875rem',
          color: 'var(--text-secondary)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span>👁 {entry.viewCount}</span>
            <span style={{ color: '#16a34a' }}>👍 {Number(entry.approvalRate || 0).toFixed(0)}%</span>
          </div>
          <span style={{ color: '#ea580c' }}>🔥 {entry.heatScore}</span>
        </div>

        {/* Category */}
        {entry.category && (
          <div style={{ marginTop: '12px' }}>
            <span style={{
              display: 'inline-block',
              padding: '4px 8px',
              background: 'var(--bg-secondary)',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
              borderRadius: '4px',
            }}>
              {entry.category.name}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
