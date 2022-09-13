import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { LoyaltyTaskType } from '../../shared/interfaces';
import { LoyaltyTaskBody } from './interfaces/loyalty';
import { LoyaltyProject } from './LoyaltyProject';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';

@Entity()
export class LoyaltyTask {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  title!: string;

  @Column('numeric', {
    unique: false,
  })
  points!: number;

  @Column({ type: 'timestamp', nullable: true })
  startAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  endAt?: Date;

  @Column({ type: 'enum', enum: LoyaltyTaskType })
  type!: LoyaltyTaskType;

  @Column('jsonb', {
    unique: false,
  })
  body?: LoyaltyTaskBody;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @ManyToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyTasks, { nullable: false, onDelete: 'CASCADE' })
  @JoinTable()
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];
}
