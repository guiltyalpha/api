import { Column, JoinColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Investor } from './Investor';
import { LoyaltyProject } from './LoyaltyProject';
import { QuestCompletedFulfilledTasks } from './QuestCompletedFulfilledTasks';
import { QuestCompletedTwitterTasks } from './QuestCompletedTwitterTasks';
import { Suggestion } from './Suggestion';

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

  @UpdateDateColumn()
  updatedDate!: Date;

  @OneToMany(() => Suggestion, (s) => s.investor)
  suggestions?: Suggestion[];

  @OneToMany(() => QuestCompletedFulfilledTasks, (s) => s.questProgress)
  questCompletedFulfilledTasks?: QuestCompletedFulfilledTasks[];

  @OneToMany(() => QuestCompletedTwitterTasks, (s) => s.questProgress)
  questCompletedTwitterTasks?: QuestCompletedTwitterTasks[];
}
