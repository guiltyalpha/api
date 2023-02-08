import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyTask } from './LoyaltyTask';
import { QuestProgress } from './QuestProgress';

@Entity()
export class QuestCompletedFulfilledTasks {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  answer!: string;

  @Column('timestamp', { nullable: false })
  completedAt!: Date;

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
