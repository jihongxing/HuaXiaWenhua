import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Entry } from './entry.entity';

@Entity('comments')
@Index(['entryId'])
@Index(['userId'])
@Index(['parentId'])
export class Comment {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Index()
  @Column({ type: 'bigint', name: 'entry_id' })
  entryId: number;

  @ManyToOne(() => Entry)
  @JoinColumn({ name: 'entry_id' })
  entry: Entry;

  @Index()
  @Column({ type: 'bigint', name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Index()
  @Column({ type: 'bigint', nullable: true, name: 'parent_id' })
  parentId: number;

  @ManyToOne(() => Comment)
  @JoinColumn({ name: 'parent_id' })
  parent: Comment;

  @Column({ type: 'bigint', nullable: true, name: 'reply_to_user_id' })
  replyToUserId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reply_to_user_id' })
  replyToUser: User;

  @Column({ type: 'text' })
  content: string;

  @Index()
  @Column({ type: 'int', default: 0, name: 'like_count' })
  likeCount: number;

  @Column({ type: 'boolean', default: false, name: 'is_featured' })
  isFeatured: boolean;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string; // active/hidden/deleted

  @Column({ type: 'boolean', default: false, name: 'is_deleted' })
  isDeleted: boolean;

  @Index()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
