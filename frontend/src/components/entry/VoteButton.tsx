import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { entryApi } from '@/api/entry';

interface VoteButtonProps {
  entryId: number;
  type: 'up' | 'down';
  count: number;
  active: boolean;
  onVoteChange?: (stats: { upvoteCount: number; downvoteCount: number; approvalRate: number; userVote: number | null }) => void;
}

export default function VoteButton({
  entryId,
  type,
  count,
  active,
  onVoteChange,
}: VoteButtonProps) {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleVote = async () => {
    if (!isAuthenticated) {
      alert(t('error.unauthorized'));
      return;
    }

    setLoading(true);
    try {
      const voteType = type === 'up' ? 1 : -1;
      
      if (active) {
        // Cancel vote
        const response = await entryApi.cancelVote(entryId);
        if (response.code === 0) {
          onVoteChange?.(response.data);
        }
      } else {
        // Vote
        const response = await entryApi.vote(entryId, voteType);
        if (response.code === 0) {
          onVoteChange?.(response.data);
        }
      }
    } catch (error) {
      console.error('Vote failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const isUp = type === 'up';

  return (
    <button
      onClick={handleVote}
      disabled={loading}
      className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
        active
          ? isUp
            ? 'bg-green-100 text-green-600 border border-green-300'
            : 'bg-red-100 text-red-600 border border-red-300'
          : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-tertiary)]'
      } disabled:opacity-50`}
    >
      <span>{isUp ? '👍' : '👎'}</span>
      <span>{isUp ? t('entry.upvote') : t('entry.downvote')}</span>
      <span className="font-semibold">{count}</span>
    </button>
  );
}
