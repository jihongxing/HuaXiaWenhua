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

export enum ReportReason {
  SPAM = 'spam',
  INAPPROPRIATE = 'inappropriate',
  MISINFORMATION = 'misinformation',
  COPYRIGHT = 'copyright',
  OTHER = 'other',
}

export enum ReportTargetType {
  ENTRY = 'entry',
  COMMENT = 'comment',
  USER = 'user',
}

export enum ReportStatus {
  PENDING = 'pending',
  RESOLVED = 'resolved',
  IGNORED = 'ignored',
}

@Entity('reports')
@Index(['status'])
@Index(['targetType', 'targetId'])
export class Report {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', name: 'reporter_id' })
  reporterId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @Column({ type: 'varchar', length: 20, name: 'target_type' })
  targetType: string; // entry/comment/user

  @Column({ type: 'bigint', name: 'target_id' })
  targetId: number;

  @Column({ type: 'varchar', length: 50 })
  reason: ReportReason;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Index()
  @Column({ type: 'varchar', length: 20, default: ReportStatus.PENDING })
  status: ReportStatus;

  @Column({ type: 'bigint', nullable: true, name: 'handler_id' })
  handlerId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'handler_id' })
  handler: User;

  @Column({ type: 'text', nullable: true, name: 'handle_result' })
  handleResult: string;

  @Column({ type: 'timestamp', nullable: true, name: 'handled_at' })
  handledAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
