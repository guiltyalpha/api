import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyTaskType, QuestTaskBody } from '../../shared/types/interfaces/loyalty';
import { QuestProject } from './QuestProject';
import { QuestProjectProgress } from './QuestProjectProgress';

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

  @Column({ type: 'enum', enum: LoyaltyTaskType })
  type!: LoyaltyTaskType;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column('jsonb', {
    unique: false,
  })
  body!: QuestTaskBody;

  @OneToMany(() => QuestProjectProgress, (lpp) => lpp.questProject)
  questProjectProgresses!: QuestProjectProgress[];

  @OneToMany(() => QuestProjectProgress, (qp) => qp.questProject)
  questProgresses!: QuestProjectProgress[];

  @ManyToOne(() => QuestProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  project!: QuestProject;
  @Column({ nullable: false })
  projectId!: number;
}
