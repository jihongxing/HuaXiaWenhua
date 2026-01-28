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
import { Region } from './region.entity';

// 用户参与类型
export enum ParticipationType {
  PARTICIPATED = 'participated',  // 我参与过
  WITNESSED = 'witnessed',        // 我见过/观看过
  HEARD = 'heard',                // 我听说过
}

@Entity('participations')
@Unique(['entryId', 'userId'])
@Index(['entryId'])
@Index(['userId'])
@Index(['type'])
export class Participation {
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

  @Column({ type: 'varchar', length: 20 })
  type: ParticipationType;

  // 用户参与/见证的年份（可选）
  @Column({ type: 'smallint', nullable: true })
  year: number;

  // 用户所在地区（用于计算地理分布）
  @Column({ type: 'bigint', nullable: true, name: 'user_province_id' })
  userProvinceId: number;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'user_province_id' })
  userProvince: Region;

  // 补充说明（可选）
  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
