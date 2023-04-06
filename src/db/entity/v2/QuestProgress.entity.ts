import {
  Column,
  JoinColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  CreateDateColumn,
} from 'typeorm';
import { Investor } from '../Investor';
import { LoyaltyProject } from '../LoyaltyProject';
import { QuestTaskEntity } from './QuestTask.entity';
import { QuestProgressBody } from './QuestProgressBody';

@Entity()
export class QuestProgressEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questProject!: LoyaltyProject;
  @Column({ nullable: false })
  questId: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  user: Investor;
  @Column({ nullable: false })
  userId: number;

  @ManyToOne(() => QuestTaskEntity, (qt) => qt.questProgresses, { onDelete: 'CASCADE' })
  @JoinColumn()
  task: QuestTaskEntity;

  @Column({ nullable: false })
  taskId: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedPoints: number;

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

  @UpdateDateColumn()
  updatedDate: Date;

  @CreateDateColumn()
  createdDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column('jsonb', {
    unique: false,
  })
  body: QuestProgressBody;

  // @OneToMany(() => Suggestion, (s) => s.questProgress)
  // suggestions?: Suggestion[];
  //
  // @OneToMany(() => QuestCompletedTasks, (s) => s.questProgress)
  // questCompletedTasks?: QuestCompletedTasks[];
  //
  // @OneToMany(() => QuestCompletedFulfilledTasks, (s) => s.questProgress)
  // questCompletedFulfilledTasks?: QuestCompletedFulfilledTasks[];
  //
  // @OneToMany(() => QuestCompletedTwitterUnlimitedTasks, (s) => s.questProgress)
  // questCompletedTwitterUnlimitedTasks?: QuestCompletedTwitterUnlimitedTasks[];
}
