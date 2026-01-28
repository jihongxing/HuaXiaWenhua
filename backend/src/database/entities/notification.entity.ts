import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';

export enum NotificationType {
  COMMENT_REPLY = 'comment_reply',
  ENTRY_APPROVED = 'entry_approved',
  ENTRY_REJECTED = 'entry_rejected',
  ENTRY_VOTED = 'entry_voted',
  SYSTEM = 'system',
}

@Entity('notifications')
@Index(['userId'])
@Index(['userId', 'isRead'])
export class Notification {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 50 })
  type: string; // review_approved/review_rejected/comment_reply/vote_received

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'reference_type' })
  referenceType: string; // entry/comment

  @Column({ type: 'bigint', nullable: true, name: 'reference_id' })
  referenceId: number;

  @Column({ type: 'boolean', default: false, name: 'is_read' })
  isRead: boolean;

  @Index()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
