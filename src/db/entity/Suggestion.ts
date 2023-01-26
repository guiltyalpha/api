import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { SuggestionStatus } from '../../shared/types/interfaces/loyalty';

import { encrypt } from '../helpers';
import { Investor } from './Investor';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';
import { QuestProgress } from './QuestProgress';

@Entity()
export class Suggestion {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  description!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
    transformer: encrypt,
  })
  email!: string;

  @Column({ nullable: true, type: 'enum', enum: SuggestionStatus })
  status!: SuggestionStatus;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: true })
  investorId!: number;

  @ManyToOne(() => LoyaltyTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: LoyaltyTask;
  @Column({ nullable: true })
  loyaltyTaskId!: number;

  @ManyToOne(() => LoyaltyProjectProgress, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProjectProgress!: LoyaltyProjectProgress;
  @Column({ nullable: true })
  loyaltyProjectProgressId!: number;

  @ManyToOne(() => QuestProgress, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn()
  questProgress?: LoyaltyProjectProgress;
  @Column({ nullable: true })
  questProgressId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
