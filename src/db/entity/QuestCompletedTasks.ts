import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { QuestTask } from './QuestTask';
import { QuestProgress } from './QuestProgress';

@Entity()
export class QuestCompletedTasks {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('timestamp', { nullable: false })
  completedAt!: Date;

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
}
