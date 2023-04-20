import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { QuestProgressEntity } from './QuestProgress.entity';
import { QuestTaskBody } from './QuestTaskBody';
import { QuestTaskType } from '../../../admin/types/interfaces/v2/quest.types';
import { LoyaltyTaskType } from '../../../shared/types/interfaces/loyalty';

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
  type!: LoyaltyTaskType;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column('jsonb', {
    unique: false,
  })
  body!: QuestTaskBody;

  @OneToMany(() => QuestProgressEntity, (lpp) => lpp.questProject)
  questProjectProgresses!: QuestProgressEntity[];

  @OneToMany(() => QuestProgressEntity, (qp) => qp.questProject)
  questProgresses!: QuestProgressEntity[];

  @ManyToOne(() => QuestProgressEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  project!: QuestProgressEntity;
  @Column({ nullable: false })
  projectId!: number;
}
