import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Investor } from './Investor';
import { LoyaltyTask } from './LoyaltyTask';
import { QuestProgress } from './QuestProgress';

@Entity()
export class QuestCompletedOnChainTasks {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  wallet!: string;

  @Column('numeric', {
    default: 0,
  })
  amount: number; //Amount of ERC20 tokens, or NFT tokens, or Blockchain Transactions, or value in USD

  @Column('timestamp', { nullable: false })
  completedAt!: Date;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  unlimitedEarnedPoints!: number | null;

  @ManyToOne(() => QuestProgress, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questProgress!: QuestProgress;
  @Column({ nullable: false })
  questProgressId!: number;

  @ManyToOne(() => LoyaltyTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: LoyaltyTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;
}
