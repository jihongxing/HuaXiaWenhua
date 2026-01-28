import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Entry, ReviewStatus } from './entry.entity';
import { User } from './user.entity';

@Entity('entry_revisions')
export class EntryRevision {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', name: 'entry_id' })
  entryId: number;

  @ManyToOne(() => Entry)
  @JoinColumn({ name: 'entry_id' })
  entry: Entry;

  @Column({ type: 'int' })
  version: number;

  @Column({ type: 'jsonb', name: 'content_snapshot' })
  contentSnapshot: object;

  @Column({ type: 'bigint', name: 'editor_id' })
  editorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'editor_id' })
  editor: User;

  @Column({ type: 'varchar', length: 500, nullable: true, name: 'edit_summary' })
  editSummary: string;

  @Column({ type: 'varchar', length: 20, default: ReviewStatus.PENDING, name: 'review_status' })
  reviewStatus: ReviewStatus;

  @Column({ type: 'bigint', nullable: true, name: 'reviewer_id' })
  reviewerId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewer_id' })
  reviewer: User;

  @Column({ type: 'text', nullable: true, name: 'review_comment' })
  reviewComment: string;

  @Column({ type: 'timestamp', nullable: true, name: 'reviewed_at' })
  reviewedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
