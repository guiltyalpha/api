import { Column, ManyToOne, Entity, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

import { ReferralInfo } from './ReferralInfo';

@Entity()
export class ReferralInfoHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', { default: 0 })
  amount!: number;

  @ManyToOne(() => ReferralInfo, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  referralInfo?: ReferralInfo;
  @Column({ nullable: false })
  referralInfoId?: number;

  @CreateDateColumn()
  createdAt!: Date;
}
