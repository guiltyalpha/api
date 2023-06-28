import {
  Column,
  JoinColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  CreateDateColumn,
  OneToOne,
} from 'typeorm';
import { Investor } from './Investor';
import { LoyaltyProject } from './LoyaltyProject';
import { QuestCompletedFulfilledTasks } from './QuestCompletedFulfilledTasks';
import { QuestCompletedTasks } from './QuestCompletedTasks';
import { QuestCompletedTwitterUnlimitedTasks } from './QuestCompletedTwitterTasks';
import { Suggestion } from './Suggestion';
import { QuestCompletedOnChainTasks } from './QuestCompletedOnChainTasks';

@Entity()
export class QuestProgress {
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

  @Column()
  lastCompletedAt!: Date;

  @UpdateDateColumn()
  updatedDate!: Date;

  @CreateDateColumn()
  createdDate!: Date;

  @Column({ nullable: true })
  questInvitationCode: string;

  @ManyToOne(() => Investor, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn()
  questInviterinvestor!: Investor;
  @Column({ nullable: true })
  questInviterInvestorId!: number;

  @OneToMany(() => Suggestion, (s) => s.questProgress)
  suggestions?: Suggestion[];

  @OneToMany(() => QuestCompletedTasks, (s) => s.questProgress)
  questCompletedTasks?: QuestCompletedTasks[];

  @OneToMany(() => QuestCompletedFulfilledTasks, (s) => s.questProgress)
  questCompletedFulfilledTasks?: QuestCompletedFulfilledTasks[];

  @OneToMany(() => QuestCompletedTwitterUnlimitedTasks, (s) => s.questProgress)
  questCompletedTwitterUnlimitedTasks?: QuestCompletedTwitterUnlimitedTasks[];

  @OneToMany(() => QuestCompletedOnChainTasks, (s) => s.questProgress)
  questCompletedOnChainTasks?: QuestCompletedOnChainTasks[];
}
