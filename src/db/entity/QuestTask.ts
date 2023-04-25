import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { QuestTaskType, QuestTaskBody } from '../../shared/types/interfaces/loyalty';
import { QuestProject } from './QuestProject';
import { QuestProgress } from './QuestProgress';

@Entity()
export class QuestTask {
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

  @Column({ type: 'timestamp', nullable: true })
  startAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  endAt?: Date;

  @Column({ type: 'enum', enum: QuestTaskType })
  type!: QuestTaskType;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column('jsonb', {
    unique: false,
  })
  body!: QuestTaskBody;

  @OneToMany(() => QuestProgress, (lpp) => lpp.questProject)
  questProjectProgresses!: QuestProgress[];

  @OneToMany(() => QuestProgress, (qp) => qp.questProject)
  questProgresses!: QuestProgress[];

  @ManyToOne(() => QuestProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  project!: QuestProject;
  @Column({ nullable: false })
  projectId!: number;

  // @OneToMany(() => Suggestion, (s) => s.investor)
  // suggestions!: Suggestion[];
  //
  // @OneToMany(() => QuestCompletedFulfilledTasks, (s) => s.questProgress)
  // questCompletedFulfilledTasks?: QuestCompletedFulfilledTasks[];
  //
  // @OneToMany(() => QuestCompletedTwitterUnlimitedTasks, (s) => s.questProgress)
  // questCompletedTwitterTasks?: QuestCompletedTwitterUnlimitedTasks[];
}
