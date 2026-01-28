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
import { Exclude } from 'class-transformer';
import { Region } from './region.entity';

export enum UserRole {
  USER = 'user',
  REVIEWER = 'reviewer',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  MUTED = 'muted',
  BANNED = 'banned',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 20, unique: true })
  phone: string;

  @Index()
  @Column({ type: 'varchar', length: 255, unique: true, nullable: true })
  email?: string;

  @Exclude()
  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash: string;

  @Column({ type: 'varchar', length: 50 })
  nickname: string;

  @Column({ type: 'varchar', length: 500, nullable: true, name: 'avatar_url' })
  avatarUrl: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ type: 'bigint', nullable: true, name: 'hometown_region_id' })
  hometownRegionId: number;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'hometown_region_id' })
  hometownRegion: Region;

  @Column({ type: 'bigint', nullable: true, name: 'hometown_province_id' })
  hometownProvinceId: number;

  @ManyToOne(() => Region)
  @JoinColumn({ name: 'hometown_province_id' })
  hometownProvince: Region;

  @Column({ type: 'smallint', default: 1 })
  level: number;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ type: 'int', default: 0, name: 'entry_count' })
  entryCount: number;

  @Column({ type: 'int', default: 0, name: 'edit_count' })
  editCount: number;

  @Index()
  @Column({ type: 'varchar', length: 20, default: UserRole.USER })
  role: UserRole;

  @Index()
  @Column({ type: 'varchar', length: 20, default: UserStatus.ACTIVE })
  status: UserStatus;

  @Column({ type: 'timestamp', nullable: true, name: 'muted_until' })
  mutedUntil: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'last_login_at' })
  lastLoginAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
