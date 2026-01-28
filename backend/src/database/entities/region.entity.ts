import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';

@Entity('regions')
export class Region {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', nullable: true, name: 'parent_id' })
  parentId: number;

  @ManyToOne(() => Region, (region) => region.children)
  @JoinColumn({ name: 'parent_id' })
  parent: Region;

  @OneToMany(() => Region, (region) => region.parent)
  children: Region[];

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'smallint' })
  level: number; // 1省 2市 3县 4乡镇

  @Column({ type: 'varchar', length: 20, nullable: true })
  code: string;

  @Column({ type: 'varchar', length: 500, nullable: true, name: 'full_path' })
  fullPath: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
