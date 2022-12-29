import {
  Column,
  CreateDateColumn,
  Entity,
  OneToOne,
  JoinColumn,
  OneToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Investor } from './Investor';
import { ReferralInfoHistory } from './ReferralInfoHistory';
import { ReferralRanksRule } from './ReferralRanksRule';

@Entity()
export class ReferralInfo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    nullable: true,
  })
  code!: string;

  @Column('numeric', { default: 0 })
  personalVolume!: number;

  @Column('numeric', { default: 0 })
  groupVolume!: number;

  @Column('numeric', { default: 0 })
  availableToClaim!: number;

  @Column('numeric', { default: 0 })
  monthlyReferralVolume!: number;

  @Column('int', { array: true, default: [] })
  referrersGroupIds!: number[];

  @Column('numeric', { default: 0 })
  referralRankReachedVolume!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ReferralInfo, (r) => r.referrals)
  @JoinColumn()
  referrer!: ReferralInfo;

  @OneToMany(() => ReferralInfo, (r) => r.referrer)
  referrals!: ReferralInfo[];

  @OneToMany(() => ReferralInfoHistory, (rih) => rih.referralInfo)
  referralInfoHistory!: ReferralInfoHistory[];

  @ManyToOne(() => ReferralRanksRule, (rrr) => rrr.referralInfos, { onDelete: 'CASCADE' })
  referralRanksRule!: ReferralRanksRule;

  @OneToOne(() => Investor, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;
}
