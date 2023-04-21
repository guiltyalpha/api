import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CheckedTwitterUsersStatsHistory } from './CheckedTwitterUsersStatsHistory';
import { User } from './User';
import { QuestTask } from './QuestTask';
import { QuestProgress } from './QuestProgress';

@Entity()
export class QuestCompletedTwitterUnlimitedTasks {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  tweetId!: string;

  @Column('timestamp', { nullable: false })
  completedAt!: Date;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  unlimitedEarnedPoints!: number | null;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  unlimitedLikesCount!: number | null;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  unlimitedReTweetsCount!: number | null;

  @Column('timestamp', { nullable: true })
  unlimitedEndAt!: Date | null;

  @ManyToOne(() => QuestProgress, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questProgress!: QuestProgress;
  @Column({ nullable: false })
  questProgressId!: number;

  @ManyToOne(() => QuestTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: QuestTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;
  @Column({ nullable: false })
  userId!: number;

  @OneToMany(() => CheckedTwitterUsersStatsHistory, (s) => s.questCompletedTwitterUnlimitedTasks)
  checkedTwitterUsersStatsHistory?: CheckedTwitterUsersStatsHistory[];
}
