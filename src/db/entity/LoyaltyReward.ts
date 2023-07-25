import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { LoyaltyProject } from './LoyaltyProject';
import { Token } from './Token';
import { LoyaltyRewardType } from '../types/interfaces/loyalty';

@Entity()
export class LoyaltyReward {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', { default: 0 })
  amount!: number;

  @Column('boolean', { default: false })
  isClaimable!: boolean;

  @Column('varchar', {
    unique: false,
  })
  description!: string;

  @Column({ type: 'enum', enum: LoyaltyRewardType })
  type!: LoyaltyRewardType;

  @Column('numeric', { nullable: true, default: null })
  startPlace?: number | null;

  @Column('numeric', { nullable: true, default: null })
  endPlace?: number | null;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: true })
  loyaltyProjectId!: number | null;

  @ManyToOne(() => Token, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: Token;
  @Column({ nullable: true })
  tokenId!: number | null;
}
