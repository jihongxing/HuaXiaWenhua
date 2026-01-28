import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Entry } from './entry.entity';

@Entity('favorites')
@Unique(['entryId', 'userId'])
@Index(['userId'])
@Index(['entryId'])
export class Favorite {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', name: 'entry_id' })
  entryId: number;

  @ManyToOne(() => Entry)
  @JoinColumn({ name: 'entry_id' })
  entry: Entry;

  @Column({ type: 'bigint', name: 'user_id' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
