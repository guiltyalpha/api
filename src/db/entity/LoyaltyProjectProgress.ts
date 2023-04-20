import { Column, JoinColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { CompletedLoyaltyTasks } from '../../shared/types/interfaces/loyalty';
import { Investor } from './Investor';
import { LoyaltyProject } from './LoyaltyProject';
import { Suggestion } from './Suggestion';

@Entity()
export class LoyaltyProjectProgress {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedPoints!: number;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;

  @Column('jsonb', {
    unique: false,
  })
  completedLoyaltyTasks!: CompletedLoyaltyTasks;

  @UpdateDateColumn()
  updatedDate!: Date;

  @OneToMany(() => Suggestion, (s) => s.investor)
  suggestions!: Suggestion[];
}
