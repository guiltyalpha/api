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

@Entity()
export class ReferralInfo {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  code!: string;

  @Column('numeric', { default: 0 })
  personalVolume!: number;

  @Column('numeric', { default: 0 })
  groupVolume!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ReferralInfo, (r) => r.referrals)
  referrer!: ReferralInfo;

  @OneToMany(() => ReferralInfo, (r) => r.referrer)
  referrals!: ReferralInfo[];

  @OneToOne(() => Investor, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;
}
