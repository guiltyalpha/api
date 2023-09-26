import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ExperienceTaskType } from '../types/interfaces/ExperienceDto';

@Entity()
export class ExperienceTask {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  name!: string;

  @Column({ type: 'numeric' })
  points!: number;

  @Column('jsonb', {
    unique: false,
    default: {},
  })
  body?: Record<string, string | number | boolean>;

  @Column('varchar', {
    unique: true,
  })
  type!: ExperienceTaskType;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
