import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Zone } from '../../zones/entities/zone.entity';

@Entity('crops')
export class Crop {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 150, nullable: true })
  variety: string | null;

  @Column({ type: 'date', nullable: true })
  plantingDate: string | null;

  @Column({ type: 'date', nullable: true })
  expectedHarvestDate: string | null;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Zone, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'zone_id' })
  zone: Zone;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}