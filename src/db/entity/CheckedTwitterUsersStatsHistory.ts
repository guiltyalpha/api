import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { TweetStatsTypeEnum } from '../../shared/types/interfaces';
import { CheckedTwitterUsers } from './CheckedTwitterUsers';
import { QuestCompletedTwitterUnlimitedTasks } from './QuestCompletedTwitterTasks';

@Entity()
export class CheckedTwitterUsersStatsHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'enum', enum: TweetStatsTypeEnum })
  type!: TweetStatsTypeEnum;

  @Column('numeric', {
    unique: false,
  })
  points!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => CheckedTwitterUsers, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  checkedTwitterUsers!: CheckedTwitterUsers;
  @Column({ nullable: false })
  checkedTwitterUsersId!: number;

  @ManyToOne(() => QuestCompletedTwitterUnlimitedTasks, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questCompletedTwitterUnlimitedTasks!: QuestCompletedTwitterUnlimitedTasks;
  @Column({ nullable: false })
  questCompletedTwitterUnlimitedTasksId!: number;
}
