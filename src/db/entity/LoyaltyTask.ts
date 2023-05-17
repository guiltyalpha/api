import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { LoyaltyTaskType, LoyaltyTaskBody } from '../../shared/types/interfaces/loyalty';
import { LoyaltyProject } from './LoyaltyProject';
import { QuestCompletedFulfilledTasks } from './QuestCompletedFulfilledTasks';
import { QuestCompletedTwitterUnlimitedTasks } from './QuestCompletedTwitterTasks';
import { Suggestion } from './Suggestion';
import { QuestCompletedOnChainTasks } from './QuestCompletedOnChainTasks';
import { TaskProgress } from './TaskProgress';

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

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  localizationId!: string;

  @Column({ type: 'timestamp', nullable: true })
  startAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  endAt?: Date;

  @Column({ type: 'enum', enum: LoyaltyTaskType })
  type!: LoyaltyTaskType;

  @Column('jsonb', {
    unique: false,
  })
  body!: LoyaltyTaskBody;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @OneToMany(() => Suggestion, (s) => s.investor)
  suggestions!: Suggestion[];

  @OneToMany(() => QuestCompletedFulfilledTasks, (s) => s.questProgress)
  questCompletedFulfilledTasks?: QuestCompletedFulfilledTasks[];

  @OneToMany(() => QuestCompletedTwitterUnlimitedTasks, (s) => s.questProgress)
  questCompletedTwitterTasks?: QuestCompletedTwitterUnlimitedTasks[];

  @OneToMany(() => QuestCompletedOnChainTasks, (s) => s.questProgress)
  questCompletedOnChainTasks?: QuestCompletedOnChainTasks[];

  @OneToMany(() => TaskProgress, (s) => s.investor, { onDelete: 'CASCADE' })
  taskProgress?: TaskProgress[];
}
