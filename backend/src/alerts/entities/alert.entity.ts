import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

import { Rule } from '../../rules/entities/rule.entity';
import { Sensor } from '../../sensors/entities/sensor.entity';
import { Organization } from '../../organizations/entities/organization.entity';

export enum AlertStatus {
  OPEN = 'OPEN',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  RESOLVED = 'RESOLVED',
}

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Rule, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'rule_id' })
  rule: Rule;

  @ManyToOne(() => Sensor, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sensor_id' })
  sensor: Sensor;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value: number;

  @Column({
    type: 'enum',
    enum: AlertStatus,
    default: AlertStatus.OPEN,
  })
  status: AlertStatus;

  @Column({ type: 'datetime' })
  triggeredAt: Date;

  @Column({ type: 'datetime', nullable: true })
  acknowledgedAt: Date | null;

  @Column({ type: 'datetime', nullable: true })
  resolvedAt: Date | null;

  @ManyToOne(() => Organization, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}