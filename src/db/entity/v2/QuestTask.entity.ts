import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyTaskType } from '../../../shared/types/interfaces/loyalty';
import { LoyaltyProject } from '../LoyaltyProject';
import { LoyaltyProjectProgress } from '../LoyaltyProjectProgress';
import { QuestProgressEntity } from './QuestProgress.entity';
import { QuestTaskBody } from './QuestTaskBody';
import { QuestTaskType } from "../../../admin/types/interfaces/v2/quest.types";

@Entity()
export class QuestTaskEntity {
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

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyProject)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToMany(() => QuestProgressEntity, (qp) => qp.questProject)
  questProgresses!: QuestProgressEntity[];

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  project!: LoyaltyProject;
  @Column({ nullable: false })
  projectId!: number;
}
