import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Sale } from './Sale';
import { Investor } from './Investor';

@Index(['saleId', 'investorId'], { unique: true })
@Entity()
export class Participation {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: false,
  })
  boughtAllocation!: number;

  @Column('numeric', {
    unique: false,
  })
  claimedAllocation!: number;

  @ManyToOne(() => Sale, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  sale!: Sale;
  @Column({ nullable: false })
  saleId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
