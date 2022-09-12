import { LoyaltyTaskScheduleType } from './../../shared/interfaces';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyTaskType } from '../../shared/interfaces';
import { LoyaltyTaskBody } from './interfaces/loyalty';
import { LoyaltyProject } from './LoyaltyProject';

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

  @Column('timestamp')
  startAt!: Date;

  @Column('timestamp')
  endAt!: Date;

  @Column({ type: 'enum', enum: LoyaltyTaskType })
  type!: LoyaltyTaskType;

  @Column({ type: 'enum', enum: LoyaltyTaskScheduleType, nullable: true })
  schedule?: LoyaltyTaskScheduleType;

  @Column('jsonb', {
    unique: false,
  })
  body?: LoyaltyTaskBody;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;
}
