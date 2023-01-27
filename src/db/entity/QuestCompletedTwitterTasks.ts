import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyTask } from './LoyaltyTask';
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

  @Column('timestamp', { nullable: true })
  unlimitedEndAt!: Date | null;

  @ManyToOne(() => QuestProgress, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questProgress!: QuestProgress;
  @Column({ nullable: false })
  questProgressId!: number;

  @ManyToOne(() => LoyaltyTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: LoyaltyTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;
}
