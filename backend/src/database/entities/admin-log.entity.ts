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

@Entity('admin_logs')
@Index(['adminId'])
@Index(['action'])
@Index(['createdAt'])
export class AdminLog {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', name: 'admin_id' })
  adminId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'admin_id' })
  admin: User;

  @Column({ type: 'varchar', length: 100 })
  action: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'target_type' })
  targetType: string;

  @Column({ type: 'bigint', nullable: true, name: 'target_id' })
  targetId: number;

  @Column({ type: 'jsonb', nullable: true })
  detail: Record<string, any>;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'ip_address' })
  ipAddress: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
