import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Organization } from '../../organizations/entities/organization.entity';
import { SensorType } from '../../sensors/entities/sensor.entity';

export enum RuleOperator {
  LT = 'LT',
  GT = 'GT',
}

@Entity('rules')
export class Rule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  name: string;

  @Column({
    type: 'enum',
    enum: SensorType,
  })
  sensorType: SensorType;

  @Column({ length: 50 })
  metric: string;

  @Column({
    type: 'enum',
    enum: RuleOperator,
  })
  operator: RuleOperator;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  threshold: number;

  @Column({ default: true })
  isActive: boolean;
  @Column({ type: 'int', default: 5 })
cooldownMinutes: number;
  @ManyToOne(() => Organization, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}