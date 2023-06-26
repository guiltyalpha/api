import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyTask } from './LoyaltyTask';
import { QuestProgress } from './QuestProgress';
import { Investor } from './Investor';

@Entity()
export class QuestCompletedTasks {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('timestamp', { nullable: false })
  completedAt!: Date;

  @Column({ nullable: false })
  investorId!: number;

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
