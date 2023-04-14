import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { QuestTask } from './QuestTask';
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

  @ManyToOne(() => QuestTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: QuestTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;
}
