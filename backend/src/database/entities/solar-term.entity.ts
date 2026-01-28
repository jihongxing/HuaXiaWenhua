import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('solar_terms')
export class SolarTerm {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20, unique: true })
  name: string;

  @Column({ type: 'smallint', name: 'order_num' })
  orderNum: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'typical_date' })
  typicalDate: string;
}
