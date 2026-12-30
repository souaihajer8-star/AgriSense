import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { Sensor } from '../../sensors/entities/sensor.entity';

@Entity('telemetry_readings')
@Index(['sensor', 'recordedAt'])
export class TelemetryReading {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Sensor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sensor_id' })
  sensor: Sensor;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  value: number;

  @Column({ length: 20 })
  unit: string;

  @Column({ type: 'datetime' })
  recordedAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}