import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { SuggestionStatus } from '../../shared/interfaces/loyalty';

import { encrypt } from '../helpers';
import { Investor } from './Investor';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';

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

  @Column({ type: 'enum', enum: SuggestionStatus, default: SuggestionStatus.OnReview })
  status!: SuggestionStatus;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;

  @ManyToOne(() => LoyaltyTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: LoyaltyTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;

  @ManyToOne(() => LoyaltyProjectProgress, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProjectProgress!: LoyaltyProjectProgress;
  @Column({ nullable: true })
  loyaltyProjectProgressId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
