import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { entryApi } from '@/api/entry';
import type { Comment } from '@/api/types';
import { useAuthStore } from '@/store/authStore';
import CommentInput from './CommentInput';

interface CommentListProps {
  comments: Comment[];
  entryId: number;
  onCommentChange: () => void;
}

export default function CommentList({ comments, entryId, onCommentChange }: CommentListProps) {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuthStore();
  const [replyTo, setReplyTo] = useState<{ commentId: number; nickname: string } | null>(null);

  const handleReply = async (content: string) => {
    if (!replyTo) return;
    
    try {
      const response = await entryApi.createComment(entryId, {
        content,
        parentId: replyTo.commentId,
      });
      if (response.code === 0) {
        setReplyTo(null);
        onCommentChange();
      }
    } catch (error) {
      console.error('Failed to reply:', error);
    }
  };

  const handleDelete = async (commentId: number) => {
    if (!confirm(t('media.deleteConfirm'))) return;

    try {
      const response = await entryApi.deleteComment(commentId);
      if (response.code === 0) {
        onCommentChange();
      }
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const handleLike = async (commentId: number, liked: boolean) => {
    if (!isAuthenticated) {
      alert(t('error.unauthorized'));
      return;
    }
    
    try {
      if (liked) {
        await entryApi.unlikeComment(commentId);
      } else {
        await entryApi.likeComment(commentId);
      }
      onCommentChange();
    } catch (error) {
      console.error('Failed to toggle like:', error);
    }
  };

  if (!comments || comments.length === 0) {
    return (
      <div className="text-center py-8 text-[var(--color-text-secondary)]">
        {t('comment.noComments')}，{t('comment.beFirst')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <div key={comment.id} className="bg-[var(--color-bg-secondary)] rounded-lg p-4">
          {/* Comment Header */}
          <div className="flex items-center space-x-3 mb-2">
            <img
              src={comment.user.avatar || '/default-avatar.png'}
              alt={comment.user.nickname}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="flex-1">
              <span className="font-medium text-[var(--color-text-primary)]">
                {comment.user.nickname}
              </span>
              {comment.replyToUser && (
                <span className="text-[var(--color-text-secondary)]">
                  {' '}{t('comment.reply')} @{comment.replyToUser.nickname}
                </span>
              )}
            </div>
            <span className="text-sm text-[var(--color-text-tertiary)]">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
          </div>

          {/* Comment Content */}
          <p className="text-[var(--color-text-primary)] mb-3 whitespace-pre-wrap">{comment.content}</p>

          {/* Comment Actions */}
          <div className="flex items-center space-x-4 text-sm">
            <button
              onClick={() => handleLike(comment.id, comment.userLiked)}
              className={`flex items-center space-x-1 ${
                comment.userLiked ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)]'
              } hover:text-[var(--color-primary)]`}
            >
              <span>👍</span>
              <span>{comment.likeCount}</span>
            </button>
            {isAuthenticated && (
              <button
                onClick={() => setReplyTo({ commentId: comment.id, nickname: comment.user.nickname })}
                className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              >
                {t('comment.reply')}
              </button>
            )}
            {user?.id === comment.user.id && (
              <button
                onClick={() => handleDelete(comment.id)}
                className="text-red-500 hover:text-red-600"
              >
                {t('comment.delete')}
              </button>
            )}
          </div>

          {/* Reply Input */}
          {replyTo?.commentId === comment.id && (
            <div className="mt-4">
              <CommentInput
                onSubmit={handleReply}
                replyTo={replyTo.nickname}
                onCancel={() => setReplyTo(null)}
              />
            </div>
          )}

          {/* Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 pl-4 border-l-2 border-[var(--color-border)] space-y-3">
              {comment.replies.map((reply) => (
                <div key={reply.id} className="text-sm">
                  <div className="flex items-center space-x-2 mb-1">
                    <img
                      src={reply.user.avatar || '/default-avatar.png'}
                      alt={reply.user.nickname}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {reply.user.nickname}
                    </span>
                    {reply.replyToUser && (
                      <span className="text-[var(--color-text-secondary)]">
                        {t('comment.reply')} @{reply.replyToUser.nickname}
                      </span>
                    )}
                    <span className="text-[var(--color-text-tertiary)]">
                      {new Date(reply.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[var(--color-text-primary)] ml-8">{reply.content}</p>
                </div>
              ))}
              {comment.replyCount > (comment.replies?.length || 0) && (
                <button className="text-sm text-[var(--color-primary)] ml-8">
                  {t('common.viewMore')} {comment.replyCount - (comment.replies?.length || 0)} {t('comment.reply')}
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
