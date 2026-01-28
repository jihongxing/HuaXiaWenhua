import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface CommentInputProps {
  onSubmit: (content: string) => Promise<void>;
  placeholder?: string;
  onCancel?: () => void;
  replyTo?: string;
}

export default function CommentInput({
  onSubmit,
  placeholder,
  onCancel,
  replyTo,
}: CommentInputProps) {
  const { t } = useTranslation();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;

    setLoading(true);
    try {
      await onSubmit(content.trim());
      setContent('');
    } catch (error) {
      console.error('Failed to submit comment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[var(--color-bg-secondary)] rounded-lg p-4">
      {replyTo && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[var(--color-text-secondary)]">
            {t('comment.reply')} @{replyTo}
          </span>
          {onCancel && (
            <button
              onClick={onCancel}
              className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
            >
              {t('common.cancel')}
            </button>
          )}
        </div>
      )}

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder || t('comment.placeholder')}
        maxLength={500}
        rows={3}
        className="w-full px-3 py-2 border border-[var(--color-border)] rounded-md bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
      />

      <div className="flex items-center justify-between mt-2">
        <span className="text-sm text-[var(--color-text-secondary)]">
          {content.length}/500
        </span>
        <button
          onClick={handleSubmit}
          disabled={loading || !content.trim()}
          className="btn btn-primary text-sm disabled:opacity-50"
        >
          {loading ? t('common.loading') : t('comment.submit')}
        </button>
      </div>
    </div>
  );
}
