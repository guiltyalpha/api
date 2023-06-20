import {
  Column,
  JoinColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  CreateDateColumn,
} from 'typeorm';
import { Investor } from './Investor';
import { LoyaltyProject } from './LoyaltyProject';
import { TaskProgressBody, TaskProgressType } from '../types/interfaces/taskProgress';
import { LoyaltyTask } from './LoyaltyTask';

@Entity()
export class TaskProgress {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedPoints!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedAdditionalPoints: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  pointsPerLike: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  pointsPerRetweet: number;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;

  @UpdateDateColumn()
  updatedDate!: Date;

  @CreateDateColumn()
  createdDate!: Date;

  @Column('jsonb', {
    unique: false,
  })
  json: TaskProgressBody;

  @Column({
    nullable: true,
    default: null,
    type: 'timestamp',
  })
  completedAt: Date | null;

  @ManyToOne(() => LoyaltyTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: LoyaltyTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;

  @Column({
    type: 'enum',
    enum: TaskProgressType,
    nullable: false,
  })
  type: TaskProgressType;
}
