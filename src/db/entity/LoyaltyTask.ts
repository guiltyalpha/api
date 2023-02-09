import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { LoyaltyTaskType, LoyaltyTaskBody } from '../../shared/interfaces/loyalty';
import { LoyaltyProject } from './LoyaltyProject';
import { Suggestion } from './Suggestion';

@Entity()
export class LoyaltyTask {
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

  @Column('varchar', {
    unique: false,
  })
  localizationId!: string;

  @Column({ type: 'timestamp', nullable: true })
  startAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  endAt?: Date;

  @Column({ type: 'enum', enum: LoyaltyTaskType })
  type!: LoyaltyTaskType;

  @Column('jsonb', {
    unique: false,
  })
  body!: LoyaltyTaskBody;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @OneToMany(() => Suggestion, (s) => s.investor)
  suggestions!: Suggestion[];
}
