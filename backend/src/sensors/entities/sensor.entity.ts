import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';

import { Zone } from '../../zones/entities/zone.entity';

export enum SensorType {
  SOIL_MOISTURE = 'SOIL_MOISTURE',
  AIR_TEMPERATURE = 'AIR_TEMPERATURE',
  AIR_HUMIDITY = 'AIR_HUMIDITY',
  WATER_FLOW = 'WATER_FLOW',
  RESERVOIR_LEVEL = 'RESERVOIR_LEVEL',
}

export enum SensorStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
}

@Entity('sensors')
export class Sensor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 100, unique: true })
  serialNumber: string;

  @Column({ type: 'enum', enum: SensorType })
  type: SensorType;

  @Column({ type: 'enum', enum: SensorStatus, default: SensorStatus.OFFLINE })
  status: SensorStatus;

  @Column({ type: 'datetime', nullable: true })
  lastSeenAt: Date | null;

  @ManyToOne(() => Zone, (zone) => zone.sensors, {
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